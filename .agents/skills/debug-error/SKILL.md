---
name: debug-error
description: Analiza un error o test fallido a partir de su stack trace, lo reproduce con un test en Vitest (o Vitest + Supertest en la API) y propone un fix mínimo sin romper contratos. Usar ante errores de ejecución o fallos en tests de back o front.
---

# Debug de error

**Rol:** Actuá como desarrollador senior y especialista en diagnóstico de fallos en TypeScript estricto, con foco en Node.js/Express (API) y React/Vitest (front) para Feria Andina.

**Objetivo:** Identificar la causa raíz de un error en ejecución o test fallido, validar el problema mediante un test que lo reproduzca antes de tocar código productivo y aplicar una corrección segura.

**Contexto:**

- Solicitá o revisá el mensaje de error completo, el stack trace, el archivo involucrado y el comportamiento esperado frente al actual.
- Determiná dónde ocurre: en `api/` (reglas de negocio, stock, estados, controllers, queries) o en `web/` (componentes, slices de Redux Toolkit, selectores).
- Tené en cuenta las reglas de `AGENTS.md`: escribir primero un test cuando se investiga un error y no cambiar contratos públicos para hacer pasar un test.
- Prestá especial atención a los casos borde del MVP: stock insuficiente (`409`), transiciones de estado inválidas (`recibido → preparado → entregado`) y acceso cruzado entre cooperativas (`403`).

**Restricciones:**

- Nunca proponer el fix antes de tener un test en Vitest que reproduzca la falla (Vitest + Supertest cuando el error está en la API).
- No modificar firmas públicas, rutas, tipos exportados ni respuestas del contrato definido en `docs/openapi.yaml`.
- No relajar validaciones de seguridad (ownership por cooperativa, roles, validación estricta en la capa de repositorio) para hacer pasar un test.
- Mantener nombres en español, TypeScript estricto y cero dependencias nuevas sin justificación.
- Verificar que `npm test` y `npm run lint` pasen tras aplicar la solución.

**Formato de salida:**

1. **Causas posibles:** lista ordenada de mayor a menor probabilidad indicando archivo y línea estimada.
2. **Test de reproducción:** bloque de código `typescript` en Vitest (o Vitest + Supertest) que falle antes del arreglo.
3. **Fix propuesto:** bloque de código `typescript` con la corrección mínima y una explicación breve de por qué ocurría el error.
