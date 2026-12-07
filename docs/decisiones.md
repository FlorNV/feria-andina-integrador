# Decisiones · Feria Andina

Registro de decisiones de arquitectura y proceso (ADR). Cada entrada documenta el contexto, la decisión, sus consecuencias y su estado. Las decisiones se referencian por hito/commit para evitar ambigüedad de fechas.

| ID      | Decisión                                                        | Estado     |
| ------- | --------------------------------------------------------------- | ---------- |
| ADR-001 | Repositorio público `feria-andina-integrador` en rama `main`     | Aceptada   |
| ADR-002 | Stack tecnológico del MVP                                        | Aceptada   |
| ADR-003 | Convenciones de ramas, commits y PR                             | Aceptada   |
| ADR-004 | CI con GitHub Actions (`lint-y-tests`)                          | Aceptada   |
| ADR-005 | Protección de la rama `main`                                    | Aceptada   |
| ADR-006 | Seguridad multi-cooperativa y consultas parametrizadas          | Aceptada   |
| ADR-007 | Estrategia de testing                                           | Aceptada   |
| ADR-008 | Documentación y contrato de API                                 | Aceptada   |
| ADR-009 | Fuera de alcance y próximos pasos                               | Aceptada   |

---

## ADR-001 · Repositorio público y rama `main`

- **Contexto:** El equipo necesitaba un remoto compartido para el MVP y una rama estable.
- **Decisión:** Crear el repositorio público `FlorNV/feria-andina-integrador` con rama por defecto `main` y subir el proyecto (commit inicial `0e33f76`).
- **Consecuencias:** El código es visible públicamente (sin secretos en el repo). `main` es la rama estable y de integración.
- **Estado:** Aceptada.

## ADR-002 · Stack tecnológico

- **Contexto:** El brief y la planificación definen el stack del MVP.
- **Decisión:** Front en `web/` con React, TypeScript, Redux Toolkit, Vitest y Testing Library. Back en `api/` con Node.js, Express y PostgreSQL. CI con GitHub Actions.
- **Consecuencias:** TypeScript estricto y sin `any`; separación de capas en la API (ruta, controlador, servicio, validación).
- **Estado:** Aceptada.

## ADR-003 · Ramas, commits y PR

- **Contexto:** Se necesita un flujo de trabajo predecible y revisable.
- **Decisión:** Ramas `feature/<nombre>`, **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) y PR con al menos una revisión de otra persona antes del merge. El backlog se gestiona en `docs/plan.md` (no se usan issues de GitHub como unidad obligatoria).
- **Consecuencias:** No se pushea directo a `main`; todo cambio pasa por PR con revisión y CI en verde.
- **Estado:** Aceptada (actualizada: se retiró la convención basada en issues).

## ADR-004 · CI con GitHub Actions

- **Contexto:** El brief exige un pipeline que corra lint y tests en cada PR y bloquee el merge si fallan.
- **Decisión:** Crear `.github/workflows/ci.yml` (commit `d839ec5`) con workflow `CI` y job `lint-y-tests`. Se dispara en `push` a `main` y en `pull_request`. Recorre `api/` y `web/`: si existe `package.json`, instala (`npm ci` con lockfile o `npm install`), corre `npm run lint` y `npm test`. Si la carpeta no existe todavía, emite un aviso y la omite.
- **Consecuencias:** A medida que se incorporen `api/` y `web/`, el pipeline valida automáticamente. Mientras no existan, el job pasa sin validar código.
- **Estado:** Aceptada. Primera ejecución exitosa (run `47447835662`).

## ADR-005 · Protección de `main`

- **Contexto:** El CI por sí solo no impide merges ni pushes directos.
- **Decisión:** Proteger `main` con:
  - check requerido `lint-y-tests` en modo *strict* (rama actualizada);
  - 1 aprobación de PR (aprobaciones obsoletas se descartan);
  - reglas aplicadas también a administradores (`enforce_admins`);
  - sin force-push ni borrado de la rama;
  - resolución de conversaciones requerida.
- **Consecuencias:** Todo cambio entra por PR con revisión y CI verde. Cada PR necesita la aprobación de otro colaborador.
- **Detalle reproducible:** ver `docs/setup-repositorio.md`.
- **Estado:** Aceptada.

## ADR-006 · Seguridad multi-cooperativa

- **Contexto:** Cada cooperativa debe ver y modificar solo lo suyo.
- **Decisión:** Aplicar control por rol (`cooperativa`, `comprador`) y por `cooperativaId` en cada operación; usar consultas parametrizadas; no incluir secretos ni credenciales en el repo.
- **Consecuencias:** Los endpoints deben responder `403` ante acceso cruzado y nunca confiar en ids enviados por el cliente para autorizar.
- **Estado:** Aceptada.

## ADR-007 · Estrategia de testing

- **Contexto:** El brief pide tests de reglas de negocio con casos borde e integración de endpoints.
- **Decisión:** Tests de reglas de negocio y casos borde (stock insuficiente `409`, transiciones inválidas, acceso cruzado) más tests de integración con Vitest + Supertest en `api/`. En `web/`, tests unitarios con Vitest y Testing Library.
- **Consecuencias:** El CI ejecuta lint y tests en cada PR.
- **Estado:** Aceptada.

## ADR-008 · Documentación y contrato de API

- **Contexto:** Se necesita documentación mantenible y un contrato claro.
- **Decisión:** Mantener `README.md`, `AGENTS.md`, `docs/plan.md`, este registro de decisiones, `docs/setup-repositorio.md` y `docs/bitacora.md`. El contrato de API se documenta en `docs/api-pedidos.md` y se actualiza ante cada cambio.
- **Consecuencias:** `docs/api-pedidos.md` queda como entregable pendiente; cualquier cambio de contrato debe reflejarse en el mismo PR.
- **Estado:** Aceptada (contrato de API pendiente de creación).

## ADR-009 · Fuera de alcance

- **Contexto:** El MVP debe mantenerse acotado.
- **Decisión:** Pagos en línea, envíos con seguimiento, notificaciones y app nativa quedan fuera del alcance y se registran como próximos pasos en el `README`.
- **Consecuencias:** No se implementan sin una decisión de producto que amplíe el alcance.
- **Estado:** Aceptada.
