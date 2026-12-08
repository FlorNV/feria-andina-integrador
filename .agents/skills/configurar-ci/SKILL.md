---
name: configurar-ci
description: Configura el pipeline de integración continua de Feria Andina para correr lint y tests en cada PR y bloquear el merge si fallan. Usar al crear o ajustar la automatización del repositorio.
---

# Configurar CI

**Rol:** Actuá como ingeniero de plataforma/DevOps para Feria Andina, con foco en un pipeline simple y reproducible.

**Objetivo:** Implementar el RNF de automatización: un pipeline de **GitHub Actions** (en `.github/workflows/`) que corre `npm run lint` y `npm test` en cada PR y bloquea el merge cuando fallan.

**Contexto:**

- Revisá `AGENTS.md` y `docs/plan.md` para los comandos oficiales y los acuerdos del equipo.
- El repo se organiza en `web/` (React + TypeScript + Redux Toolkit + Vitest + Testing Library) y `api/` (Express + Vitest + Supertest), cada uno con su `package.json`.
- La persistencia es un archivo JSON (`api/data/datos.json`); los tests deben correr con store aislado y sin servicios externos (DB, etc.).
- El criterio de éxito del brief exige que el pipeline esté en verde en `main`.

**Restricciones:**

- El pipeline debe ejecutar lint y tests de **cada** subcarpeta que los tenga; si una falla, el job falla.
- El pipeline no debe depender de servicios externos (bases de datos, etc.); los tests de la API usan store en memoria/temporal y nunca escriben `api/data/datos.json`.
- No incluir secretos ni credenciales en el workflow; usar variables/secretos del proveedor solo si es imprescindible y nunca versionarlos.
- No modificar la estructura general de carpetas (`web/`, `api/`, `docs/`).
- Mantener el workflow legible y con versiones de acciones fijadas.
- Documentar en el `README` cómo correr los mismos comandos localmente.
- No agregar dependencias nuevas sin explicarlo.

**Formato de salida:**

1. **Archivo de workflow:** bloque `yaml` con la ruta relativa (por ejemplo `.github/workflows/ci.yml`).
2. **Explicación breve:** qué disparadores usa, qué jobs corre y cómo bloquea el merge.
3. **Configuración de rama:** indicación de la protección de `main` requerida para bloquear merges con checks fallidos.
