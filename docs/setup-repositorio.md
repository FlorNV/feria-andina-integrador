# Setup del repositorio · Feria Andina

Guía operativa del repositorio y de la automatización configurada. Para las razones detrás de cada decisión, ver `docs/decisiones.md`.

## Repositorio

- **URL:** https://github.com/FlorNV/feria-andina-integrador
- **Visibilidad:** pública
- **Owner:** `FlorNV`
- **Rama por defecto:** `main`
- **Colaboradores actuales:** `FlorNV`, `Leo-apu`
- **Remoto local:** `origin` → `https://github.com/FlorNV/feria-andina-integrador.git`

## Integración continua (GitHub Actions)

Archivo: `.github/workflows/ci.yml`

- **Workflow:** `CI`
- **Job:** `lint-y-tests` (check requerido por la protección de `main`).
- **Disparadores:** `push` a `main` y `pull_request`.
- **Entorno:** `ubuntu-latest`, Node.js 20.
- **Qué hace:** para cada carpeta (`api`, `web`):
  - si no existe `package.json`, emite un aviso y la omite;
  - si existe, instala dependencias (`npm ci` cuando hay lockfile; si no, `npm install`);
  - corre `npm run lint` y `npm test`.
- **Comportamiento actual:** `api/` y `web/` todavía no tienen `package.json`, por lo que el job pasa sin validar código.

### Comandos locales equivalentes

```bash
# En cada subcarpeta (api/ o web/)
npm install
npm run lint
npm test
```

## Protección de la rama `main`

Reglas activas:

- Check requerido: `lint-y-tests` (modo *strict*: la rama debe estar actualizada con `main`).
- 1 aprobación de PR (las aprobaciones obsoletas se descartan).
- Reglas aplicadas también a administradores (`enforce_admins`).
- Sin force-push ni borrado de la rama.
- Resolución de conversaciones requerida.

### Reaplicar la configuración (reproducible)

```bash
gh api -X PUT repos/FlorNV/feria-andina-integrador/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["lint-y-tests"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 1, "dismiss_stale_reviews": true },
  "restrictions": null,
  "required_conversation_resolution": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

### Verificar la configuración

```bash
gh api repos/FlorNV/feria-andina-integrador/branches/main/protection --jq '{
  checks: .required_status_checks.contexts,
  strict: .required_status_checks.strict,
  reviews: .required_pull_request_reviews.required_approving_review_count,
  enforce_admins: .enforce_admins.enabled,
  force_push: .allow_force_pushes.enabled,
  delete: .allow_deletions.enabled
}'
```

## Flujo de trabajo

1. Crear rama desde `main`: `git switch -c feature/<nombre>`.
2. Hacer commits con **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
3. Pushear la rama: `git push -u origin feature/<nombre>`.
4. Abrir PR hacia `main`: `gh pr create --base main --head feature/<nombre>`.
5. Obtener al menos 1 aprobación y el check `lint-y-tests` en verde.
6. Mergear el PR (no se permite push directo a `main`).

> El backlog se gestiona en `docs/plan.md` (no se usan issues de GitHub).

## Verificación inicial del entorno

```bash
gh auth status
gh repo view FlorNV/feria-andina-integrador --json name,visibility,url,defaultBranchRef
```
