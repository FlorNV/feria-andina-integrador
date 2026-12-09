# Bitácora de uso de IA · Feria Andina

Registro cronológico y verificable de cómo **Cardón Software** usó herramientas de IA (`opencode`, `Antigravity` y `GitHub Copilot`) durante el desarrollo del MVP **Feria Andina**, qué propuso la IA, qué decisión tomó el equipo (**`aceptado`**, **`ajustado`** o **`descartado`**) y cómo se verificó cada entrega.

---

## Resumen de uso verificable de las 7 skills (`.agents/skills/`)

| Skill | Dónde se usó | Evidencia (PR / Archivo) | Veredicto |
| --- | --- | --- | --- |
| `configurar-ci` | Revisión del pipeline `.github/workflows/ci.yml` y protección de `main` | PR #30 (`.github/workflows/ci.yml`, `docs/plan.md`) | `descartado` (caché npm sin lockfile) / `aceptado` (workflow actual) |
| `control-acceso` | RF1 Back: `POST /auth/login`, `GET /auth/me` y middlewares de rol/`cooperativaId` | PR #34 (`api/src/middleware/auth.ts`, `api/src/servicios/auth.servicio.ts`, `api/tests/auth.test.ts`) | `ajustado` (salt `Buffer` verificado contra `datos.json`) |
| `abm-productos-stock` | RF2 Back: catálogo público y CRUD de productos con ownership y baja lógica | PR #35 (`api/src/servicios/productos.servicio.ts`, `api/tests/productos.test.ts`, fix `a2e906a`) | `ajustado` (hallazgos QA RF2-08, RF2-09 y `403`) |
| `nuevo-endpoint` | RF3 `POST /pedidos` (`409` atómico) y RF4 `GET/PATCH /pedidos` (`recibido → preparado → entregado`) | PR #39 y PR #40 (`api/src/servicios/pedidos.servicio.ts`, `api/tests/pedidos.test.ts`) | `aceptado` |
| `panel-ventas` | RF5 Back (`GET /ventas` por producto y mes) y RF5 Front (`VentasPagina`) | PR #41 (`api/src/repositorios/ventas.repositorio.ts`) y PR #44 (`web/src/paginas/VentasPagina.tsx`) | `aceptado` |
| `debug-error` | Diagnóstico y fix de escritura innecesaria en lecturas de `RepositorioJson` | PR #45 (`api/tests/repositorio.test.ts` rojo → verde, `api/src/repositorios/repositorioJson.ts`) | `aceptado` |
| `refactor-seguro` | Extracción de funciones puras de reglas de negocio en `pedidos.servicio.ts` | PR #45 (`api/src/servicios/pedidos.servicio.ts`, 26/26 tests intactos) | `aceptado` |

---

## Entradas cronológicas

### 2026-12-06 / 2026-12-07 · Descarte de PR #1 y alineación de base documental, skills e issues (PR #30)

