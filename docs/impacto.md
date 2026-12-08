# Impacto del uso de IA · Feria Andina

Medición real del tiempo invertido, errores detectados y retrabajo en las 8 tareas principales del MVP de **Feria Andina**, basada en los PRs `#30`–`#45` y las revisiones de QA del equipo.

## Tabla de mediciones reales

| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
| --- | --- | --- | --- | --- | --- |
| 1. Fase 0 · Base documental, 7 skills y 20 issues (PR #30) | 120 min | 25 min | PR previo #1 armado antes del acuerdo (PostgreSQL / `api-pedidos.md` / sin issues); propuesta de caché npm sin lockfile frenada antes de aplicar | ~15 min (cierre PR #1 y re-alineación en `chore/base-planificacion`) | Sí |
| 2. Fase 0 · Contrato OpenAPI 3.0 + base `api/` y seed (#10 · PR #31) | 150 min | 20 min | Catálogo inicialmente propuesto como privado y sesiones en `datos.json` (corregido en modo Plan antes de escribir código) | ~5 min (ajustes de plan) | Sí |
| 3. Fase 0 · Matriz QA y auditoría de discrepancias (#12 · PR #32) | 90 min | 15 min | Ninguno en el entregable; detectó 8 ambigüedades reales (D1–D8) entre `plan.md` y `openapi.yaml` antes de programar | 0 min | Sí |
| 4. Fase 0 · Base `web/` + tipos + cliente HTTP + plantillas IA (#11 · PR #33) | 120 min | 15 min | Conflicto de tipos Vite 6 vs Vitest 2 en `vite.config.ts` y warnings de future flags de React Router | ~3 min (separar `vitest.config.ts` y agregar `vite-env.d.ts`) | Sí |
| 5. Sprint 1 Back · RF1 Login/Auth y RF2 ABM Productos (#13, #15 · PRs #34, #35) | 240 min | 35 min | En review QA (#18) Elio detectó `crearProducto` devolviendo `404` fuera de OpenAPI y faltantes de tests RF2-08/RF2-09 | ~5 min (commit fix `a2e906a`) | Sí |
| 6. Sprint 1 Front · RF1 Login, RF2 Catálogo y ABM (#14, #16, #17 · PRs #36–#38) | 270 min | 40 min | En prueba móvil `360px` el pill `"Mi cooperativa"` partía en 2 líneas; selector ambiguo en `App.test.tsx` al sumar CTA | ~4 min (ajuste `Layout.module.css` y regex en test) | Sí |
| 7. Sprint 2 Back · RF3 Pedidos `409`, RF4 Estados y RF5 Ventas (#20–#22 · PRs #39–#41) | 300 min | 35 min | Enum `PedidoEstadoInput` en `openapi.yaml` no incluía `recibido` pese al rechazo `409` en retrocesos (detectado en QA #26) | ~3 min (alineado en PR #45) | Sí |
| 8. Sprint 2 Front + Calidad (`debug-error` / `refactor-seguro`) (#23–#26 · PRs #42–#45) | 300 min | 45 min | Botón `"Sin stock"` duplicaba el texto del badge; `RepositorioJson` reescribía `datos.json` en lecturas; tests Front sin verificación explícita de estado `cargando` | ~10 min (renombrar botón a `"Agotado"` + PR #45 `debug-error`, `refactor-seguro` y tests `cargando`) | Sí |
| **Total acumulado** | **~26,5 h (1.590 min)** | **~3,8 h (230 min)** | **10 hallazgos reales detectados y resueltos antes del cierre** | **~45 min totales** | **Sí (~6,9× más rápido)** |

## Conclusión del equipo

- **Dónde la IA aportó más valor:**
  1. **Velocidad con estructura consistente:** pasar de un repositorio sin código a un MVP completo RF1–RF5 con **98 tests automáticos** (`66` API + `32` Front), TypeScript estricto sin `any` y CI bloqueante en verde en menos de 4 horas netas de desarrollo coordinado.
  2. **QA y revisión anticipada:** usar Copilot como revisor contra `docs/openapi.yaml` y `docs/qa-matriz.md` (`#12`, `#18`, `#26`) encontró descalces concretos (8 ambigüedades previas al código, `404` vs `403` en `POST /productos`, `PedidoEstadoInput` incompleto y tests de estado `cargando` faltantes) antes del cierre.
  3. **Disciplina de skills (`debug-error` y `refactor-seguro`):** obligar a reproducir un bug real con un test fallido antes de parchear evitó arreglos "a ojo" y dejó evidencia verificable.
- **Dónde la IA generó retrabajo o exigió criterio humano:**
  1. **Sin acuerdo humano previo, la IA amplifica incoherencias:** el mayor retrabajo (~15 min) ocurrió al inicio cuando PR #1 se generó con el stack viejo (PostgreSQL y `api-pedidos.md`) antes de alinear `AGENTS.md` y las 7 skills.
  2. **Detalles sutiles de runtime y UI móvil:** la IA no verificó por sí sola si el salt de `scrypt` en `datos.json` era `Buffer` o string (lo probamos con `node -e` antes de codear RF1), ni detectó visualmente el salto de línea del header en `360px` sin inspección real en navegador emulado.
- **Aprendizaje clave:** la IA multiplica la productividad cuando el equipo cierra primero las decisiones de arquitectura (`AGENTS.md` + `docs/openapi.yaml`), exige ver el plan antes de editar y valida cada PR con tests, CI real y revisión humana.
