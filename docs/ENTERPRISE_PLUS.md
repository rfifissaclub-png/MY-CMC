# Enterprise++ hardening guide

This document lists the advanced runtime/performance knobs added in the "Entreprise ++" pass.

## Metrics & slow queries

Metrics logs are written to:

- `storage/logs/metrics-*.log`

Tune in `.env`:

```
LOG_METRICS_LEVEL=info
DB_SLOW_QUERY_MS=120
DB_LOG_TOTAL_MS=350
DB_LOG_QUERY_COUNT=40
DB_LOG_QUERIES=false
DB_LOG_BINDINGS=false
DB_METRICS_RESPONSE_HEADERS=false
```

When `DB_METRICS_RESPONSE_HEADERS=true`, API responses include:

- `X-DB-Queries`
- `X-DB-Time-Ms`

## Indexes for large datasets

Run:

```
php artisan migrate --force
```

The migration `2026_02_05_000000_add_enterprise_indexes` adds indexes on:

- tickets (status/priority/sla/ownership)
- attendance (status/workflow/date)
- grades/assessments
- documents/targets
- audit_logs/alerts

Additional analytics indexes are added in:

- `2026_02_06_000000_add_analytics_indexes`
  - composite indexes for reports (group/filiere/pole/year)
  - BRIN indexes on large time-series tables

Optional audit log partitioning:

- `2026_02_06_010000_partition_audit_logs`
  - partitions `audit_logs` monthly if the table is empty
  - skips safely if data already exists

## Cache notes

- Dashboards are cached for 30s.
- RBAC roles/permissions are cached for 120s.
- Reference data lists (poles/filieres/groups/modules/years/semesters/rooms) are cached for 60s.
- Reports dashboards are cached for 45s.

Redis is already configured for `CACHE_STORE` and `QUEUE_CONNECTION` for high concurrency.

## PgBouncer (connection pooling)

PgBouncer runs on port `6432` and is enabled by default in `.env`:

```
DB_HOST=pgbouncer
DB_PORT=6432
```

To disable pooling:

```
DB_HOST=db
DB_PORT=5432
```

Config file: `docker/pgbouncer/pgbouncer.ini`
Userlist: `docker/pgbouncer/userlist.txt`

## Prometheus & Grafana

Local metrics stack is available:

- Prometheus: http://localhost:9090 (scrapes `/metrics` from nginx)
- Grafana: http://localhost:3001 (admin/admin)

Metrics endpoint:

- `GET /metrics`

## OpenTelemetry (optional)

Enable OTLP tracing by setting:

```
OTEL_ENABLED=true
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces
```

## Sentry (optional)

Backend:

```
SENTRY_ENABLED=true
SENTRY_DSN=...
SENTRY_ENVIRONMENT=production
SENTRY_TRACES_SAMPLE_RATE=0.1
```

Frontend (`frontend/.env`):

```
VITE_SENTRY_ENABLED=true
VITE_SENTRY_DSN=...
VITE_SENTRY_ENV=production
VITE_SENTRY_TRACES_SAMPLE_RATE=0.1
```

## Benchmark

Run the p95 baseline benchmark:

```
make benchmark
```
