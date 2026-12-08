# Matriz QA · Issue #12

## Alcance

Matriz de pruebas automáticas para RF1-RF5. Las respuestas de error deben usar `{ "error": "string" }` y los códigos acordados.

## Discrepancias y ambigüedades

| ID | Hallazgo | Evidencia | Veredicto | Acción requerida |
|---|---|---|---|---|
| D1 | La aceptación de #13 pide `404` para `inexistente`, pero no indica si corresponde a usuario inexistente o a otro recurso. `/auth/login` solo declara `400` y `401`, sin `404`. | [docs/plan.md](./plan.md:57), [docs/openapi.yaml](./openapi.yaml:44) | **Ajustar** | Definir un recurso. En el contrato actual, usuario/email inexistente debe probarse como `401` por credenciales inválidas; reservar `404` para recursos pedidos como cooperativa, producto o pedido. |
| D2 | La baja lógica y el borrado físico tienen ambas respuesta `204`, y el contrato no ofrece una operación propia que permita distinguir el estado persistido. | [docs/openapi.yaml](./openapi.yaml:142), [docs/openapi.yaml](./openapi.yaml:99) | **Ajustar** | Para las pruebas automáticas, verificar el efecto observable en el catálogo público y, mediante el store temporal, el campo `activo` o la ausencia física según el fixture. Si la API debe permitir distinguir ambas estrategias, documentar una respuesta/endpoint adicional. |
| D3 | #20 incluye `fechas inválidas` para `POST /pedidos`, pero `PedidoInput` no contiene fechas. | [docs/plan.md](./plan.md:64), [docs/openapi.yaml](./openapi.yaml:185) | **Descartar** | Retirar ese criterio de RF3; las fechas inválidas pertenecen a RF5 (`desde`/`hasta`). Si RF3 necesita una fecha, incorporar el campo al contrato antes de probarlo. |
| D4 | #20 no pide un caso explícito de producto inexistente, aunque el contrato declara `404` para crear el pedido. | [docs/plan.md](./plan.md:64), [docs/openapi.yaml](./openapi.yaml:185) | **Ajustar** | Agregar el caso de `productoId` inexistente, esperando `404` y sin modificar stock. |
| D5 | #21 pide timestamps, pero el contrato genera el timestamp en `historialEstados` y no permite que el cliente lo envíe. | [docs/plan.md](./plan.md:65), [docs/openapi.yaml](./openapi.yaml:228), [docs/openapi.yaml](./openapi.yaml:547) | **Aceptar** | La prueba debe verificar presencia y formato `date-time` del nuevo cambio, no enviar un campo `fecha` distinto. |
| D6 | El contrato indica aislamiento por sesión, pero no define un identificador de cooperativa en `/ventas` ni en `/pedidos/{id}/estado`; el aislamiento se prueba con tokens. | [docs/openapi.yaml](./openapi.yaml:228), [docs/openapi.yaml](./openapi.yaml:258) | **Aceptar** | Usar un token de cooperativa A y recurso de cooperativa B para obtener `403`; no enviar un `cooperativaId` del cliente para autorizar. |
| D7 | #22 pide período vacío OK, pero no fija explícitamente si las listas deben ser `[]` o ausentes. | [docs/plan.md](./plan.md:66), [docs/openapi.yaml](./openapi.yaml:579) | **Ajustar** | Probar `200` con `porProducto: []` y `porMes: []`, porque ambos campos son requeridos por el contrato. |
| D8 | No existe un identificador de cooperativa de comprador en `Usuario` obligatorio para compradores. | [docs/openapi.yaml](./openapi.yaml:375), [docs/openapi.yaml](./openapi.yaml:390) | **Aceptar** | El login de comprador debe incluir rol `comprador` y puede omitir `cooperativaId`; el login de cooperativa debe incluir su `cooperativaId`. |

## RF1 · Roles y login

