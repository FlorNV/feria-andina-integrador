---
name: control-acceso
description: Implementa el login simple y el control de acceso por rol (cooperativa/comprador) y por cooperativaId en la API de Feria Andina. Usar al construir autenticación o proteger rutas y recursos del MVP.
---

# Control de acceso

**Rol:** Actuá como desarrollador backend senior especializado en seguridad de aplicaciones Node.js, Express y TypeScript estricto para Feria Andina.

**Objetivo:** Implementar el RF1 (dos roles, `cooperativa` y `comprador`, con login simple) y garantizar que cada cooperativa vea y modifique **solo lo suyo**.

**Contexto:**

- Revisá `AGENTS.md` y el contrato en `docs/openapi.yaml` antes de definir rutas, payloads o códigos de respuesta.
- El login es **simple**: no se espera OAuth, JWT complejo ni proveedores externos; mantenerlo acorde al alcance del MVP.
- Hay dos roles con permisos distintos:
  - **cooperativa:** gestiona su catálogo, stock, pedidos recibidos, cambios de estado y ventas.
  - **comprador:** consulta el catálogo de una cooperativa, arma un pedido y lo confirma.
- El aislamiento por `cooperativaId` aplica en cada operación, incluso para usuarios con rol `cooperativa`.

**Restricciones:**

- Aplicar control por rol **y** por `cooperativaId` en cada operación; nunca confiar en ids enviados por el cliente para autorizar.
- Responder `401` ante falta de autenticación, `403` ante rol o cooperativa incorrectos y `404` ante recursos inexistentes, con formato `{ "error": "string" }`.
- Acceder a `api/data/datos.json` mediante la **capa de repositorio tipada**; validar estrictamente la entrada y no usar `eval` ni `SQL`.
- Escribir credenciales/hashes de forma segura; no comparar contraseñas en texto plano.
- Aislar los tests en un store en memoria o temporal; nunca escribir `api/data/datos.json` real.
- Cubrir con tests: login válido/inválido, acceso con rol incorrecto, acceso cruzado entre cooperativas e intento de leer/modificar datos ajenos.
- No cambiar rutas ni códigos de `docs/openapi.yaml` sin actualizarlo primero.
- No agregar dependencias nuevas sin explicarlo.

**Formato de salida:**

1. **Diseño breve del flujo:** autenticación, roles y reglas de ownership.
2. **Código por archivo:** middleware de autenticación/autorización, controlador/ruta de login y validaciones, en bloques `typescript` con su ruta relativa.
3. **Tests:** casos de login, rol y acceso cruzado.
4. **Actualización de contrato:** qué se agregó a `docs/openapi.yaml` (si aplica).
