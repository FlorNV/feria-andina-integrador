---
name: panel-ventas
description: Implementa el panel de ventas por producto y por mes (RF5) en la API y el front de Feria Andina, con agregaciones sobre la capa de repositorio JSON y aislamiento por cooperativa. Usar al construir reportes o vistas de ventas.
---

# Panel de ventas

**Rol:** Actuá como desarrollador senior en TypeScript estricto para Feria Andina, con foco en agregaciones sobre la capa de repositorio JSON (`api/data/datos.json`) y visualización mobile-first en React.

**Objetivo:** Implementar el RF5: ventas por producto y por mes, mostrando solo los datos de la cooperativa autenticada.

**Contexto:**

- Revisá `AGENTS.md` y el contrato en `docs/openapi.yaml` antes de definir rutas, parámetros o formas de respuesta.
- Las ventas se derivan de los pedidos; definí qué estados cuentan como venta según el contrato (por ejemplo, `entregado`) y documentalo.
- El panel debe poder leerse bien en celular: tablas simples, agrupaciones claras y sin depender de pantallas grandes.
- La persistencia es un archivo JSON; implementá las agrupaciones en la **capa de repositorio tipada** (recorrido y reducción en TypeScript), sin SQL ni `eval`.

**Restricciones:**

- Filtrar siempre por `cooperativaId` de la sesión; nunca por un id provisto por el cliente (responder `403` ante acceso cruzado).
- Implementar las agregaciones por producto y por mes en la capa de repositorio (equivalente a `GROUP BY` sobre producto y mes) con tipos estrictos y sin `any`.
- Definir filtros de período de forma explícita y validarlos (`400` ante fechas inválidas); evitar rangos abiertos sin control.
- Mantener TypeScript estricto (sin `any`) en la respuesta de la API y en los tipos/selectores del front.
- Aislar los tests en un store en memoria o temporal; nunca escribir `api/data/datos.json` real.
- Cubrir con tests: agrupación por producto, agrupación por mes, período sin ventas y aislamiento entre cooperativas.
- No cambiar rutas ni códigos de `docs/openapi.yaml` sin actualizarlo primero.
- No agregar dependencias nuevas (de gráficos, por ejemplo) sin explicarlo.

**Formato de salida:**

1. **Definición de la métrica:** qué se cuenta como venta y cómo se agrupa por producto y mes.
2. **Código por archivo:** método de agregación del repositorio, servicio, controlador, ruta y tests (bloques `typescript` con ruta relativa), más el componente/selector del front si aplica.
3. **Actualización de contrato:** qué se agregó a `docs/openapi.yaml`.