| ID | Tipo | Precondición / datos | Acción / endpoint | Resultado esperado |
|---|---|---|---|---|
| RF1-01 | Feliz | Credenciales válidas de cooperativa | `POST /auth/login` | `200`; token; usuario con rol `cooperativa` y `cooperativaId` |
| RF1-02 | Feliz | Credenciales válidas de comprador | `POST /auth/login` | `200`; token; usuario con rol `comprador`; sin requisito de `cooperativaId` |
| RF1-03 | Borde | Email o password inválidos | `POST /auth/login` | `401`; `{ "error": "string" }` |
| RF1-04 | Borde | Sin header `Authorization` en `/auth/me` | `GET /auth/me` | `401` |
| RF1-05 | Borde | Token de comprador al crear/modificar recurso de cooperativa | Ruta protegida de productos | `403` |
| RF1-06 | Borde | Token de otra cooperativa sobre recurso ajeno | Operación protegida de cooperativa | `403` |
| RF1-07 | Borde | Email inexistente | `POST /auth/login` | Según D1: `401` hasta aclarar el contrato |
| RF1-08 | UI | Login accesible | Render + interacción front | Labels asociados, semántica/role accesible, error `401` visible |
| RF1-09 | UI | Thunk de login | Inicio, éxito y error | Estados carga/éxito/error explícitos sin datos derivados globales |

## RF2 · ABM y catálogo de productos

| ID | Tipo | Precondición / datos | Acción / endpoint | Resultado esperado |
|---|---|---|---|---|
| RF2-01 | Feliz | Cooperativa existe y tiene activos/inactivos | `GET /cooperativas/{cooperativaId}/productos` | `200`; solo productos `activo=true` |
| RF2-02 | Borde | `cooperativaId` inexistente | `GET /cooperativas/{cooperativaId}/productos` | `404` |
| RF2-03 | Feliz | Cooperativa autenticada, datos válidos | `POST /productos` | `201`; producto propio; `activo=true`; timestamps |
| RF2-04 | Feliz | Producto propio existente y datos válidos | `PUT /productos/{id}` | `200`; cambios persistidos |
| RF2-05 | Feliz | Producto propio sin pedidos | `DELETE /productos/{id}` | `204`; borrado físico esperado |
| RF2-06 | Feliz | Producto propio con pedidos | `DELETE /productos/{id}` | `204`; baja lógica `activo=false` esperada |
| RF2-07 | Borde | Precio `-0.01` o stock `-1` | `POST /productos` | `400` |
| RF2-08 | Borde | Edición con precio `-1` o stock `-1` | `PUT /productos/{id}` | `400`; sin modificación |
| RF2-09 | Borde | Nombre vacío o campos requeridos faltantes | Crear o editar | `400` |
| RF2-10 | Borde | Cooperativa A intenta crear/editar/borrar producto de B | Producto protegido | `403` |
| RF2-11 | Borde | Token comprador intenta ABM | Ruta protegida de productos | `403` |
| RF2-12 | Borde | ID de producto inexistente en edición/baja | `PUT` o `DELETE /productos/{id}` | `404` |
| RF2-13 | UI | Catálogo | Render con stock y estados | Carga/vacío/error visibles, mobile-first y accesible |
| RF2-14 | UI | Alta, edición o borrado | Interacción front | Validación local, confirmación de borrado y feedback `400/403/404` |

## RF3 · Pedidos y límite de stock

| ID | Tipo | Precondición / datos | Acción / endpoint | Resultado esperado |
|---|---|---|---|---|
| RF3-01 | Feliz | Stock suficiente y una cooperativa | `POST /pedidos` como comprador | `201`; pedido confirmado; stock reducido exactamente por cantidad |
| RF3-02 | Borde | Cantidad igual al stock disponible | `POST /pedidos` | `201`; stock final `0` |
| RF3-03 | Borde | Cantidad mayor al stock disponible | `POST /pedidos` | `409`; stock sin modificar |
| RF3-04 | Borde | Cantidad `0` | `POST /pedidos` | `400`; sin stock modificado |
| RF3-05 | Borde | Cantidad negativa | `POST /pedidos` | `400`; sin stock modificado |
| RF3-06 | Borde | Productos pertenecientes a dos cooperativas | `POST /pedidos` con `cooperativaId` y items | `400`; sin stock modificado |
| RF3-07 | Borde | Items vacío | `POST /pedidos` | `400` |
| RF3-08 | Borde | `productoId` inexistente | `POST /pedidos` | `404`; sin stock modificado |
| RF3-09 | Borde | Usuario cooperativa intenta crear pedido | `POST /pedidos` | `403` |
| RF3-10 | UI | Stock insuficiente | Confirmar carrito | `409` visible y stock/carro coherentes |

