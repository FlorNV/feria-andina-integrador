# Plan de trabajo · Feria Andina

## Equipo y roles

| Persona          | Rol(es)            | Herramienta de IA principal |
| ---------------- | ------------------ | --------------------------- |
| Florencia Valdez | Tech Lead / DevOps | opencode                    |
| Leandro Cruz     | Front / Bitácora   | Antigravity                 |
| Matias Miranda   | Back               | Antigravity                 |
| Elio Rodriguez   | QA                 | copilot                     |

## Backlog priorizado

> El backlog se gestiona en este archivo (sin issues en GitHub).

| #   | Historia                                                                                                    | Estimación | Responsable | Sprint |
| --- | ----------------------------------------------------------------------------------------------------------- | ---------- | ----------- | ------ |
| 1   | Como cooperativa, quiero iniciar sesión, para gestionar solo mi catálogo y pedidos                          | M          | Back        | 1      |
| 2   | Como comprador, quiero iniciar sesión, para armar pedidos de una cooperativa                                | M          | Back        | 1      |
| 3   | Como cooperativa, quiero dar de alta, modificar y eliminar productos con stock, para mantener mi catálogo actualizado | M     | Back/Front  | 1      |
| 4   | Como comprador, quiero ver el catálogo de una cooperativa, para elegir qué productos pedir                  | S          | Front       | 1      |
| 5   | Como comprador, quiero armar y confirmar un pedido, para reservar productos                                  | L          | Back/Front  | 2      |
| 6   | Como cooperativa, quiero cambiar el estado recibido → preparado → entregado, para informar la etapa         | M          | Back        | 2      |
| 7   | Como cooperativa, quiero ver las ventas por producto y por mes, para saber qué se vende más                 | L          | Back/Front  | 2      |
| 8   | Como equipo, quiero un pipeline de CI en GitHub Actions, para no mergear cambios rotos                      | S          | DevOps      | 2      |

## Sprints

- Sprint 1 (fechas por definir): RF1 + RF2.
- Sprint 2 (fechas por definir): RF3 + RF4 + RF5 + CI/README.

## Acuerdos del equipo

- Ramas: `feature/<nombre>`
- Todo PR tiene al menos una revisión de otra persona
- Nadie mergea con el pipeline en rojo
- Reunión de seguimiento: por definir

## Riesgos y cómo los manejamos

| Riesgo                             | Qué hacemos si pasa                                            |
| ---------------------------------- | -------------------------------------------------------------- |
| Stock inconsistente por concurrencia | Validación/transacción en el servicio y constraint en la DB  |
| CI no bloquea el merge             | Resuelto: protección de `main` con check `lint-y-tests` y 1 aprobación (ver `docs/setup-repositorio.md`) |
| Contrato desactualizado            | Actualizar `docs/api-pedidos.md` en el mismo PR                |
| Alcance fuera del MVP              | Registrarlo en "próximos pasos" del `README`                   |
| Login simple mal asegurado         | Contraseñas hasheadas y sin secretos en el repo                |

## Documentación relacionada

- `docs/decisiones.md` · registro de decisiones (ADR).
- `docs/setup-repositorio.md` · repo, CI y protección de `main`.
- `docs/bitacora.md` · uso de IA e impacto.
- `docs/api-pedidos.md` · contrato de API (pendiente).
