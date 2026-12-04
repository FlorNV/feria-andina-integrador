# Planificá

Del brief al backlog con IA: historias de usuario, tablero en GitHub Projects, roles del equipo y la plantilla del plan de trabajo.

Antes de escribir código, el equipo acuerda **qué** va a construir, **en qué orden** y **quién** hace cada cosa. La IA ayuda a pasar del brief al backlog; las prioridades las decide el equipo.

## De la idea al plan

1. 📋 Requerimientos
2. 📝 Historias de usuario
3. 📦 Backlog priorizado
4. 🗂️ Tablero
5. 👥 Roles y plan

---

## 1 · De requerimientos a historias de usuario

### PROMPT · HISTORIAS DE USUARIO

```text
Sos product owner de Feria Andina (te paso el brief y el AGENTS.md).
Convertí los requerimientos RF1 a RF5 en historias de usuario con el formato:
«Como [rol], quiero [acción], para [beneficio]».
Para cada una: 2 o 3 criterios de aceptación verificables y una estimación
(S, M o L). No agregues funcionalidades que no estén en el brief.
```

Revisá lo que devuelve: **¿cada criterio de aceptación se puede probar con un test?** Si dice «que sea rápido» o «que sea fácil», reescribilo.

### EJEMPLO · HISTORIA CON CRITERIOS

```text
Como cooperativa, quiero cambiar el estado de un pedido,
para que el comprador sepa en qué etapa está.

Criterios de aceptación:
- Solo puede pasar de recibido → preparado → entregado, en ese orden.
- Si el pedido es de otra cooperativa, responde 404.
- El cambio queda registrado con fecha y hora.
```

---

## 2 · El tablero en GitHub Projects

- Creá un **Project** y vinculalo al repo del equipo. Cada historia es un **issue**; los PRs se enlazan a su issue.
- Usá la vista de **tablero** (board), con columnas por estado (por ejemplo: Por hacer, En curso, En revisión, Hecho).
- Sumá campos propios si los necesitás: la estimación (S, M, L) o la prioridad.
- Activá los workflows del proyecto para que los items se muevan solos (por ejemplo, a «Hecho» cuando se cierra el issue).

---

## 3 · Roles del equipo

Los roles de Cardón Software sirven de guía. En un equipo chico, una persona puede tener más de uno, pero **cada responsabilidad tiene dueño**:

- **Tech lead:** Arquitectura, revisión final de PRs y desempates técnicos.
- **Front:** Pantallas en React + TypeScript + Redux.
- **Back:** Endpoints con Express y consultas SQL.
- **QA:** Casos borde, tests de integración y prueba del recorrido completo.
- **DevOps:** Pipeline, README y que `main` esté siempre en verde.
- **Bitácora:** Que se registren las decisiones y el impacto de la IA.

### 💡 Propuesta de distribución para su equipo (4 personas)

Como son **6 roles** en total y **4 integrantes**, lo ideal es agrupar las responsabilidades complementarias para equilibrar la carga de trabajo:

1. **Integrante 1 — Tech Lead + DevOps:** Define la arquitectura inicial, configura el pipeline de CI/CD en GitHub Actions, mantiene el README y realiza las revisiones finales de PRs antes de mergear a `main`.
2. **Integrante 2 — Front + Bitácora:** Desarrolla las vistas en React/TypeScript/Redux (foco en usabilidad mobile para la feria) y lleva el registro continuo de los prompts, decisiones e impacto de la IA.
3. **Integrante 3 — Back:** Implementa la API en Node/Express, el control de acceso por cooperativa y las consultas SQL parametrizadas (endpoints de catálogo, pedidos y panel de ventas).
4. **Integrante 4 — QA:** Diseña y ejecuta los tests unitarios (reglas de negocio y casos borde como el stock `409`) y de integración (Vitest/Supertest), además de validar el flujo completo end-to-end.

_(Nota: Aunque haya un responsable principal en Front y otro en Back, ambos pueden dividirse historias de usuario completas —full-stack— una vez definida la arquitectura base)._

---

## 4 · El stack (ya definido)

- ✔️ React + TypeScript + Redux Toolkit
- ✔️ Node + Express
- ✔️ SQL con consultas parametrizadas
- ✔️ Vitest, Testing Library y Supertest
- ✔️ GitHub Actions

---

## 5 · El plan de trabajo

Copiá esta plantilla en `docs/plan.md`, completala en equipo y commiteala. Es lo primero que mira el docente cuando revisa la entrega.

### MARKDOWN · `DOCS/PLAN.MD`

```markdown
# Plan de trabajo · Feria Andina

## Equipo y roles

| Persona      | Rol(es)            | Herramienta de IA principal |
| ------------ | ------------------ | --------------------------- |
| Integrante 1 | Tech Lead / DevOps |                             |
| Integrante 2 | Front / Bitácora   |                             |
| Integrante 3 | Back               |                             |
| Integrante 4 | QA                 |                             |

## Backlog priorizado

| #   | Historia (link al issue) | Estimación | Responsable | Sprint |
| --- | ------------------------ | ---------- | ----------- | ------ |

## Sprints

- Sprint 1 (del ... al ...): ...
- Sprint 2 (del ... al ...): ...

## Acuerdos del equipo

- Ramas: feature/<issue>-<nombre>
- Todo PR tiene al menos una revisión de otra persona
- Nadie mergea con el pipeline en rojo
- Reunión de seguimiento: ...

## Riesgos y cómo los manejamos

| Riesgo | Qué hacemos si pasa |
| ------ | ------------------- |
```
