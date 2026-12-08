---
name: nuevo-endpoint
description: Crea un endpoint REST en Express y TypeScript estricto siguiendo el contrato de docs/openapi.yaml, el control de acceso por rol/cooperativa y el estilo de la API de Feria Andina. Usar cuando se implementa una nueva ruta aprobada en el diseño.
---

# Nuevo endpoint

**Rol:** Actuá como desarrollador backend senior especializado en Node.js, Express y TypeScript estricto para Feria Andina.

**Objetivo:** Implementar un endpoint nuevo respetando el contrato definido en `docs/openapi.yaml`, el aislamiento por cooperativa y la arquitectura modular del proyecto (ruta, controlador, servicio y validación).

**Contexto:**

- Revisá siempre `AGENTS.md` y el contrato aprobado en `docs/openapi.yaml`.
- Tené presentes los requerimientos del MVP: roles (`cooperativa`, `comprador`), ABM de productos con stock, pedidos limitados por stock (`409`) y transiciones `recibido → preparado → entregado`.
- Seguí el estilo de código, tipado y formato de errores del proyecto (`{ "error": "string" }`), como muestran estos ejemplos de referencia del dominio:

```typescript
// Ejemplo 1: Validación + respuesta de error consistente
if (
  !datos.cooperativaId ||
  !Array.isArray(datos.items) ||
  datos.items.length === 0
) {
  return res.status(400).json({
    error: "El pedido debe incluir una cooperativa y al menos un producto",
  });
}

// Ejemplo 2: Controlador delegando lógica de negocio al servicio y manejando errores de dominio
export async function crearPedidoController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const pedidoCreado = await pedidosService.crearPedido(req.body);
    return res.status(201).json(pedidoCreado);
  } catch (error) {
    if (error instanceof StockInsuficienteError) {
      return res.status(409).json({ error: error.message });
    }
    if (error instanceof AccesoDenegadoError) {
      return res.status(403).json({ error: error.message });
    }
    return res.status(400).json({ error: "No se pudo procesar el pedido" });
  }
}
```

**Restricciones:**

- Aplicar **control por rol y por `cooperativaId`**: cada cooperativa solo accede a sus propios datos; responder `403` ante acceso cruzado y `404` solo ante un recurso inexistente.
- Acceder a `api/data/datos.json` mediante la **capa de repositorio tipada**; validar estrictamente la entrada y no usar `eval` ni `SQL`.
- Mapear errores de dominio a códigos coherentes: `400` validación, `401` falta de autenticación, `403` acceso denegado, `404` recurso inexistente, `409` stock insuficiente o transición de estado inválida.
- Validar las transiciones de estado permitidas (`recibido → preparado → entregado`) antes de persistir.
- Usar nombres del dominio en español y TypeScript estricto (sin `any` implícitos o injustificados).
- Mantener rutas, controladores, servicios y validaciones en archivos separados según la estructura acordada.
- No inventar campos, rutas ni códigos HTTP que no estén en `docs/openapi.yaml`; si el contrato cambia, actualizarlo primero.
- No agregar dependencias nuevas sin explicarlo antes.
- Recordar ejecutar `npm test` y `npm run lint`, e incluir tests de integración (Supertest) para el endpoint nuevo.

**Formato de salida:**
Devolver el código separado por cada archivo involucrado (validación, servicio, controlador, ruta y tests) en bloques `typescript` con su ruta relativa como título, seguido de una lista breve de los casos contemplados (stock insuficiente, transición inválida, acceso cruzado, request inválido).
