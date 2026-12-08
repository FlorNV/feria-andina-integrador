import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../src/app';
import {
  obtenerCooperativaIdSesion,
  requerirAutenticacion,
  requerirRol,
  verificarPropiedadCooperativa,
} from '../src/middleware/auth';
import { manejadorErrores } from '../src/middleware/errores';
import { RepositorioMemoria } from '../src/repositorios/repositorioMemoria';
import { StoreSesiones } from '../src/servicios/sesiones.store';
import type { EstadoDatos } from '../src/tipos/dominio';
import { crearAppTest } from './helpers/crearAppTest';
import { crearSeedTest, PASSWORD_TEST } from './helpers/seed';

describe('RF1 · Autenticación y control de acceso', () => {
  describe('POST /auth/login', () => {
    it('permite login válido de cooperativa y no expone passwordHash', async () => {
      const { app } = crearAppTest();

      const res = await request(app).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: PASSWORD_TEST,
      });

      expect(res.status).toBe(200);
      expect(typeof res.body.token).toBe('string');
      expect(res.body.token.length).toBeGreaterThanOrEqual(32);
      expect(res.body.usuario).toEqual({
        id: 'user-coop-manos',
        nombre: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.com',
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      });
      expect(res.body.usuario).not.toHaveProperty('passwordHash');
    });

    it('permite login válido de comprador sin cooperativaId', async () => {
      const { app } = crearAppTest();

      const res = await request(app).post('/auth/login').send({
        email: 'LUCIA@COMPRADOR.COM',
        password: PASSWORD_TEST,
      });

      expect(res.status).toBe(200);
      expect(typeof res.body.token).toBe('string');
      expect(res.body.usuario).toEqual({
        id: 'user-comprador-1',
        nombre: 'Lucía Gómez',
        email: 'lucia@comprador.com',
        rol: 'comprador',
      });
      expect(res.body.usuario).not.toHaveProperty('passwordHash');
    });

    it('responde 400 cuando faltan campos o el email es inválido', async () => {
      const { app } = crearAppTest();

      const resSinPassword = await request(app)
        .post('/auth/login')
        .send({ email: 'rosa@manosdelaquebrada.com' });
      expect(resSinPassword.status).toBe(400);
      expect(resSinPassword.body).toEqual({ error: expect.any(String) });

      const resEmailInvalido = await request(app)
        .post('/auth/login')
        .send({ email: 'no-es-email', password: PASSWORD_TEST });
      expect(resEmailInvalido.status).toBe(400);
      expect(resEmailInvalido.body).toEqual({ error: expect.any(String) });
    });

    it('responde 401 con contraseña incorrecta o email inexistente', async () => {
      const { app } = crearAppTest();

      const resPasswordMal = await request(app).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: 'password-incorrecta',
      });
      expect(resPasswordMal.status).toBe(401);
      expect(resPasswordMal.body).toEqual({ error: expect.any(String) });

      const resUsuarioInexistente = await request(app).post('/auth/login').send({
        email: 'nadie@feria.com',
        password: PASSWORD_TEST,
      });
      expect(resUsuarioInexistente.status).toBe(401);
      expect(resUsuarioInexistente.body).toEqual({ error: expect.any(String) });
    });

    it('verifica correctamente los hashes scrypt del seed versionado sin modificar datos.json', async () => {
      const rutaSeed = resolve(process.cwd(), 'data/datos.json');
      const contenido = await readFile(rutaSeed, 'utf8');
      const datosClonados = JSON.parse(contenido) as EstadoDatos;
      const app = crearApp(new RepositorioMemoria(datosClonados));

      const res = await request(app).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: ['demo', '1234'].join(''),
      });

      expect(res.status).toBe(200);
      expect(res.body.usuario.cooperativaId).toBe('coop-manos');
    });
  });

  describe('GET /auth/me', () => {
    it('devuelve el usuario autenticado cuando el Bearer token es válido', async () => {
      const { app } = crearAppTest();

      const login = await request(app).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: PASSWORD_TEST,
      });

      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${login.body.token as string}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: 'user-coop-manos',
        nombre: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.com',
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      });
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('responde 401 sin header Authorization o con token inválido', async () => {
      const { app } = crearAppTest();

      const sinHeader = await request(app).get('/auth/me');
      expect(sinHeader.status).toBe(401);
      expect(sinHeader.body).toEqual({ error: expect.any(String) });

      const tokenInvalido = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer token-inexistente');
      expect(tokenInvalido.status).toBe(401);
      expect(tokenInvalido.body).toEqual({ error: expect.any(String) });

      const esquemaInvalido = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Basic abc123');
      expect(esquemaInvalido.status).toBe(401);
    });
  });

  describe('Control de acceso por rol y aislamiento por cooperativaId', () => {
    function crearAppConRutasProtegidas() {
      const repositorio = new RepositorioMemoria(crearSeedTest());
      const sesiones = new StoreSesiones();
      const appBase = crearApp(repositorio, sesiones);

      const appPrueba = express();
      appPrueba.locals.repositorio = repositorio;
      appPrueba.locals.sesiones = sesiones;
      appPrueba.use(express.json());

      appPrueba.post(
        '/prueba/solo-cooperativa',
        requerirAutenticacion,
        requerirRol('cooperativa'),
        (req, res) => {
          const cooperativaIdEfectiva = obtenerCooperativaIdSesion(req);
          res.status(200).json({ cooperativaIdEfectiva });
        },
      );

      appPrueba.put(
        '/prueba/recurso/:cooperativaId',
        requerirAutenticacion,
        requerirRol('cooperativa'),
        (req, res) => {
          verificarPropiedadCooperativa(req, req.params.cooperativaId ?? '');
          res.status(200).json({ ok: true });
        },
      );

      appPrueba.use(manejadorErrores);
      return { appAuth: appBase, appPrueba };
    }

    it('responde 403 cuando un comprador intenta acceder a una ruta exclusiva de cooperativa', async () => {
      const { appAuth, appPrueba } = crearAppConRutasProtegidas();

      const loginComprador = await request(appAuth).post('/auth/login').send({
        email: 'lucia@comprador.com',
        password: PASSWORD_TEST,
      });

      const res = await request(appPrueba)
        .post('/prueba/solo-cooperativa')
        .set('Authorization', `Bearer ${loginComprador.body.token as string}`)
        .send({});

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    it('toma siempre cooperativaId de la sesión e ignora cualquier cooperativaId enviado en el body', async () => {
      const { appAuth, appPrueba } = crearAppConRutasProtegidas();

      const loginManos = await request(appAuth).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: PASSWORD_TEST,
      });

      const res = await request(appPrueba)
        .post('/prueba/solo-cooperativa')
        .set('Authorization', `Bearer ${loginManos.body.token as string}`)
        .send({ cooperativaId: 'coop-tejedoras' });

      expect(res.status).toBe(200);
      expect(res.body.cooperativaIdEfectiva).toBe('coop-manos');
    });

    it('bloquea con 403 el acceso cruzado de una cooperativa sobre un recurso de otra cooperativa', async () => {
      const { appAuth, appPrueba } = crearAppConRutasProtegidas();

      const loginManos = await request(appAuth).post('/auth/login').send({
        email: 'rosa@manosdelaquebrada.com',
        password: PASSWORD_TEST,
      });

      const propio = await request(appPrueba)
        .put('/prueba/recurso/coop-manos')
        .set('Authorization', `Bearer ${loginManos.body.token as string}`);
      expect(propio.status).toBe(200);

      const ajeno = await request(appPrueba)
        .put('/prueba/recurso/coop-tejedoras')
        .set('Authorization', `Bearer ${loginManos.body.token as string}`);
      expect(ajeno.status).toBe(403);
      expect(ajeno.body).toEqual({ error: expect.any(String) });
    });
  });
});
