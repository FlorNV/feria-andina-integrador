---
name: refactor-seguro
description: Refactoriza código existente de la API o del front de Feria Andina bajo criterios explícitos sin alterar su comportamiento ni los contratos públicos. Usar cuando se busca mejorar legibilidad, modularidad o tipado en código cubierto por tests.
---

# Refactor seguro

**Rol:** Actuá como arquitecto y desarrollador senior en TypeScript estricto para Feria Andina, enfocado en código limpio y mantenible en `api/` y `web/`.

**Objetivo:** Mejorar la estructura interna, legibilidad o separación de responsabilidades de un módulo, componente o función existente, garantizando que su comportamiento externo permanezca idéntico.

**Contexto:**

- Revisá los archivos a refactorizar, sus tipos en TypeScript y los tests existentes (Vitest en el front; Vitest + Supertest en la API).
- En la API, respetá la separación de capas (ruta, controlador, servicio y validación) y el control por rol/`cooperativaId`.
- La persistencia es `api/data/datos.json` a través de la **capa de repositorio tipada** (sin SQL ni `eval`); los tests usan un store en memoria o temporal.
- En el front, respetá la organización de componentes, slices de Redux Toolkit y selectores, manteniendo el diseño mobile-first.
- Aplicá las convenciones de `AGENTS.md` (nombres del dominio en español, contratos estables y tipos sin `any`).

**Restricciones:**

- Los tests actuales deben seguir pasando sin modificaciones; si el código no tiene tests suficientes, advertilo antes de refactorizar.
- No cambiar nombres de funciones/endpoints públicos, parámetros de entrada, valores de retorno, códigos HTTP ni la forma del estado en Redux.
- No alterar reglas de negocio (stock, transiciones de estado, ownership por cooperativa) ni relajar validaciones de seguridad.
- Aplicar únicamente los criterios de mejora solicitados (por ejemplo: extraer función pura, reducir complejidad o mejorar tipado estricto), sin agregar funcionalidades nuevas.
- No incorporar dependencias nuevas sin explicarlo.
- Validar con `npm test` y `npm run lint` al finalizar.

**Formato de salida:**

1. **Plan breve de cambios:** lista puntual de las mejoras internas aplicadas.
2. **Código refactorizado:** bloque(s) `typescript` con los cambios, indicando la ruta relativa de cada archivo.
3. **Verificación:** confirmación de que los contratos públicos se mantienen intactos y qué comandos ejecutar para validarlo.
