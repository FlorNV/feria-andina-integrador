# Cheatsheet · Feria Andina (guía de 1 página)

Guía práctica para alguien que se suma mañana al equipo de **Feria Andina** (`Cardón Software`). Todo lo que está acá surge de lo que realmente pasó construyendo el MVP.

---

## 1. Las 5 skills / prompts que más usamos

| Skill / Prompt | Cuándo usarla | Qué exige siempre |
| --- | --- | --- |
| `.agents/skills/control-acceso/SKILL.md` | Autenticación y autorización (RF1 y rutas protegidas) | `cooperativaId` tomado **siempre de la sesión** (nunca del body/query), hash `scrypt` + `timingSafeEqual`, sesiones en memoria (`Map`). |
| `.agents/skills/abm-productos-stock/SKILL.md` | Catálogo público y CRUD de productos (RF2) | Validar nombre, `precio >= 0`, `stock` entero `>= 0` (`400`), ownership (`403`), inexistente (`404`), baja lógica si participa en pedidos (`204`). |
| `.agents/skills/nuevo-endpoint/SKILL.md` | Nuevos endpoints de negocio (RF3 `POST /pedidos`, RF4 `PATCH /pedidos/:id/estado`) | Separación ruta/controlador/servicio/validación, stock verificado de todos los ítems antes de descontar (`409` atómico), transiciones estrictas. |
| `.agents/skills/panel-ventas/SKILL.md` | Agregaciones y vistas de reportes (RF5) | Solo pedidos `entregado`, agregación tipada en repositorio JSON (sin SQL), validación de calendario UTC (`400`) y UI mobile-first sin libs pesadas. |
| `.agents/skills/debug-error/SKILL.md` + `refactor-seguro/SKILL.md` | Ante un bug real o al limpiar código cubierto por tests | En `debug-error`: **primero test que falla**, luego fix mínimo. En `refactor-seguro`: **0 cambios de contrato** y mismos tests pasando. |

---

## 2. Comandos del proyecto (solo Node 20+, sin motor de DB externo)

```bash
# Backend (api/) — corre en http://localhost:3000
cd api && npm ci
npm run dev          # desarrollo con recarga
npm run lint         # ESLint (--max-warnings=0)
npm run typecheck    # tsc --noEmit
npm test             # Vitest + Supertest (66 tests en store en memoria)
npm run build        # compila a api/dist/

# Frontend (web/) — corre en http://localhost:5173
cd web && npm ci
npm run dev          # Vite dev server
npm run lint         # ESLint (--max-warnings=0)
npm run typecheck    # tsc --noEmit
npm test             # Vitest + Testing Library (32 tests)
npm run build        # tsc + vite build
```

**Credenciales del seed (`api/data/datos.json`):** `rosa@manosdelaquebrada.com`, `marta@tejedorasdelnorte.com` (cooperativas) y `lucia@comprador.com` (comprador) · clave demo: `demo1234`.

---

## 3. Reglas clave de `AGENTS.md` (no negociables)

- **Fuente única de verdad:** contrato en `docs/openapi.yaml`; persistencia en `api/data/datos.json` vía repositorio tipado (los tests usan `RepositorioMemoria` o carpeta temporal, **nunca** escriben `datos.json`).
- **Códigos HTTP uniformes (`{ "error": "string" }`):** `400` validación/mezcla de cooperativas · `401` sin sesión/credenciales inválidas · `403` rol incorrecto o acceso cruzado entre cooperativas · `404` recurso inexistente · `409` stock insuficiente o transición fuera de `recibido → preparado → entregado`.
- **TypeScript y Front:** `strict: true`, prohibido `any` y `key={index}`; Redux Toolkit con thunks (`cargando`/`exito`/`error`), **sin datos derivados en estado** (usar selectores memoizados), CSS Modules mobile-first (`>= 44px`), HTML accesible (`<label>`, `role="alert"`).
- **Git y CI:** `1 issue = 1 responsable = 1 PR` (`feature/<issue>-<nombre>` + `Closes #<issue>`), Conventional Commits, `main` protegida (1 aprobación + `lint-y-tests` en verde).

---

## 4. Errores típicos que cometió la IA en este proyecto y cómo detectarlos

1. **Arrastrar decisiones viejas (PostgreSQL / `api-pedidos.md`):** revisar siempre `AGENTS.md` y correr `git grep` antes de aprobar un PR documental.
2. **Descalces sutiles con `docs/openapi.yaml`:** la IA devolvió `404` en `POST /productos` y omitió `recibido` en el enum `PedidoEstadoInput` → detectarlo cruzando cada ruta/código con `docs/openapi.yaml` y `docs/qa-matriz.md`.
3. **Asumir formatos sin verificar en runtime:** el salt de `scrypt` en `datos.json` era `Buffer` y no `string` → probar contra el seed real antes de asumir compatibilidad.
4. **Efectos secundarios en disco y UI móvil:** `RepositorioJson` reescribía el archivo incluso en `GET` (detectado por `git diff` tras probar en vivo), y una pill del header se partía en 2 líneas en `360px` (detectado mirando la captura móvil real).
5. **Tests que prueban "camino feliz" pero olvidan `cargando` o bordes de `PUT`:** usar promesas diferidas para verificar el estado `cargando` y revisar siempre la matriz de QA.

---

## 5. Cuándo NO conviene usar la IA

- **Decisiones de alcance o arquitectura de equipo** (ej. elegir JSON vs PostgreSQL, o si usar Issues/tablero): primero acuerdan las personas, después se le pasa la decisión cerrada a la IA.
- **Aprobar PRs a ciegas:** la IA puede auditar y sugerir hallazgos, pero la revisión y la responsabilidad del merge son humanas.
- **Manejar secretos, claves o archivos `.env`:** jamás pegarlos en prompts ni subirlos al repositorio.
- **Instalar dependencias nuevas o modificar `api/data/datos.json` a mano** sin confirmación explícita del equipo.
