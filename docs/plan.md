# Plan de trabajo · Feria Andina

> Backlog real y vinculado a GitHub. Cada issue = un responsable = un PR (`Closes #<issue>`).
> Persistencia: archivo JSON `api/data/datos.json` (seed versionado) vía capa de repositorio tipada; contrato oficial en `docs/openapi.yaml`.

## Equipo y roles

| Persona          | Usuario GitHub   | Rol(es)            | Herramienta de IA principal |
| ---------------- | ---------------- | ------------------ | --------------------------- |
| Florencia Valdez | @FlorNV          | Tech Lead / DevOps | opencode                    |
| Leandro Cruz     | @Leo-apu         | Front / Bitácora   | Antigravity                 |
| Matias Miranda   | @GaffRivolta     | Back               | Antigravity                 |
| Elio Rodriguez   | @ElioNRodriguez  | QA                 | copilot                     |

## Fases, sprints y fechas

- **Fase 0 — 7/12 23:00:** contrato OpenAPI + base `api/` y `web/` + QA inicial.
- **Sprint 1 — 7/12 (noche):** RF1 (login/auth) + RF2 (ABM productos y catálogo) + QA Sprint 1. CI ya activo.
- **Sprint 2 — 7/12 23:00 → 8/12 10:00:** RF3 (pedidos) + RF4 (estados) + RF5 (ventas) + QA Sprint 2.
- **Cierre — 8/12 10:00:** auditoría OpenAPI + README, bitácora/impacto y demo en vivo.
- **Reunión de seguimiento:** 7/12 23:00 (arranque Fase 0 + Sprint 1) y **checkpoint 8/12 10:00** (Sprint 2 + preparación de demo/cierre).

## Backlog priorizado (issues reales)

