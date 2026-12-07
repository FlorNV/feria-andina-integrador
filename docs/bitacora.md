# Bitácora · Uso de IA e impacto

Registro de cómo el equipo usó IA durante la preparación de Feria Andina, qué se produjo y cuál fue el impacto. El objetivo es dejar trazabilidad de las decisiones asistidas por IA y de la revisión humana posterior.

## Resumen

| Hito | Qué se hizo con IA | Herramienta | Impacto |
| ---- | ------------------ | ----------- | ------- |
| Alineación de instrucciones | Reescritura de `AGENTS.md` a partir de `brief.md` (RF1–RF5, RNF, alcance) | opencode | Instrucciones únicas y consistentes para todo el equipo y los agentes |
| Catálogo de skills | Adaptación de 3 skills y creación de 4 nuevos (control-acceso, abm-productos-stock, panel-ventas, configurar-ci) | opencode | Guías reutilizables por requerimiento, con foco en seguridad y testing |
| Plan de trabajo | Armado de `docs/plan.md` con equipo, backlog, sprints, acuerdos y riesgos | opencode | Backlog priorizado y roles con dueño desde el inicio |
| Preparación del repo | `README.md`, `.gitignore`, commit inicial y creación del remoto público | opencode | Repositorio listo y publicable en una carpeta limpia |
| Automatización | Workflow `ci.yml` y protección de `main` | opencode | `main` protegida; cambios solo por PR con revisión y CI |
| Documentación | Registro de decisiones (`docs/decisiones.md`), setup (`docs/setup-repositorio.md`) y esta bitácora | opencode | Decisiones trazables y reproducibles |

## Detalle por hito

### 1 · Alineación de instrucciones

- **Entrada:** `brief.md` y el `AGENTS.md` inicial.
- **Acción con IA:** se reescribió `AGENTS.md` incorporando requerimientos funcionales (RF1–RF5), no funcionales (seguridad, calidad, automatización, usabilidad, mantenibilidad), convenciones, comandos y alcance/próximos pasos.
- **Revisión humana:** se validó que cada sección reflejara el brief y que la ruta del contrato (`docs/api-pedidos.md`) fuera la acordada.
- **Impacto:** una sola fuente de verdad para humanos y agentes.

### 2 · Catálogo de skills

- **Acción con IA:** se adaptaron `nuevo-endpoint`, `debug-error` y `refactor-seguro`, y se crearon `control-acceso` (RF1), `abm-productos-stock` (RF2), `panel-ventas` (RF5) y `configurar-ci` (RNF de automatización).
- **Revisión humana:** se verificó coherencia de frontmatter, referencias a `docs/api-pedidos.md` y reglas de seguridad por cooperativa.
- **Impacto:** guías accionables por requerimiento, reutilizables en cada historia.

### 3 · Plan de trabajo

- **Acción con IA:** se generaron historias de usuario a partir de RF1–RF5 y se completó la plantilla en `docs/plan.md` con equipo, roles, backlog (estimaciones S/M/L), sprints, acuerdos y riesgos.
- **Revisión humana:** se cargaron nombres y herramientas reales del equipo; las fechas de sprint y reunión quedaron pendientes.
- **Impacto:** backlog priorizado y responsabilidades asignadas.

### 4 · Preparación del repositorio

- **Acción con IA:** se crearon `README.md` y `.gitignore`, se inicializó git en `main`, se hizo el commit inicial y se publicó el repo público `feria-andina-integrador`.
- **Revisión humana:** se aprobó la visibilidad, el nombre y el contenido antes de subir.
- **Impacto:** proyecto disponible en remoto con documentación de arranque.

### 5 · Automatización y protección

- **Acción con IA:** se creó `.github/workflows/ci.yml` (job `lint-y-tests`) y se aplicó la protección de `main` vía `gh api`.
- **Revisión humana:** se confirmó la ejecución exitosa del workflow y el detalle de las reglas de protección.
- **Impacto:** `main` no acepta pushes directos; todo paso por PR con revisión y CI verde.

### 6 · Documentación

- **Acción con IA:** se documentaron las decisiones en `docs/decisiones.md`, el setup en `docs/setup-repositorio.md` y esta bitácora.
- **Revisión humana:** se validaron comandos reproducibles y enlaces entre documentos.
- **Impacto:** decisiones trazables y reproducibles para nuevas personas del equipo.

### 7 · Ajuste de backlog (sin issues)

- **Acción con IA:** se propuso gestionar el backlog con issues/labels y Project en GitHub; se crearon issues y labels de prueba.
- **Revisión humana:** el equipo decidió no usar issues ni tablero en GitHub. Se eliminaron los issues #2–#9 y los labels custom creados, y se conservaron los labels por defecto.
- **Impacto:** el backlog y los acuerdos quedan centralizados en `docs/plan.md`; la convención de ramas pasa a `feature/<nombre>`.

## Criterios de uso responsable de IA

- La IA propone; el equipo decide prioridades y aprueba cambios.
- Toda salida se revisa contra `brief.md`, `AGENTS.md` y `docs/api-pedidos.md`.
- No se incluyen secretos ni credenciales en prompts ni en el repo.
- Los cambios generados se validan con lint, tests y revisión por otra persona antes del merge.
