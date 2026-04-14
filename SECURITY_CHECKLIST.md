# Security Checklist (Production Readiness)

## Required Before Go-Live
- APP_ENV=production
- APP_DEBUG=false
- HTTPS enforced at edge (see `docker/nginx/default.conf` and `docker-compose.prod.yml`)
- Strong password policy enforced (min 10, mixed case, numbers, symbols)
- Login rate limiting enabled (`throttle:auth-login`)
- Sensitive API rate limiting enabled (`throttle:api-sensitive`)
- Signed downloads enforced for documents/PVs/attestations
- Database backups scheduled daily (`make backup-db`)
- File backups scheduled daily (`make backup-files`)
- Restore test validated monthly (`make restore-test`)
- Log retention configured (rotate/compress, 90–180 days)
- Secrets stored outside git (env vars / secret manager)

## Operational Checks
- `/api/v1/health` and `/api/v1/ready` return healthy
- Queue worker and scheduler are running
- PgBouncer is up and accepting connections
- OpenTelemetry/Sentry disabled unless configured
- Security headers active in nginx (HSTS, X-Frame-Options, X-Content-Type-Options)

## Feature Flags
- `FEATURE_TICKETS`, `FEATURE_ANALYTICS`, `FEATURE_ATTESTATIONS`, `FEATURE_SSO` set according to v1.0 scope
