import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RepositorioJson } from '../src/repositorios/repositorioJson';
import { RepositorioMemoria } from '../src/repositorios/repositorioMemoria';
import { crearSeedTest } from './helpers/seed';

const RUTA_DATOS_REAL = path.resolve(process.cwd(), 'data', 'datos.json');

async function leerDatosReales(): Promise<string> {
  return fs.readFile(RUTA_DATOS_REAL, 'utf8');
}

describe('RepositorioMemoria', () => {
  it('aplica los cambios en memoria sin tocar datos.json real', async () => {
    const antes = await leerDatosReales();
    const repositorio = new RepositorioMemoria(crearSeedTest());

    await repositorio.transaccion((datos) => {
      datos.cooperativas.push({ id: 'coop-nueva', nombre: 'Nueva' });
    });

    expect(repositorio.obtenerEstado().cooperativas).toHaveLength(3);
    expect(await leerDatosReales()).toBe(antes);
  });

  it('hace rollback si la transacción falla', async () => {
    const repositorio = new RepositorioMemoria(crearSeedTest());

    await expect(
      repositorio.transaccion((datos) => {
        datos.cooperativas.push({ id: 'coop-x', nombre: 'X' });
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');

    expect(repositorio.obtenerEstado().cooperativas).toHaveLength(2);
  });
});

describe('RepositorioJson', () => {
  it('escribe en el archivo temporal y no en datos.json real', async () => {
    const directorio = await fs.mkdtemp(
      path.join(os.tmpdir(), 'feria-andina-'),
    );
    const rutaTemporal = path.join(directorio, 'datos.json');
    await fs.writeFile(
      rutaTemporal,
      JSON.stringify(crearSeedTest(), null, 2),
      'utf8',
    );
    const antes = await leerDatosReales();

    const repositorio = new RepositorioJson(rutaTemporal);
    await repositorio.transaccion((datos) => {
      datos.cooperativas.push({ id: 'coop-nueva', nombre: 'Nueva' });
    });

    const guardado = JSON.parse(
      await fs.readFile(rutaTemporal, 'utf8'),
    ) as { cooperativas: unknown[] };
    expect(guardado.cooperativas).toHaveLength(3);
    expect(await leerDatosReales()).toBe(antes);

    await fs.rm(directorio, { recursive: true, force: true });
  });

  it('serializa transacciones concurrentes sin perder datos', async () => {
    const directorio = await fs.mkdtemp(
      path.join(os.tmpdir(), 'feria-andina-'),
    );
    const rutaTemporal = path.join(directorio, 'datos.json');
    await fs.writeFile(
      rutaTemporal,
      JSON.stringify(crearSeedTest(), null, 2),
      'utf8',
    );

    const repositorio = new RepositorioJson(rutaTemporal);
    await Promise.all(
      Array.from({ length: 5 }, (_valor, indice) =>
        repositorio.transaccion((datos) => {
          datos.cooperativas.push({
            id: `coop-${indice}`,
            nombre: `Cooperativa ${indice}`,
          });
        }),
      ),
    );

    const guardado = JSON.parse(
      await fs.readFile(rutaTemporal, 'utf8'),
    ) as { cooperativas: unknown[] };
    expect(guardado.cooperativas).toHaveLength(7);

    await fs.rm(directorio, { recursive: true, force: true });
  });

  it('no reescribe el archivo en transacciones de solo lectura y conserva salto de línea al escribir', async () => {
    const directorio = await fs.mkdtemp(
      path.join(os.tmpdir(), 'feria-andina-'),
    );
    const rutaTemporal = path.join(directorio, 'datos.json');
    const contenidoInicial = `${JSON.stringify(crearSeedTest(), null, 2)}\n`;
    await fs.writeFile(rutaTemporal, contenidoInicial, 'utf8');

    const repositorio = new RepositorioJson(rutaTemporal);

    const cantidad = await repositorio.transaccion((datos) => datos.cooperativas.length);
    expect(cantidad).toBe(2);
    expect(await fs.readFile(rutaTemporal, 'utf8')).toBe(contenidoInicial);

    await repositorio.transaccion((datos) => {
      datos.cooperativas.push({ id: 'coop-extra', nombre: 'Extra' });
    });
    const contenidoTrasEscritura = await fs.readFile(rutaTemporal, 'utf8');
    expect(contenidoTrasEscritura.endsWith('\n')).toBe(true);

    await fs.rm(directorio, { recursive: true, force: true });
  });
});
