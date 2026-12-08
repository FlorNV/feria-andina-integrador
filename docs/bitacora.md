# Bitácora de uso de IA · Feria Andina

Registro cronológico de cómo el equipo usó herramientas de IA durante el desarrollo de Feria Andina, qué propuso la IA, qué decisión tomó el equipo (**aceptado**, **ajustado** o **descartado**) y cómo se verificó cada resultado.

## Plantilla para nuevas entradas

```markdown
### YYYY-MM-DD · Título breve (Issue #<n> / PR #<n>)

- **Quién:** Nombre (@usuario)
- **Herramienta:** opencode / Antigravity / Copilot
- **Prompt / Skill:** nombre de la skill en `.agents/skills/` o resumen del prompt
- **Qué propuso la IA:** resumen concreto
- **Veredicto:** `aceptado` | `ajustado` | `descartado`
- **Por qué:** evidencia (archivo, línea, comportamiento) y criterio técnico
- **Cómo se verificó:** tests, lint, revisión manual o regla rota a propósito
```

---

## Entradas registradas

### 2026-12-07 · Base documental, skills e issues reales (PR #30)

- **Quién:** Florencia Valdez (@FlorNV) · revisión Leandro Cruz (@Leo-apu)
- **Herramienta:** opencode
- **Prompt / Skill:** Prompt 0.1 + `.agents/skills/configurar-ci/SKILL.md`
- **Qué propuso la IA:** unificar `AGENTS.md`, `README.md`, `docs/plan.md` y las 7 skills a persistencia JSON (`api/data/datos.json`), contrato `docs/openapi.yaml` y códigos `400/401/403/404/409`; eliminar `planificacion.md`; crear issues `#10`–`#29` con `gh`. Adicionalmente consultó si activar caché de npm en `.github/workflows/ci.yml` y si crear un esqueleto de `docs/openapi.yaml` en la misma rama.
- **Veredicto:** `ajustado` (y `descartado` el agregado de caché de npm en `.github/workflows/ci.yml`)
- **Por qué:** activar caché de npm en `actions/setup-node` antes de existir `api/package-lock.json` y `web/package-lock.json` habría roto el workflow de CI en GitHub Actions; además `docs/openapi.yaml` correspondía al entregable de Issue #10 para mantener PRs atómicos.
- **Cómo se verificó:** revisión manual de los 11 archivos del PR #30, `git grep` confirmando cero referencias residuales a `api-pedidos.md`/PostgreSQL/`date_trunc`, y corrida en verde del CI `lint-y-tests` (`Run 47971756050`).

### 2026-12-08 · Contrato OpenAPI 3.0 y base ejecutable de `api/` (Issue #10 · PR #31)

- **Quién:** Florencia Valdez (@FlorNV) · revisión Leandro Cruz (@Leo-apu)
- **Herramienta:** opencode
- **Prompt / Skill:** Prompt 0.2
- **Qué propuso la IA:** diseñar `docs/openapi.yaml` (RF1–RF5), `api/data/datos.json` con contraseñas hasheadas en `scrypt`, capa de repositorio tipada + memoria para tests, `GET /health` y tests con Vitest + Supertest. En su plan inicial propuso que `GET /cooperativas` y `GET /cooperativas/:id/productos` requirieran login y persistir sesiones en `datos.json`.
- **Veredicto:** `ajustado`
- **Por qué:** el MVP define catálogo público (sin login obligatorio para explorar productos) y escribir sesiones activas en `api/data/datos.json` ensuciaría el seed versionado en git durante pruebas manuales. También se pidió agregar middleware CORS para `http://localhost:5173`.
- **Cómo se verificó:** auditoría del contrato `docs/openapi.yaml`, chequeo de cero `any` y cero contraseñas en texto plano en `api/`, y CI verde corriendo `npm ci`, `npm run lint` y `npm test` sobre `api/` (`Run 47975474576`).

### 2026-12-08 · Matriz de casos borde y auditoría de criterios QA (Issue #12 · PR #32)

- **Quién:** Elio Rodríguez (@ElioNRodriguez) · revisión Florencia Valdez (@FlorNV) y Leandro Cruz (@Leo-apu)
- **Herramienta:** GitHub Copilot
- **Prompt / Skill:** Prompt 0.3
- **Qué propuso la IA:** matriz de casos felices y borde para RF1–RF5 en `docs/qa-matriz.md` junto con una tabla de 8 hallazgos/discrepancias (D1–D8) entre `docs/plan.md` y `docs/openapi.yaml` con evidencia por archivo y línea.
- **Veredicto:** `aceptado`
- **Por qué:** detectó ambigüedades reales antes de implementar código (por ejemplo, D3: fechas inválidas pertenecían a RF5 y no a `PedidoInput` de RF3; D7: `porProducto: []` y `porMes: []` requeridos en período vacío).
- **Cómo se verificó:** revisión manual de `docs/qa-matriz.md` contra `docs/openapi.yaml` y CI verde en PR #32.

### 2026-12-08 · Base de `web/` y plantillas de documentación (Issue #11)

- **Quién:** Leandro Cruz (@Leo-apu)
- **Herramienta:** Antigravity
- **Prompt / Skill:** Prompt 0.4 + `modern-web-guidance` + `impeccable`
- **Qué propuso la IA:** scaffolding mobile-first de `web/` (Vite + React 18 + TypeScript estricto + Redux Toolkit + React Router + CSS Modules), tipos 1 a 1 con `docs/openapi.yaml` en `web/src/tipos/api.ts`, cliente HTTP centralizado con `ErrorApi`, store tipado, tests reales de interacción/accesibilidad con Testing Library y plantillas `docs/bitacora.md`, `docs/impacto.md` y `CHANGELOG.md`.
- **Veredicto:** `aceptado`
- **Por qué:** respeta `AGENTS.md` (sin `any`, sin librerías pesadas, targets táctiles `>= 44px`, landmarks accesibles y scripts `lint`/`test`/`typecheck` compatibles con `ci.yml`).
- **Cómo se verificó:** `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en `web/` en verde, más verificación visual en emulación móvil.
