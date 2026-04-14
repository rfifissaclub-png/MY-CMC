# MyCMC – My Way (réseau des centres CMC, OFPPT)

Plateforme numérique institutionnelle : **API Laravel 11** + **SPA React**, pour la gestion académique et administrative du **réseau des centres CMC** (PostgreSQL, Sanctum, Spatie RBAC, Docker).

Vue d’ensemble produit et déploiement : **`docs/PLATFORM_OVERVIEW.md`**.

## Démarrage rapide (environnement local)

```bash
cd chemin/vers/MyCMC
make up
make key
make migrate
make seed
make smoke
```

API base URL: `http://localhost:8090/api/v1`

## Site public & portail

- **URL principale (Docker / Nginx)** : `http://localhost:8090/` — même origine que l’API (`/api/v1`).
- **Développement Vite seul** : `http://localhost:5173/` (variable `VITE_API_BASE_URL` pointant vers l’API).
- **Pages** : Accueil, À propos, Pôles, Admissions, Programmes, Galerie, Actualités, FAQ, Contact, Légal, etc.
- CTA « Accès plateforme » → `/login` ; contenu **FR / EN / AR** ; positionnement **réseau national CMC** (Learning by Doing, vie des campus, employabilité).
- **Accueil** : indicateurs synthétiques du **réseau** (pastilles i18n), sans chiffres d’un seul site.
- Médias publics : bibliothèque locale (pas de hotlink). Voir `docs/MEDIA_GUIDE.md` ; admin : `/admin/media`, `/admin/news`.

## Observability

- Prometheus: http://localhost:9090 (scrapes `/metrics`)
- Grafana: http://localhost:3001 (admin/admin)
- Metrics endpoint: `GET /metrics`
- Alerts: `docker/prometheus/alerts.yml` (error rate, latency p95, target down)
- OpenTelemetry (optional): set `OTEL_ENABLED=true` and configure `OTEL_EXPORTER_OTLP_ENDPOINT`
- Sentry (optional): set `SENTRY_ENABLED=true` and `SENTRY_DSN`, and `VITE_SENTRY_*` in frontend
- Tracing guide: `docs/OBSERVABILITY_TRACING.md`

## Comptes de démonstration

Mot de passe commun : `password`. Sur l’écran de connexion, les champs sont **vides par défaut** : saisissez l’un des comptes ci-dessous (domaine `@cmc.local` réservé aux environnements de test).

- `admin@cmc.local` (Admin)
- `direction@cmc.local` (Direction)
- `chef.pole@cmc.local` (Chef de pole)
- `formateur@cmc.local` (Formateur)
- `stagiaire1@cmc.local` (Stagiaire)
- `stagiaire2@cmc.local` (Stagiaire)

## Mobile App

Flutter mobile app lives in `mobile/`.

```bash
cd mobile
flutter pub get
flutter run
```

Mobile auth endpoints:
- `POST /api/v1/auth/mobile/login`
- `POST /api/v1/auth/mobile/logout`
- `GET  /api/v1/me`

## Core Commands (DX)

```bash
make up            # build and start stack
make down          # stop stack
make logs          # stream logs
make ps            # services status
make test          # run PHPUnit
make smoke         # smoke API workflow
make seed          # full seeders
make seed-demo     # demo data only
make reset         # down -v + migrate + seed
make demo-setup    # one-shot setup + tests + smoke
make optimize      # clear and rebuild Laravel optimize caches
make perf          # config/route/event cache for runtime
make load          # run k6 load scenario (auth + users + tickets)
```

## CI

GitHub Actions pipeline runs backend + frontend tests:

- `.github/workflows/ci.yml`

## Deployment

- Staging: `docs/DEPLOYMENT_STAGING.md`
- Production: `docs/DEPLOYMENT_PRODUCTION.md`
- Migration strategy: `docs/MIGRATION_STRATEGY.md`
- Release checklist: `docs/RELEASE_CHECKLIST.md`

## Auth Quick Check

```bash
TOKEN=$(curl -s -X POST http://localhost:8090/api/v1/auth/login \
  -H "Content-Type: application/json" -H "Accept: application/json" \
  -d '{"email":"admin@cmc.local","password":"password"}' \
  | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

curl -s http://localhost:8090/api/v1/auth/me \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN"
```

## Security / Frontend-Separated Setup

Set these in `.env` when using a separate frontend domain:

- `CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:8090`
- `CORS_SUPPORTS_CREDENTIALS=true`
- `SANCTUM_STATEFUL_DOMAINS=localhost,localhost:3000,localhost:5173,localhost:8090,127.0.0.1,127.0.0.1:5173,127.0.0.1:8090`
- `SESSION_DOMAIN=null` (or your domain)
- `SESSION_SECURE_COOKIE=false` for local HTTP, `true` on HTTPS
- `SESSION_SAME_SITE=lax` (or `none` with HTTPS only)

## API Docs

- OpenAPI: `docs/openapi.yaml`
- Permissions matrix: `PERMISSIONS_MATRIX.md`
- Account governance: `ACCOUNT_GOVERNANCE.md`
- Import guide: `IMPORT_GUIDE.md`
- Error contract: `API_ERRORS.md`
- Privacy policy: `PRIVACY_POLICY.md`
- Data retention: `DATA_RETENTION.md`
- Branding guide: `BRANDING.md`
- Enterprise++ guide: `docs/ENTERPRISE_PLUS.md`

## Reports & Settings (Admin)

- Reports dashboard: `GET /api/v1/reports/dashboard/{global|filiere|groupe|pole|year}`
- Export report: `POST /api/v1/reports/export` (returns signed URL)
- Permissions matrix: `GET /api/v1/settings/permissions-matrix`
- Filiere detailed export: `POST /api/v1/reports/export-filiere` (returns signed URL)