- **Quién:** Florencia Valdez (@FlorNV) · auditoría y revisión Leandro Cruz (@Leo-apu)
- **Herramienta:** opencode + Antigravity
- **Prompt / Skill:** Prompt 0.1 + `.agents/skills/configurar-ci/SKILL.md`
- **Qué propuso la IA:** inicialmente en PR #1 (`feature/docs-decisiones`) se documentaron ADRs con PostgreSQL, `docs/api-pedidos.md` y backlog sin issues. Al re-alinear en `chore/base-planificacion`, `opencode` propuso actualizar `AGENTS.md`, `README.md`, `docs/plan.md` y las 7 skills a JSON (`api/data/datos.json`) + `docs/openapi.yaml` + códigos `400/401/403/404/409`, crear 20 issues (`#10`–`#29`), eliminar `planificacion.md`, y consultó si agregar caché de npm en `ci.yml` y un esqueleto de `openapi.yaml`.
- **Veredicto:** `descartado` (PR #1 cerrado sin mergear; caché de npm en `ci.yml` descartada; esqueleto de `openapi.yaml` pospuesto a `#10`) y `ajustado` (unificación documental en PR #30).
- **Por qué:** persistir en PostgreSQL/SQL contradecía la decisión del equipo de garantizar puesta en marcha limpia con JSON + CI sin servicios externos; habilitar caché de npm antes de existir `api/package-lock.json` y `web/package-lock.json` habría roto el workflow de GitHub Actions.
- **Cómo se verificó:** cierre limpio de PR #1 sin mergear, `git grep` en `chore/base-planificacion` confirmando 0 menciones residuales a `api-pedidos.md`/`PostgreSQL`/`date_trunc`, aprobación en PR #30 y CI `lint-y-tests` en verde (`Run 47971756050`).

### 2026-12-08 · Contrato OpenAPI 3.0, base ejecutable `api/` y seed (Issue #10 · PR #31)

- **Quién:** Florencia Valdez (@FlorNV) · revisión Leandro Cruz (@Leo-apu)
- **Herramienta:** opencode
- **Prompt / Skill:** Prompt 0.2
- **Qué propuso la IA:** diseñar `docs/openapi.yaml` completo (RF1–RF5), `api/data/datos.json` con contraseñas hasheadas con `scrypt`, capa de repositorio tipada + `RepositorioMemoria` para tests y `GET /health`. En su propuesta inicial planteó que `GET /cooperativas` y `GET /cooperativas/:id/productos` requirieran autenticación y persistir sesiones en `datos.json`.
- **Veredicto:** `ajustado`
- **Por qué:** el catálogo de cooperativas debe ser público para compradores sin login previo; persistir sesiones en `datos.json` ensuciaría el seed versionado en cada prueba manual; además faltaba middleware CORS para `http://localhost:5173`.
- **Cómo se verificó:** auditoría de `docs/openapi.yaml` (596 líneas), verificación de 0 `any` y 0 contraseñas en texto plano en `api/`, y CI `lint-y-tests` en verde corriendo por primera vez `npm ci`, `eslint` y `vitest` sobre `api/` (`Run 47975474576`).

### 2026-12-08 · Matriz de casos borde y detección temprana de discrepancias QA (Issue #12 · PR #32)

- **Quién:** Elio Rodríguez (@ElioNRodriguez) · revisión Florencia Valdez (@FlorNV) y Leandro Cruz (@Leo-apu)
- **Herramienta:** GitHub Copilot
- **Prompt / Skill:** Prompt 0.3
- **Qué propuso la IA:** `docs/qa-matriz.md` con matriz completa de casos felices y borde (RF1–RF5) más una tabla de 8 hallazgos/discrepancias (D1–D8) entre `docs/plan.md` y `docs/openapi.yaml` con evidencia por archivo y línea.
- **Veredicto:** `aceptado`
- **Por qué:** detectó ambigüedades reales antes de escribir código de negocio (p. ej., D3: fechas inválidas correspondían a RF5 y no a `PedidoInput` de RF3; D7: `porProducto: []` y `porMes: []` requeridos en rango vacío).
- **Cómo se verificó:** revisión manual de `docs/qa-matriz.md` contra `docs/openapi.yaml` y CI en verde en PR #32.

### 2026-12-08 · Base mobile-first de `web/` y plantillas de documentación IA (Issue #11 · PR #33)

- **Quién:** Leandro Cruz (@Leo-apu) · aprobación equipo
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompt 0.4 + `modern-web-guidance` + `impeccable`
- **Qué propuso la IA:** scaffolding de `web/` (Vite 6 + React 18 + TypeScript estricto + Redux Toolkit + React Router + CSS Modules + Vitest + Testing Library), tipos 1 a 1 con `docs/openapi.yaml` en `web/src/tipos/api.ts`, cliente HTTP centralizado (`api.ts`), store tipado y plantillas `bitacora.md`, `impacto.md`, `CHANGELOG.md`.
- **Veredicto:** `ajustado`
- **Por qué:** `tsc --noEmit` detectó un conflicto de tipos entre `vite 6` y `vitest 2.1.8` en un único `vite.config.ts`; se resolvió limpiamente separando `vite.config.ts` y `vitest.config.ts` y agregando `vite-env.d.ts` y flags `future` de React Router para eliminar warnings en tests.
- **Cómo se verificó:** `npm run lint`, `npm run typecheck`, `npm test` (5/5), `npm run build` y verificación visual real en navegador en `375x812`, `360x800` y `1280x800` (0 errores, 0 overflow, targets `>= 44px`).

### 2026-12-08 · RF1 Back: Login simple y control de acceso por rol/cooperativa (Issue #13 · PR #34)

- **Quién:** Leandro Cruz (@Leo-apu) · aprobación equipo
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompt 1.1 + `.agents/skills/control-acceso/SKILL.md`
- **Qué propuso la IA:** `password.servicio.ts` (`scryptSync` + `timingSafeEqual`), `StoreSesiones` en memoria, `POST /auth/login`, `GET /auth/me` y middlewares `requerirAutenticacion`, `requerirRol`, `obtenerCooperativaIdSesion` y `verificarPropiedadCooperativa`.
- **Veredicto:** `ajustado`
- **Por qué:** antes de escribir código verificamos el formato exacto del hash en `api/data/datos.json` y comprobamos que el salt debía pasarse como `Buffer.from(saltHex, 'hex')` (como string devolvía `false` y habría causado `401` con `demo1234` en el seed real).
- **Cómo se verificó:** 10 tests de integración Supertest en `api/tests/auth.test.ts` (incluyendo verificación contra `api/data/datos.json` en solo lectura en memoria, `400`, `401`, `403` por rol y spoofing de `cooperativaId`) + CI verde (18/18 tests en `api/`).

### 2026-12-08 · RF2 Back: Catálogo público y ABM de productos + ciclo real de review QA (Issues #15 y #18 · PR #35)

- **Quién:** Leandro Cruz (@Leo-apu) · auditoría QA Elio Rodríguez (@ElioNRodriguez)
- **Herramienta:** Antigravity (implementación) + GitHub Copilot (auditoría QA Prompt 1.4)
- **Prompt / Skill:** Prompt 1.2 + `.agents/skills/abm-productos-stock/SKILL.md` + Prompt 1.4
- **Qué propuso la IA:** endpoints públicos `/cooperativas` y `/cooperativas/:id/productos`, ABM protegido `POST/PUT/DELETE /productos` con baja lógica (`activo = false`) si tiene pedidos y borrado físico si no. Al revisar el PR #35 con Prompt 1.4, Copilot de Elio detectó 2 desvíos reales: `crearProducto` lanzaba `404` cuando `POST /productos` en OpenAPI solo declara `201/400/401/403`, y en `PUT` faltaban casos de stock negativo/decimal (`RF2-08`) y campos faltantes (`RF2-09`).
- **Veredicto:** `ajustado` (commit `a2e906a`)
- **Por qué:** mantener coherencia 100% estricta entre implementación, `docs/openapi.yaml` y `docs/qa-matriz.md`.
- **Cómo se verificó:** fix `a2e906a` cambiando `NoEncontrado` → `AccesoDenegado` (`403`) en `crearProducto`, agregando casos `RF2-08`/`RF2-09` en `api/tests/productos.test.ts` (31/31 tests pasando), CI verde y aprobación de Elio cerrando `#15` y `#18`.

### 2026-12-08 · Sprint 1 Front: Login, Catálogo público y ABM de productos (Issues #14, #16, #17 · PRs #36, #37, #38)

- **Quién:** Leandro Cruz (@Leo-apu) · aprobación Florencia Valdez (@FlorNV)
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompt 1.3 + `modern-web-guidance` + `impeccable`
- **Qué propuso la IA:** 3 PRs atómicos (`1 issue = 1 PR`): `LoginPagina` + `iniciarSesionThunk` (`#14`), `CatalogoPagina` + `BadgeStock` + `catalogoSlice` (`#16`), y `AbmProductosPagina` con validación local y confirmación inline de baja (`#17`).
- **Veredicto:** `ajustado`
- **Por qué:** en la inspección visual en vivo a `360px` (Android) detectamos que la pill `"Mi cooperativa"` del header se partía en dos líneas; se ajustó `Layout.module.css` con `white-space: nowrap` y espaciado compacto.
- **Cómo se verificó:** 19/19 tests de Testing Library en `web/`, pruebas en vivo conectadas a la API local en `375x812` y `360x800` (0 errores en consola, 0 overflow, targets `>= 44px`) y CI verde en PRs #36, #37 y #38.

### 2026-12-08 · Sprint 2 Back: RF3 Pedidos (`409`), RF4 Estados y RF5 Ventas (Issues #20, #21, #22 · PRs #39, #40, #41)

- **Quién:** Matías Miranda (@GaffRivolta) · revisión y aprobación Leandro Cruz (@Leo-apu)
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompts 2.1 y 2.2 + `.agents/skills/nuevo-endpoint/SKILL.md` + `.agents/skills/panel-ventas/SKILL.md`
- **Qué propuso la IA:** 3 PRs limpios y modulares: `POST /pedidos` con acumulación de ítems repetidos y verificación previa de stock de todos los ítems antes de descontar (`409` atómico, `#20`), `GET /pedidos` aislado por rol/sesión + `PATCH /pedidos/:id/estado` con transición estricta `recibido → preparado → entregado` (`#21`), y `GET /ventas` con agregación tipada en `ventas.repositorio.ts` y validación estricta de fechas calendario UTC (`#22`).
- **Veredicto:** `aceptado`
- **Por qué:** cumplió 100% `AGENTS.md`, `docs/openapi.yaml` y `docs/qa-matriz.md` sin `any`, sin tocar `api/data/datos.json` y con +1.128 líneas de tests de integración en `pedidos.test.ts` y `ventas.test.ts`.
- **Cómo se verificó:** auditoría de cada PR (revisión manual de diffs y reglas de negocio) y CI `lint-y-tests` en verde en PRs #39, #40 y #41.

### 2026-12-08 · Sprint 2 Front: Carrito (`409`), Estados de pedido y Panel de ventas (Issues #23, #24, #25 · PRs #42, #43, #44)

- **Quién:** Leandro Cruz (@Leo-apu) · aprobación Matías Miranda (@GaffRivolta) y equipo
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompt 2.3 + `.agents/skills/panel-ventas/SKILL.md`
- **Qué propuso la IA:** 3 PRs separados: `carritoSlice` + `PanelCarrito` con recarga automática ante `409` (`#23`), `pedidosSlice` + `PedidosPagina` mostrando solo el botón de siguiente transición válida (`#24`), y `ventasSlice` + `VentasPagina` con filtros `desde`/`hasta` validados y barras proporcionales CSS puras (`#25`).
- **Veredicto:** `ajustado`
- **Por qué:** en `#23` el botón deshabilitado cuando `stock === 0` repetía el texto `"Sin stock"` del badge (provocando ambigüedad en pantalla y en Testing Library); se cambió a `"Agotado"`.
- **Cómo se verificó:** 31/31 tests de `web/`, CI verde en PRs #42, #43 y #44, y recorrido completo en vivo RF3 → RF4 → RF5 en iPhone `375x812` y Android `360x800` (Lucía compra 2 bufandas $30.000, stock baja `10 → 8`, Rosa pasa `recibido → preparado → entregado` y Panel de ventas muestra $30.000 y `2` unidades sin errores ni overflow).

### 2026-12-08 · Skills `debug-error`, `refactor-seguro` y cierre QA Sprint 2 (Issue #26 · PR #45)

- **Quién:** Leandro Cruz (@Leo-apu) y Elio Rodríguez (@ElioNRodriguez)
- **Herramienta:** GitHub Copilot (auditoría QA #26) + Antigravity (Q.1, Q.2 y fixes)
- **Prompt / Skill:** Prompts Q.1 (`debug-error`), Q.2 (`refactor-seguro`) y QA Sprint 2 (`#26`)
- **Qué propuso la IA:**
  - En auditoría `#26`, Copilot de Elio detectó 2 ajustes reales: `PedidoEstadoInput` en `docs/openapi.yaml:553` excluía `recibido` pese al rechazo `409` en retrocesos (`RF4-04`), y los tests Front de Sprint 2 no verificaban explícitamente el estado `cargando`.
  - Con `debug-error`, reprodujimos primero con un test fallido en `api/tests/repositorio.test.ts` el bug real de `RepositorioJson` (reescribía `datos.json` incluso en lecturas y omitía `\n` final) y aplicamos el fix mínimo.
  - Con `refactor-seguro`, extrajimos funciones puras (`validarItemsYCooperativa`, `verificarStockSuficiente`, `verificarTransicionEstado`) en `api/src/servicios/pedidos.servicio.ts`.
- **Veredicto:** `ajustado` (hallazgos QA `#26` incorporados) y `aceptado` (`debug-error` y `refactor-seguro`).
- **Por qué:** eliminó mutaciones espurias de `datos.json` en lecturas, mejoró la legibilidad modular de `pedidos.servicio.ts` sin tocar firmas públicas y cerró las 2 observaciones de QA Sprint 2.
- **Cómo se verificó:** test `repositorio.test.ts` verificado **en rojo antes del fix y en verde después**, 98/98 tests pasando (`66` en `api/` + `32` en `web/`), `lint`/`typecheck`/`build` en verde y aprobación de PR #45 cerrando `#26`.

---

## Verificación de reglas de negocio (línea a romper a propósito · RF1–RF5)

Cada regla crítica del MVP cuenta con un test que falla si se rompe deliberadamente la condición en el código:

| RF | Regla de negocio | Línea a romper a propósito | Test que falla |
| --- | --- | --- | --- |
| **RF1** | Rechazar contraseñas incorrectas (`401`) | `api/src/servicios/auth.servicio.ts` (`!verificarPassword(...)` → quitar `!`) | `api/tests/auth.test.ts` (expectativa `401`) |
| **RF2** | Rechazar stock negativo (`400`) | `api/src/validaciones/productos.validacion.ts:29` (quitar `\|\| stock < 0`) | `api/tests/productos.test.ts` (expectativa `400` en `stock: -1`) |
| **RF3** | Bloquear pedido con stock insuficiente (`409`) sin descontar | `api/src/servicios/pedidos.servicio.ts` (`verificarStockSuficiente`: quitar condición `producto.stock < cantidad`) | `api/tests/pedidos.test.ts` (RF3-03 expectativa `409` y stock intacto) |
| **RF4** | Bloquear saltos/retrocesos fuera de `recibido → preparado → entregado` (`409`) | `api/src/servicios/pedidos.servicio.ts` (`verificarTransicionEstado`: desactivar guarda `TRANSICIONES_VALIDAS`) | `api/tests/pedidos.test.ts` (RF4-03/RF4-04 expectativa `409`) |
| **RF5** | Rechazar fechas inválidas y rango invertido (`400`) | `api/src/validaciones/ventas.validacion.ts:38` (calendario) y `:52` (`hasta < desde`) | `api/tests/ventas.test.ts` (RF5-05/RF5-06 expectativa `400`) |