## RF4 · Estados del pedido

| ID | Tipo | Precondición / datos | Acción / endpoint | Resultado esperado |
|---|---|---|---|---|
| RF4-01 | Feliz | Pedido de cooperativa propia en `recibido` | `PATCH /pedidos/{id}/estado` con `preparado` | `200`; estado `preparado`; nuevo cambio con fecha/hora |
| RF4-02 | Feliz | Pedido propio en `preparado` | `PATCH ...` con `entregado` | `200`; estado `entregado`; nuevo timestamp; una venta elegible |
| RF4-03 | Borde | Pedido en `recibido` | Cambiar directamente a `entregado` | `409`; estado y timestamp sin modificar |
| RF4-04 | Borde | Pedido en `preparado` | Cambiar a `recibido` | `409`; estado sin modificar |
| RF4-05 | Borde | Estado inexistente o fuera del enum | `PATCH /pedidos/{id}/estado` | `400` |
| RF4-06 | Borde | Pedido de cooperativa B usando token A | `PATCH /pedidos/{id}/estado` | `403` |
| RF4-07 | Borde | Cooperativa A tiene pedidos propios y existen pedidos de B | `GET /pedidos` con token A | `200`; solo pedidos de A |
| RF4-08 | Borde | ID de pedido inexistente | `PATCH /pedidos/{id}/estado` | `404` |
| RF4-09 | UI | Estados válidos e inválidos | Interacción front | Acciones fuera de orden ocultas/deshabilitadas y `409` visible |

## RF5 · Panel de ventas

| ID | Tipo | Precondición / datos | Acción / endpoint | Resultado esperado |
|---|---|---|---|---|
| RF5-01 | Feliz | Pedidos entregados y no entregados de la cooperativa | `GET /ventas` sin rango | Solo pedidos entregados; agrupación correcta por producto |
| RF5-02 | Feliz | Entregas en dos meses | `GET /ventas` sin rango | Totales y cantidades correctos por `YYYY-MM` |
| RF5-03 | Feliz | Mismos entregados dentro de rango inclusivo | `GET /ventas?desde=YYYY-MM-DD&hasta=YYYY-MM-DD` | Se incluye cada entrega cuya fecha de cambio sea desde/hasta inclusive |
| RF5-04 | Borde | Rango sin pedidos elegibles | `GET /ventas` con rango válido | `200`; `porProducto=[]`; `porMes=[]` |
| RF5-05 | Borde | `desde` con formato inválido | `GET /ventas?desde=...` | `400` |
| RF5-06 | Borde | `hasta` anterior a `desde` | `GET /ventas?desde=...&hasta=...` | `400` |
| RF5-07 | Borde | Token comprador | `GET /ventas` | `403` |
| RF5-08 | Borde | Cooperativa A consulta datos; existen ventas de B | `GET /ventas` con token A | `200` con datos de A únicamente; nunca datos de B |
| RF5-09 | UI | Carga, vacío y error | Panel front | Estados carga/vacío/error visibles y mobile-first |

## Plan de QA por sprint

| Momento | Responsable | Cobertura | Criterio de salida |
|---|---|---|---|
| Sprint 1 | QA (#12 / #18) | RF1/RF2: integración Supertest y UI | `400/401/403/404` ejecutados; login, ownership y catálogo sin fallas |
| Sprint 2 | QA (#26) | RF3/RF4/RF5: stock, estados, ventas e aislamiento | `400/403/404/409` ejecutados; invariantes de stock verificadas |
| Cierre | QA (#29) | Recorrido publicar→pedir→estado→ventas | Demo reproducible; sin errores críticos; reportes con veredicto |

## Datos y aislamiento de pruebas

- Ejecutar API y tests sobre store en memoria o archivo temporal.
- No modificar `api/data/datos.json`.
- Crear al menos dos cooperativas, un comprador, productos propios/ajenos y pedidos en los tres estados.
- Probar stock inicial conocido y restaurar estado entre casos.
- Usar fixtures independientes por caso; no asumir orden de ejecución.

## Evidencia mínima de cada caso

- Código HTTP exacto.
- Forma `{ "error": "string" }` en errores.
- Respuesta y campos requeridos por el contrato.
- Estado posterior del stock, producto o pedido cuando corresponda.
- Timestamps `date-time` y fecha de entrega usada para agrupación.
