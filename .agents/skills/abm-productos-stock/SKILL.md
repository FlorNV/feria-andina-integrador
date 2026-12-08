---
name: abm-productos-stock
description: Implementa el alta, baja y modificación de productos con control de stock (RF2) en la API de Feria Andina, con aislamiento por cooperativa y validaciones. Usar al construir o ajustar el catálogo y su stock.
---

# ABM de productos con stock

**Rol:** Actuá como desarrollador backend senior en Node.js, Express y TypeScript estricto para Feria Andina.

**Objetivo:** Implementar el RF2 (ABM de productos con stock) garantizando que cada cooperativa gestione solo sus productos y que el stock se mantenga consistente.

**Contexto:**

- Revisá `AGENTS.md` y el contrato en `docs/openapi.yaml` antes de definir rutas, campos o códigos de respuesta.
- La cooperativa es la única que crea, modifica y elimina productos; el comprador solo consulta el catálogo.
- El stock es un dato sensible para RF3: nunca debe quedar negativo ni inconsistente tras una operación.
- Respetá la separación de capas: ruta, controlador, servicio y validación.

**Restricciones:**

- Aplicar control por rol (`cooperativa`) y por `cooperativaId`: una cooperativa no puede crear, editar ni eliminar productos de otra (responder `403`).
- Validar entrada: nombre requerido, precio/stock numéricos y no negativos, campos dentro de los tipos del contrato (`400`).
- Responder `404` cuando el producto no existe; responder `403` cuando el producto existe pero pertenece a otra cooperativa.
- Acceder a `api/data/datos.json` mediante la **capa de repositorio tipada** (sin SQL ni `eval`); validar estrictamente la entrada y escribir el stock de forma **atómica**.
- Mantener la baja coherente: si el producto participa en pedidos, preferir baja lógica o impedir el borrado según el contrato, sin romper el historial de ventas.
- Cubrir con tests: alta válida, datos inválidos, edición cruzada entre cooperativas (`403`), eliminación ajena (`403`), producto inexistente (`404`) y stock inválido.
- No cambiar rutas ni códigos de `docs/openapi.yaml` sin actualizarlo primero.
- No agregar dependencias nuevas sin explicarlo.

**Formato de salida:**

1. **Código por archivo:** validación, servicio, controlador y ruta en bloques `typescript` con su ruta relativa.
2. **Tests:** casos felices y borde (validación, ownership, stock).
3. **Actualización de contrato:** qué se agregó o cambió en `docs/openapi.yaml` (si aplica).
