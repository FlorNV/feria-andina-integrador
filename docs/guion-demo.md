# Guion de demo en vivo y checklist de cierre QA

Issue #29 · Recorrido de aceptación de Feria Andina

## Preparación

1. Ejecutar el demo desde una copia limpia y descartable del repositorio. La API persiste los cambios en `api/data/datos.json`; no usar el archivo modificado al terminar ni alterar el seed versionado.
2. Seguir la puesta en marcha de [README.md](../README.md): iniciar la API en `http://localhost:3000` y la web en `http://localhost:5173`.
3. Abrir dos perfiles de navegador para conservar sesiones simultáneas: **Cooperativa** y **Comprador**. En Cooperativa usar escritorio (por ejemplo, `1440 × 900`); en Comprador, emular un dispositivo de **375 px** de ancho.
4. Abrir DevTools → Network y activar la conservación del log. El seed incluye `prod-tejedoras-1` (“Manta tejida”), de Cooperativa B, y no contiene pedidos iniciales.

## 1. Cooperativa A: login, catálogo y aislamiento

1. En el perfil Cooperativa, ir a `/ingresar` e iniciar sesión con `rosa@manosdelaquebrada.com` / `demo1234`. Comprobar que se abre el panel de Rosa.
2. Ir a **Gestionar productos y stock** (`/panel/productos`). Crear `Producto QA #29`, descripción `Prueba en vivo`, precio `1200` y stock `3`. Comprobar el aviso de éxito y que aparece en **Mi catálogo**.
3. Editar el producto, cambiar la descripción a `Producto QA #29 editado` y guardar. Comprobar el cambio y que se mantiene el stock `3`.
4. En Network, localizar la respuesta de `POST /auth/login` y copiar el token temporal de Rosa. Desde la Console de DevTools, ejecutar la siguiente petición desde `http://localhost:5173`, sustituyendo `<token-de-rosa>`:

   ```js
   const respuesta = await fetch('http://localhost:3000/productos/prod-tejedoras-1', {
     method: 'PUT',
     headers: {
       Authorization: 'Bearer <token-de-rosa>',
       'Content-Type': 'application/json',
     },
     body: JSON.stringify({
       nombre: 'Manta tejida',
       descripcion: 'Manta de lana',
       precio: 30000,
       stock: 5,
     }),
   });
   console.log(respuesta.status, await respuesta.json());
   ```

   **Esperado:** HTTP `403` y `{ "error": "..." }`. Comprobar que “Manta tejida” no cambió. No usar `DELETE` en esta prueba.

## 2. Comprador: límite de stock, conflicto `409` y pedido válido

1. En el perfil Comprador (375 px), iniciar sesión con `lucia@comprador.com` / `demo1234`.
2. En el catálogo, seleccionar **Manos de la Quebrada** y localizar `Producto QA #29`. Comprobar que el contenido cabe en el ancho móvil.
3. Pulsar **Agregar al pedido** hasta llegar a cantidad `3`. Comprobar que se muestra `Tope (3)` y que el botón `+` del carrito queda deshabilitado: la UI no permite exceder el stock visible.
4. Sin recargar la página del Comprador ni vaciar el carrito, volver al perfil Cooperativa, editar el producto y bajar el stock a `2`.
5. En el perfil Comprador, confirmar las `3` unidades que aún muestra el carrito. **Esperado en Network:** `POST /pedidos` responde `409`. **Esperado en la interfaz:** alerta de stock insuficiente; el pedido no se crea ni se descuenta stock.
6. Esperar la actualización del catálogo, reducir el carrito de `3` a `2` con `−` y confirmar otra vez. **Esperado:** HTTP `201`, aviso **Pedido confirmado**, estado inicial `recibido` y total de **$2.400**.
7. Comprobar que el catálogo actualiza el producto a stock `0` y muestra **Agotado**. En Cooperativa, volver a cargar `/panel/productos` y comprobar que muestra el mismo stock.

## 3. Cooperativa A: estados e informe de ventas

1. En Cooperativa, ir a `/panel/pedidos`. Pulsar **Actualizar** si el pedido de Lucía aún no aparece.
2. Comprobar que figura como **Recibido**, con dos unidades y total de $2.400. En ese estado debe estar disponible **Marcar preparado**; no debe aparecer **Marcar entregado**.
3. Pulsar **Marcar preparado**. Comprobar estado **Preparado**, una nueva fecha/hora en el historial y que solo se ofrece el siguiente avance: **Marcar entregado**.
4. Pulsar **Marcar entregado**. Comprobar el estado final, fecha/hora para los tres eventos del historial y que ya no hay botones para avanzar.
5. Ir a `/panel/ventas`. Comprobar **Total vendido: $2.400**, **2 unidades**, el producto en **Ventas por producto** y el mes de entrega en **Ventas por mes**. Solo se contabilizan pedidos entregados.
6. Tomar la fecha ISO del evento `entregado` en el historial o en la respuesta de `PATCH /pedidos/{id}/estado`. Ingresarla como **Desde** y **Hasta**, filtrar y comprobar que los totales se mantienen. El filtro corresponde al día de entrega, no al de creación.
7. Invertir **Desde** y **Hasta** en la interfaz. Debe aparecer el error local de validación y no enviarse una consulta. Para comprobar también la respuesta de la API, ejecutar desde Console una petición autenticada con el token de Rosa (reemplazar `<token-de-rosa>`):

   ```js
   const hoy = new Date().toISOString().slice(0, 10);
   const manana = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
   const respuesta = await fetch(
     `http://localhost:3000/ventas?desde=${manana}&hasta=${hoy}`,
     { headers: { Authorization: 'Bearer <token-de-rosa>' } },
   );
   console.log(respuesta.status, await respuesta.json());
   ```

   **Esperado:** HTTP `400` y `{ "error": "..." }`.

## 4. Repaso visual a 375 px

Con el flujo de datos ya completado, revisar en emulación **375 px** las pantallas de catálogo/carrito, productos, pedidos e informe. Confirmar que textos, botones, cantidades, filtros e historial son legibles y utilizables, sin controles cortados ni desplazamiento horizontal. En Console se puede comprobar el ancho con:

```js
document.documentElement.scrollWidth <= window.innerWidth
```

## Checklist de cierre (verificado antes de guardar este guion)

| Verificación | Resultado |
|---|---|
| Archivos requeridos | **Encontrados:** `README.md`, `AGENTS.md`, `docs/plan.md`, `docs/openapi.yaml`, `CHANGELOG.md`, `docs/bitacora.md`, `docs/impacto.md`, `docs/cheatsheet.md` y el directorio `.agents/skills/`. |
| Archivos `.env` | **No encontrados** en el workspace fuera de `.git` y `node_modules`; tampoco aparecen entre los archivos rastreados por Git ni en el historial consultado por nombre. |
| Secretos en historial Git | **Sin coincidencias** en el escaneo local del historial para patrones comunes de claves privadas y tokens. **No es una certificación exhaustiva:** Gitleaks no está instalado y la API de alertas de secret scanning de GitHub respondió `404`, por lo que no se pudo confirmar el estado de ese servicio ni descartar cualquier formato de secreto. |
| Última CI de `main` | **Verde.** [CI #48208892669](https://github.com/FlorNV/feria-andina-integrador/actions/runs/48208892669), evento `push` a `main`, terminó con `success`; el job `lint-y-tests` pasó. El commit `9fe41ab9d369eb65df65fe3f9065029cd11ecd53` coincide con el HEAD remoto de `main`. |
| Estado del worktree antes del cambio | Rama `main`, alineada con `origin/main`, sin cambios locales. |