| # | Historia / Issue | Responsable | Sprint | Estado |
|---|---|---|---|---|
| [#10](https://github.com/FlorNV/feria-andina-integrador/issues/10) | Fase 0 · Back — Contrato OpenAPI (`docs/openapi.yaml`) + base `api/` y seed `datos.json` (Paso 0.2) | @FlorNV | Fase 0 | Abierto |
| [#11](https://github.com/FlorNV/feria-andina-integrador/issues/11) | Fase 0 · Front — Base `web/` + plantillas `bitacora.md`, `impacto.md`, `CHANGELOG.md` | @Leo-apu | Fase 0 | Abierto |
| [#12](https://github.com/FlorNV/feria-andina-integrador/issues/12) | Fase 0 · QA — Matriz de casos borde y plan de QA | @ElioNRodriguez | Fase 0 | Abierto |
| [#13](https://github.com/FlorNV/feria-andina-integrador/issues/13) | Sprint 1 · Back — RF1 Login/Auth | @Leo-apu | 1 | Abierto |
| [#14](https://github.com/FlorNV/feria-andina-integrador/issues/14) | Sprint 1 · Front — RF1 Login | @Leo-apu | 1 | Abierto |
| [#15](https://github.com/FlorNV/feria-andina-integrador/issues/15) | Sprint 1 · Back — RF2 ABM de productos con stock | @Leo-apu | 1 | Abierto |
| [#16](https://github.com/FlorNV/feria-andina-integrador/issues/16) | Sprint 1 · Front — RF2 Catálogo | @Leo-apu | 1 | Abierto |
| [#17](https://github.com/FlorNV/feria-andina-integrador/issues/17) | Sprint 1 · Front — RF2 ABM de productos | @Leo-apu | 1 | Abierto |
| [#18](https://github.com/FlorNV/feria-andina-integrador/issues/18) | Sprint 1 · QA — Revisión de PRs y casos borde | @ElioNRodriguez | 1 | Abierto |
| [#19](https://github.com/FlorNV/feria-andina-integrador/issues/19) | CI — GitHub Actions (lint + tests en `api/` y `web/`) | @FlorNV | 1 | **Cerrado** (ya resuelto) |
| [#20](https://github.com/FlorNV/feria-andina-integrador/issues/20) | Sprint 2 · Back — RF3 `POST /pedidos` con límite de stock (`409`) | @GaffRivolta | 2 | Abierto |
| [#21](https://github.com/FlorNV/feria-andina-integrador/issues/21) | Sprint 2 · Back — RF4 `GET/PATCH /pedidos` (estados) | @GaffRivolta | 2 | Abierto |
| [#22](https://github.com/FlorNV/feria-andina-integrador/issues/22) | Sprint 2 · Back — RF5 `GET /ventas` (panel de ventas) | @GaffRivolta | 2 | Abierto |
| [#23](https://github.com/FlorNV/feria-andina-integrador/issues/23) | Sprint 2 · Front — RF3 Carrito | @Leo-apu | 2 | Abierto |
| [#24](https://github.com/FlorNV/feria-andina-integrador/issues/24) | Sprint 2 · Front — RF4 Estados | @Leo-apu | 2 | Abierto |
| [#25](https://github.com/FlorNV/feria-andina-integrador/issues/25) | Sprint 2 · Front — RF5 Panel de ventas | @Leo-apu | 2 | Abierto |
| [#26](https://github.com/FlorNV/feria-andina-integrador/issues/26) | Sprint 2 · QA — Casos borde RF3/RF4/RF5 | @ElioNRodriguez | 2 | Abierto |
| [#27](https://github.com/FlorNV/feria-andina-integrador/issues/27) | Cierre — Auditoría OpenAPI + README en carpeta limpia | @FlorNV | Cierre | Abierto |
| [#28](https://github.com/FlorNV/feria-andina-integrador/issues/28) | Cierre — Bitácora, Impacto y Cheatsheet | @Leo-apu | Cierre | Abierto |
| [#29](https://github.com/FlorNV/feria-andina-integrador/issues/29) | Cierre QA — Guión y recorrido de demo en vivo | @ElioNRodriguez | Cierre | Abierto |

> Cobertura por requerimiento: **RF1–RF5** tienen issue de **Back**, de **Front** y de **QA** con responsable asignado. Las pantallas de login, catálogo/ABM y cambio de estados tienen dueño en Front.

## Criterios de aceptación por historia

Formato: criterios verificables con tests, incluyendo los códigos HTTP acordados (`400/401/403/404/409`).

- **#10 Fase 0 Back:** `docs/openapi.yaml` OpenAPI 3 válido con RF1–RF5 y códigos `400/401/403/404/409`; `api/` con scripts `lint`/`test` y `npx tsc --noEmit` en verde; seed `api/data/datos.json` versionado y tests en store aislado sin tocar el archivo real.
- **#11 Fase 0 Front:** `web/` con scripts `lint`/`test` verdes; plantillas `bitacora.md`, `impacto.md`, `CHANGELOG.md` creadas; test de humo con Testing Library.
- **#12 Fase 0 QA:** matriz de casos borde por RF con su código esperado (`400/401/403/404/409`); plan de QA por sprint con responsable.
- **#13 RF1 Back:** login válido 200 con rol + `cooperativaId`; credenciales inválidas `401`; sin sesión `401`; rol incorrecto `403`; acceso cruzado `403`; inexistente `404`; tests Supertest.
- **#14 RF1 Front:** login accesible (label/role) con error `401` visible; thunk carga/éxito/error; sesión mínima sin derivados; tests de comportamiento.
- **#15 RF2 Back:** alta 201/edición 200/baja 204; inválidos `400`; ajena `403`/inexistente `404`; stock ≥ 0 y escritura atómica; tests de validación/ownership/stock.
- **#16 RF2 Catálogo Front:** lista con stock y estados carga/vacío/error; selectores para derivados; accesible/mobile-first; tests.
- **#17 RF2 ABM Front:** alta/edición con validación (precio/stock ≥ 0) y borrado con confirmación; feedback `400/403/404`; tests de comportamiento.
- **#18 QA Sprint 1:** checklist aplicado a PRs de RF1/RF2; casos `400/401/403/404` ejecutados; reporte con veredicto `aceptar`/`ajustar`/`descartar`.
- **#19 CI:** lint + tests en `api/` y `web/` sin servicios externos; falla si una subcarpeta falla; protección de `main` activa. *(Cerrado: ya resuelto.)*
- **#20 RF3 Back:** `POST /pedidos` 201 descuenta stock; cantidad ≤ 0 / mezcla de cooperativas / fechas inválidas `400`; stock insuficiente `409` sin alterar stock.
- **#21 RF4 Back:** `GET/PATCH /pedidos` propios; transición válida 200; inválida `409`; cruzado `403`; inexistente `404`.
- **#22 RF5 Back:** `GET /ventas` por producto y por mes solo de la cooperativa; período vacío OK; fechas inválidas `400`; cruzado `403`.
- **#23 RF3 Front:** carrito respeta stock; confirmar 201; `409` visible; thunk carga/éxito/error; tests.
- **#24 RF4 Front:** estados solo en orden válido; acciones fuera de orden ocultas/deshabilitadas; `409` visible; tests.
- **#25 RF5 Front:** panel ventas mobile-first con carga/vacío/error; consume `GET /ventas` vía thunk; tests.
- **#26 QA Sprint 2:** casos `409` stock, `409` transición, `403` cruzado, `400` validación; checklist de PRs RF3–RF5; reporte con veredicto.
- **#27 Cierre (FlorNV):** `openapi.yaml` coincide con endpoints y códigos; README reproducible desde carpeta limpia solo con Node; sin referencias a `api-pedidos.md` ni PostgreSQL.
- **#28 Cierre (Leo-apu):** `bitacora.md` con prompts/decisiones e impacto por sprint; `impacto.md` y `CHANGELOG.md` al día; cheatsheet.
- **#29 Cierre QA:** guión publicar→pedir→estado→ventas; verifica `400/403/404/409` en vivo; checklist de cierre.

## Acuerdos del equipo

- Ramas: `feature/<issue>-<nombre>`.
- Todo PR tiene al menos una revisión de otra persona.
- Nadie mergea con el pipeline en rojo.
- **1 issue = 1 responsable = 1 PR**; el PR cierra su issue con `Closes #<issue>`.
- Cada regla de negocio tiene un test que falla si se rompe la regla a propósito.
- Todo issue se vincula al **Project Board** del repo.
- Reunión de seguimiento: 7/12 23:00 y checkpoint 8/12 10:00.

## Riesgos y cómo los manejamos

| Riesgo | Qué hacemos si pasa |
| ------ | ------------------- |
| Stock inconsistente por concurrencia | Escritura atómica en la capa de repositorio sobre `api/data/datos.json` + tests de stock |
| `datos.json` corrupto por tests | Tests sobre store en memoria o archivo temporal; nunca escribir el archivo real |
| CI no bloquea el merge | Branch protection de `main` (ya activa) |
| Contrato desactualizado | Actualizar `docs/openapi.yaml` en el mismo PR |
| Alcance fuera del MVP | Registrarlo en "próximos pasos" del `README` |
| Login simple mal asegurado | Credenciales hasheadas y sin secretos en el repo |

## GitHub Projects

Crear el Project, vincularlo al repo y agregar cada issue con `+ Add item` (pegando su URL o buscando por título). Activar el workflow “Item closed → Done”. Ver instrucciones de vinculación al final del PR / en la conversación.
