# Changelog

Todos los cambios relevantes de **Feria Andina** se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las convenciones de commits del proyecto.

## [Unreleased]

### Added
- Base documental unificada (`AGENTS.md`, `README.md`, `docs/plan.md`) y 7 skills alineadas a persistencia JSON (`api/data/datos.json`) y contrato `docs/openapi.yaml` (PR #30).
- Pipeline de CI en GitHub Actions (`lint-y-tests`) con protección de `main` activa (#19).
- Contrato OpenAPI 3.0 completo (`docs/openapi.yaml`), base ejecutable de `api/` con Express + TypeScript estricto, repositorio tipado, seed inicial `api/data/datos.json`, CORS y endpoint `GET /health` con tests (#10, PR #31).
- Matriz de casos de prueba felices y borde RF1–RF5 y auditoría de discrepancias en `docs/qa-matriz.md` (#12, PR #32).
- Base ejecutable de `web/` (Vite + React + TypeScript estricto + Redux Toolkit + React Router + CSS Modules + Vitest + Testing Library), tipos alineados 1 a 1 con `docs/openapi.yaml`, cliente HTTP centralizado y diseño base mobile-first (#11).
- Plantillas iniciales de trazabilidad de IA: `docs/bitacora.md`, `docs/impacto.md` y `CHANGELOG.md` (#11).
- RF1 Back: endpoints `POST /auth/login` y `GET /auth/me` con verificación `scrypt` (`timingSafeEqual`), sesiones en memoria y middlewares de control de acceso por rol y `cooperativaId` (#13).
- RF2 Back: catálogo público (`GET /cooperativas`, `GET /cooperativas/:cooperativaId/productos`) y ABM de productos con stock (`POST/PUT/DELETE /productos`) con aislamiento por cooperativa y baja lógica cuando existen pedidos (#15).
- RF1 Front: pantalla de login accesible mobile-first (`LoginPagina`), thunk `iniciarSesionThunk` con estados de carga/éxito/error, selectores derivados por rol y protección de `/panel` (#14).
- RF2 Front Catálogo: slice `catalogoSlice` con thunks y selectores derivados, componente `BadgeStock` y pantalla pública mobile-first `CatalogoPagina` con estados carga/vacío/error (#16).
- RF3 Back: endpoint `POST /pedidos` exclusivo para rol `comprador` con validación de ítems y cooperativa, control previo de stock (acumulando productos repetidos y respondiendo `409` sin mutaciones ante faltante), descuento atómico, cálculo de totales e historial inicial `recibido` (#20).
- RF4 Back: endpoints `GET /pedidos` (filtrado estricto por `cooperativaId` o `compradorId` de la sesión) y `PATCH /pedidos/:id/estado` exclusivo para cooperativa dueña con transición estricta `recibido → preparado → entregado`, registro en `historialEstados` y errores `400/401/403/404/409` (#21).
- RF5 Back: endpoint `GET /ventas` exclusivo para rol `cooperativa` con agregación tipada en repositorio por producto (incluyendo bajas lógicas) y por mes (`YYYY-MM`) según fecha de cambio a `entregado`, filtros inclusivos `desde`/`hasta` validados (`400` ante fechas inexistentes o rango invertido) y aislamiento estricto por sesión (#22).
- RF2 Front ABM: pantalla `AbmProductosPagina` exclusiva para cooperativas con alta, edición, confirmación inline de baja, validación local y thunks Redux (`crearProductoThunk`, `modificarProductoThunk`, `eliminarProductoThunk`) (#17).
- RF3 Front Carrito: slice `carritoSlice` con thunk `confirmarPedidoThunk`, límites de stock en UI, prevención de mezcla de cooperativas, `PanelCarrito` mobile-first y manejo de error `409` con recarga automática del catálogo (#23).
- RF4 Front Estados: slice `pedidosSlice` (`cargarPedidosThunk`, `cambiarEstadoPedidoThunk`) y pantalla `PedidosPagina` mobile-first con historial de fechas/horas, único botón de transición válida (`Marcar preparado` / `Marcar entregado`) y manejo de error `409` (#24).
- RF5 Front Ventas: slice `ventasSlice` con selectores derivados de totales y pantalla `VentasPagina` mobile-first con filtros `desde`/`hasta` validados, resumen total, desglose por producto y por mes y estado vacío amigable (#25).
- Documentación de cierre IA: `docs/bitacora.md` completa (evidencia de las 7 skills, veredictos `aceptado`/`ajustado`/`descartado` y líneas a romper a propósito RF1–RF5), `docs/impacto.md` (8 tareas reales medidas y conclusión) y `docs/cheatsheet.md` de una página (#28).

### Fixed
- `RepositorioJson`: evitada la reescritura en disco durante transacciones de solo lectura y preservado el salto de línea final `\n`, verificado primero con test de reproducción (`debug-error`).
- QA Sprint 2 (#26): alineado el enum `PedidoEstadoInput` en `docs/openapi.yaml` (`[recibido, preparado, entregado]`) con el rechazo `409` ante retrocesos, y agregada verificación explícita de estado `cargando` en tests de `PanelCarrito`, `PedidosPagina` y `VentasPagina`.

### Changed
- Refactor seguro en `api/src/servicios/pedidos.servicio.ts` (`refactor-seguro`): extraídas funciones puras `validarItemsYCooperativa`, `verificarStockSuficiente` y `verificarTransicionEstado` sin alterar contratos públicos.
- Cierre de contrato y documentación (#27): `GET /pedidos` documenta `403` defensivo por sesión de cooperativa inválida; `Usuario.cooperativaId` se define como campo opcional (omitido para comprador); README reescrito con setup Node 20+ limpio, comandos de ejecución/lint/typecheck/test/build, credenciales demo del seed y sección explícita de CI/protección de `main`.

### Fixed
- `RepositorioJson`: evitada la reescritura en disco durante transacciones de solo lectura y preservado el salto de línea final `\n`, verificado primero con test de reproducción (`debug-error`).
- QA Sprint 2 (#26): alineado el enum `PedidoEstadoInput` en `docs/openapi.yaml` (`[recibido, preparado, entregado]`) con el rechazo `409` ante retrocesos, y agregada verificación explícita de estado `cargando` en tests de `PanelCarrito`, `PedidosPagina` y `VentasPagina`.

### Changed
- Refactor seguro en `api/src/servicios/pedidos.servicio.ts` (`refactor-seguro`): extraídas funciones puras `validarItemsYCooperativa`, `verificarStockSuficiente` y `verificarTransicionEstado` sin alterar contratos públicos.

### Removed
- Plantilla duplicada `planificacion.md` de la raíz del repositorio (PR #30).
