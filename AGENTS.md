# Feria Andina · Instrucciones para agentes de IA

## Contexto y propósito

Feria Andina es el MVP de **Cardón Software** para la cooperativa **«Manos de la Quebrada»**. Resuelve la pérdida de pedidos y la falta de control de stock y ventas. El detalle del pedido, usuarios y criterios de éxito está en `brief.md`.

Hay dos roles:
- **Cooperativa:** publica su catálogo, controla el stock, recibe pedidos, cambia su estado y ve sus ventas.
- **Comprador:** mira productos de una cooperativa, arma un pedido y lo confirma.

## Alcance del MVP (requerimientos funcionales)

- **RF1 · Roles y login simple:** dos roles (`cooperativa`, `comprador`) con autenticación simple.
- **RF2 · ABM de productos con stock:** alta, baja y modificación de productos con control de stock.
- **RF3 · Pedidos con límite de stock:** el comprador arma y confirma un pedido; no se puede pedir más que el stock disponible (responder `409`).
- **RF4 · Estados del pedido:** la cooperativa cambia el estado `recibido → preparado → entregado` (con control de acceso).
- **RF5 · Panel de ventas:** ventas por producto y por mes.

## Stack

- **Front (`web/`):** React, TypeScript, Redux Toolkit, Vitest y Testing Library para tests unitarios.
- **Back (`api/`):** Node.js, Express y PostgreSQL.
- **CI:** GitHub Actions (lint + tests en cada PR).
- **Contrato:** la API se documenta en `docs/api-pedidos.md` y debe mantenerse actualizada.

## Estructura

- `web/` frontend, `api/` backend, `docs/` documentación y contrato de API.
- `docs/plan.md` concentra equipo, roles, backlog, sprints y acuerdos de trabajo.
- No alterar la estructura general de carpetas sin confirmación.

## Comandos

- Instalar dependencias: `npm install` (en `web/` o `api/` según corresponda).
- Correr tests: `npm test` (o `npx vitest run` en `web/`).
- Revisar estilo y tipos: `npm run lint` / `npx tsc --noEmit`.
- El pipeline de CI corre lint y tests en cada PR y bloquea el merge si fallan.

## Convenciones

- Usar TypeScript estricto; no usar `any`.
- Usar nombres del dominio en español (`producto`, `pedido`, `cooperativa`, `carrito`, `stock`).
- Escribir código modular, legible y acompañado de tests cuando aplique.
- Separar capas en la API: ruta, controlador, servicio y validación.
- Errores de la API con formato `{ "error": "string" }` y códigos HTTP coherentes (`400`, `403`, `404`, `409`).
- Usar **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Ramas con formato `feature/<issue>-<nombre>`; todo PR requiere al menos una revisión y no se mergea con el pipeline en rojo.

## Seguridad (RNF)

- Cada cooperativa ve y modifica **solo lo suyo**: aplicar control por rol y por `cooperativaId` en cada operación.
- Usar **consultas parametrizadas**; nunca interpolar SQL con datos del usuario.
- No incluir secretos ni credenciales en el repo.

## Calidad y testing (RNF)

- Tests de las **reglas de negocio** con casos borde (stock insuficiente, transiciones inválidas, acceso cruzado entre cooperativas).
- Tests de **integración** de los endpoints principales (Vitest + Supertest en `api/`).
- En `web/`, tests unitarios con Vitest.

## Mantenibilidad y automatización (RNF)

- `README` que una persona nueva pueda seguir desde una carpeta limpia.
- `docs/plan.md` al día con roles, backlog priorizado y sprints.
- `docs/decisiones.md` con las decisiones de arquitectura y proceso (ADR).
- `docs/setup-repositorio.md` con el setup, CI y protección de `main`.
- `docs/bitacora.md` con el registro de uso de IA y su impacto.
- `docs/api-pedidos.md` (OpenAPI) actualizado ante cada cambio de contrato.
- Diseño **mobile-first**: muchas cooperativas operan desde el celular en la feria.

## Fuera de alcance (próximos pasos)

Pagos en línea, envíos con seguimiento, notificaciones y app nativa. Si sobra tiempo, documentarlos como próximos pasos en el `README`.

## No hacer

- No agregar ni modificar dependencias sin avisar primero.
- No leer, crear ni modificar archivos `.env` ni exponer secretos o credenciales.
- No alterar la estructura general de carpetas (`web/`, `api/`, `docs/`) sin confirmación.
- No implementar funcionalidad fuera del alcance del MVP sin registrarla como próximo paso.
- No cambiar contratos públicos (rutas, tipos, códigos HTTP) sin actualizar `docs/api-pedidos.md`.