Reports scope filters:

- `scope_id` query param for filiere/group reports, e.g.:
  - `/api/v1/reports/dashboard/filiere?scope_id=1`
  - `/api/v1/reports/dashboard/groupe?scope_id=2`
  - `/api/v1/reports/dashboard/pole?scope_id=3`
  - `/api/v1/reports/dashboard/year?scope_id=4`

Reports period comparison:

- `period=monthly` (default) or `period=semester`

## Account Lifecycle (Admin)

- Deactivate user: `POST /api/v1/users/{id}/deactivate`
- Reactivate user: `POST /api/v1/users/{id}/reactivate`
- Reset password (temporary): `POST /api/v1/users/{id}/reset-password`
- Change password (self): `POST /api/v1/auth/change-password`

## CSV Import (Admin)

Templates:
- `CSV_TEMPLATE_STAGIAIRES.csv`
- `CSV_TEMPLATE_FORMATEURS.csv`

Endpoints:
- `POST /api/v1/admin/import/users` (`mode=dry-run|confirm`, `type=student|trainer`)

## Retention

```
php artisan retention:prune
```

## Checklist Before PFE / Institutional Demo

1. `make test` passes.
2. `make smoke` passes.
3. `curl -s http://localhost:8090/api/v1/health` returns `ok`.
4. `curl -s http://localhost:8090/api/v1/ready` returns `ready`.
5. Demo accounts log in successfully.
6. Sensitive downloads are accessed only through signed URLs.

## Performance Notes (WSL + Docker)

- If the project feels slow on Windows path mounts, prefer running from Linux filesystem (example: `~/projects/MyCMC`) instead of `/mnt/c/...`.
- API lists now support server-side pagination/filter/sort:
  - `GET /api/v1/users?search=&status=&page=&per_page=&sort_by=&sort_dir=`
  - `GET /api/v1/tickets?search=&status=&priority=&page=&per_page=&sort_by=&sort_dir=`
  - `GET /api/v1/announcements/targeted?per_page=&page=&simple=1`
  - `GET /api/v1/documents?visibility=&module_id=&group_id=&per_page=&page=&simple=1`
- For very large datasets, add `simple=1` to list endpoints to skip expensive total-count queries.
- Nginx FastCGI cache is enabled for reference list endpoints (`/api/v1/poles`, `/filieres`, `/groups`, `/modules`, `/academic-years`, `/semesters`, `/rooms`) with `X-FastCGI-Cache` header.
- Database performance hardening is included via indexes and status/priority check constraints migration.
- Audit logs can be partitioned by month (see migration `2026_02_06_010000_partition_audit_logs.php`). It auto-partitions if the table is empty, otherwise it skips for safety.
- Redis is used for `CACHE_STORE`, `SESSION_DRIVER`, and `QUEUE_CONNECTION` to support higher concurrency.
- Request logs are sampled by default in middleware; tune with:
  - `REQUEST_LOG_SAMPLE_RATE=10`
  - `REQUEST_LOG_SLOW_MS=1200`
- DB slow query + request DB metrics (logs to `storage/logs/metrics-*.log`):
  - `DB_SLOW_QUERY_MS=120`
  - `DB_LOG_TOTAL_MS=350`
  - `DB_LOG_QUERY_COUNT=40`
  - `DB_LOG_QUERIES=false`
  - `DB_LOG_BINDINGS=false`
  - `DB_METRICS_RESPONSE_HEADERS=false` (set true to include `X-DB-*` headers)
- Timing breakdown helper (uses response headers + DB metrics):
  - `bash scripts/profile_api_timings.sh`
  - Optional: `DB_METRICS_RESPONSE_HEADERS=true` in `.env` to always include `X-DB-*`.
  - On-demand: send `X-Debug-Metrics: 1` to receive `X-DB-*` headers (guarded by `DB_METRICS_DEBUG_HEADER=true`).
- Reports profiling: send `X-Debug-Reports: 1` on `/api/v1/reports/dashboard/*` to include a `profile` breakdown in the JSON payload.

## Feature Flags (v1.0 Scope)

- `FEATURE_TICKETS` (default false)
- `FEATURE_ANALYTICS` (default false)
- `FEATURE_ATTESTATIONS` (default false)
- `FEATURE_SSO` (default false)

Frontend equivalents:
- `VITE_FEATURE_TICKETS`
- `VITE_FEATURE_ANALYTICS`
- `VITE_FEATURE_ATTESTATIONS`

## Security Checklist

- See `SECURITY_CHECKLIST.md` for production hardening tasks before go-live.
- Password policy enforced (min 10 chars, mixed case, numbers, symbols) on user creation/update and password change.
- HTTPS redirect + HSTS enabled when `X-Forwarded-Proto=https` is provided by the edge proxy.

## Test Performance Tips

- To speed up test runs on repeated executions, the test harness can reuse the existing schema:
  - `TEST_REUSE_SCHEMA=true` (default)
  - Set `TEST_REUSE_SCHEMA=false` to force `migrate:fresh` every run.
- PgBouncer connection pooling is enabled by default:
  - `DB_HOST=pgbouncer`
  - `DB_PORT=6432`
  - To disable, set `DB_HOST=db` and `DB_PORT=5432`

For high-volume runtime:

```bash
make up
make migrate
make perf
```

Load test (baseline):

```bash
make load
```

Benchmark (p95 thresholds):

```bash
make benchmark
```

Or custom:

```bash
BASE_URL=http://localhost:8090 \
CMC_EMAIL=admin@cmc.local \
CMC_PASSWORD=password \
STAGE1_TARGET=20 \
STAGE2_TARGET=40 \
bash scripts/run_load_test.sh auth_users
```
# MY-CMC
# MY-CMC
