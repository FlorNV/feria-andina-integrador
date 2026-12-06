# Feria Andina

MVP de **Cardón Software** para la cooperativa **«Manos de la Quebrada»**. Resuelve la pérdida de pedidos y la falta de control de stock y ventas, reemplazando el cuaderno y los pedidos por WhatsApp por una aplicación simple que funciona bien en el celular.

## Funcionalidades del MVP

- **RF1 · Roles y login simple:** dos roles, `cooperativa` y `comprador`.
- **RF2 · ABM de productos con stock:** alta, baja y modificación de productos.
- **RF3 · Pedidos con límite de stock:** el comprador arma y confirma un pedido; no se puede pedir más que el stock disponible (`409`).
- **RF4 · Estados del pedido:** la cooperativa cambia el estado `recibido → preparado → entregado`.
- **RF5 · Panel de ventas:** ventas por producto y por mes.

## Stack

- **Front (`web/`):** React, TypeScript, Redux Toolkit, Vitest y Testing Library.
- **Back (`api/`):** Node.js, Express y PostgreSQL.
- **CI:** GitHub Actions (lint + tests en cada PR).
- **Contrato de API:** `docs/api-pedidos.md`.

## Estructura

- `web/` frontend.
- `api/` backend.
- `docs/` documentación, contrato de API y plan de trabajo.

## Puesta en marcha

Requisitos: Node.js y PostgreSQL.

```bash
# API
cd api
npm install
npm test
npm run lint

# Front
cd web
npm install
npm test
npm run lint
```

> La estructura `web/` y `api/` se está incorporando de forma incremental. Los comandos aplican una vez que cada subcarpeta tenga su `package.json`.

## Documentación

- [`docs/plan.md`](docs/plan.md) · equipo, roles, backlog, sprints y acuerdos.
- [`docs/decisiones.md`](docs/decisiones.md) · registro de decisiones (ADR).
- [`docs/setup-repositorio.md`](docs/setup-repositorio.md) · repo, CI y protección de `main`.
- [`docs/bitacora.md`](docs/bitacora.md) · uso de IA e impacto.
- `docs/api-pedidos.md` · contrato de API (pendiente).

## Equipo y flujo de trabajo

El equipo, roles, backlog priorizado y sprints están en `docs/plan.md`.

- Ramas: `feature/<issue>-<nombre>`.
- Los PRs requieren al menos una revisión.
- No se mergea con el pipeline en rojo.
- Commits con **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Próximos pasos (fuera del MVP)

- Pagos en línea.
- Envíos con seguimiento.
- Notificaciones.
- App nativa.
