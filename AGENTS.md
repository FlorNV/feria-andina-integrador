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
- **Back (`api/`):** Node.js, Express y persistencia en archivo JSON `api/data/datos.json`.
- **Persistencia:** `api/data/datos.json` es la fuente de datos del MVP. Se accede mediante una **capa de repositorio tipada en TypeScript estricto** (sin SQL, sin `eval`, sin interpolar datos del usuario). El archivo incluye un **seed inicial versionado** (2 cooperativas, 1 comprador y productos con stock) para garantizar una puesta en marcha limpia al clonar; **no** se agrega a `.gitignore`.
- **Aislamiento en tests:** los tests corren siempre sobre un **store en memoria o un archivo temporal**; nunca escriben `api/data/datos.json`.
- **CI:** GitHub Actions (lint + tests en cada PR).
- **Contrato:** la API se documenta en `docs/openapi.yaml` (OpenAPI 3) y debe mantenerse actualizado.

## Estructura

- `web/` frontend, `api/` backend, `docs/` documentación y contrato de API.
- `api/data/datos.json` es la persistencia (seed versionado); la capa de repositorio vive en `api/`.
- `docs/openapi.yaml` es el contrato oficial; `docs/plan.md` concentra equipo, roles, backlog, sprints y acuerdos de trabajo.
- No alterar la estructura general de carpetas sin confirmación.

## Comandos

- Instalar dependencias: `npm install` (en `web/` o `api/` según corresponda).
- Correr tests: `npm test` (o `npx vitest run` en `web/`).
- Revisar estilo y tipos: `npm run lint` / `npx tsc --noEmit`.
- El pipeline de CI corre lint y tests en cada PR y bloquea el merge si fallan.

## Convención única de códigos HTTP

Todas las respuestas de error usan el formato `{ "error": "string" }` y el código HTTP coherente con la causa:

- **`400` — validación de entrada:** campos faltantes, precio/stock negativo, cantidad `<= 0`, fechas inválidas, mezclar cooperativas en un pedido.
- **`401` — autenticación:** falta de autenticación o credenciales inválidas.
- **`403` — autorización:** rol incorrecto o intento de una cooperativa de ver, crear, editar o eliminar recursos de otra cooperativa (acceso cruzado).
- **`404` — recurso inexistente.**
- **`409` — conflicto de regla de negocio:** stock insuficiente al confirmar un pedido o transición de estado inválida fuera de `recibido → preparado → entregado`.

No introducir otros códigos para estos casos ni mezclar semánticas (por ejemplo, un acceso cruzado es `403`, no `404`).

## Convenciones

- Usar TypeScript estricto; no usar `any`.
- Usar nombres del dominio en español (`producto`, `pedido`, `cooperativa`, `carrito`, `stock`).
- Escribir código modular, legible y acompañado de tests cuando aplique.
- Separar capas en la API: ruta, controlador, servicio y validación; la persistencia se resuelve en la capa de repositorio.
- Errores de la API con formato `{ "error": "string" }` y los códigos de la convención única (`400`, `401`, `403`, `404`, `409`).
- Usar **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Ramas con formato `feature/<issue>-<nombre>`; todo PR requiere al menos una revisión y no se mergea con el pipeline en rojo.
- **1 issue = 1 responsable = 1 PR**; el PR referencia su issue con `Closes #<issue>`.

## Frontend (`web/`)

- Usar Redux Toolkit con **thunks** que manejen explícitamente **carga, éxito y error**.
- **No guardar datos derivados en el estado** global: calcularlos en selectores.
- Incluir **dependencias completas** en `useEffect` (sin suprimir el lint de hooks).
- Usar **hooks tipados** (`useAppDispatch`, `useAppSelector`); prohibido `any` y `key={index}`.
- Estilar con **CSS Modules**.
- Escribir **HTML accesible**: `label` asociado a su input, `alt` en imágenes y `role`/atributos ARIA cuando corresponda.
- Tests con **Testing Library** que validen **comportamiento** (interacciones, estados de carga/éxito/error), no solo que el componente renderice.

## Seguridad (RNF)

- Cada cooperativa ve y modifica **solo lo suyo**: aplicar control por rol y por `cooperativaId` en cada operación, tomando el `cooperativaId` de la sesión y nunca de un id provisto por el cliente para autorizar.
- Validar estrictamente la entrada en la capa de repositorio/servicio; nunca usar `eval` ni ejecutar datos del usuario como código.
- La persistencia se hace de forma **atómica** sobre `api/data/datos.json` (escritura segura) para no dejar el stock inconsistente.
- Los tests usan un store en memoria o temporal; **no** modifican `api/data/datos.json` real.
- No incluir secretos ni credenciales en el repo; no leer, crear ni modificar archivos `.env`.

## Calidad y testing (RNF)

- Tests de las **reglas de negocio** con casos borde (stock insuficiente, transiciones inválidas, acceso cruzado entre cooperativas).
- Tests de **integración** de los endpoints principales (Vitest + Supertest en `api/`), con store aislado.
- En `web/`, tests unitarios con Vitest + Testing Library.
- Cada regla de negocio debe tener un test que **falle si se rompe la regla a propósito**.

## Revisión e IA

- Primero **entender y analizar** el problema y el código involucrado antes de tocar archivos.
- Cada hallazgo o decisión debe registrarse con **evidencia** (archivo, línea, comportamiento) y un **veredicto explícito**: `aceptar`, `ajustar` o `descartar`.
- No cambiar contratos públicos (rutas, tipos, códigos HTTP) sin actualizar `docs/openapi.yaml` en el mismo PR.
- Validar cada regla de negocio con un test que falle si se rompe la regla a propósito.

## Mantenibilidad y automatización (RNF)

- `README` que una persona nueva pueda seguir desde una carpeta limpia (solo Node, sin motor externo).
- `docs/plan.md` al día con roles, backlog priorizado, sprints e issues reales.
- `docs/openapi.yaml` (OpenAPI) actualizado ante cada cambio de contrato.
- Bitácora que muestre cómo se usó la IA y qué impacto tuvo.
- Diseño **mobile-first**: muchas cooperativas operan desde el celular en la feria.

## Fuera de alcance (próximos pasos)

Pagos en línea, envíos con seguimiento, notificaciones y app nativa. Si sobra tiempo, documentarlos como próximos pasos en el `README`.

## No hacer

- No agregar ni modificar dependencias sin avisar primero.
- No leer, crear ni modificar archivos `.env` ni exponer secretos o credenciales.
- No alterar la estructura general de carpetas (`web/`, `api/`, `docs/`) sin confirmación.
- No implementar funcionalidad fuera del alcance del MVP sin registrarla como próximo paso.
- No cambiar contratos públicos (rutas, tipos, códigos HTTP) sin actualizar `docs/openapi.yaml`.
- No editar `api/data/datos.json` manualmente ni desde los tests (usar store temporal/in-memory).
- No usar `eval` ni ejecutar datos del usuario como código.
