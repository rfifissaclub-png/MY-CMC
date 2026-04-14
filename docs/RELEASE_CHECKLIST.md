# Release Checklist

## Pre-release
- [ ] All tests pass (backend + frontend + mobile)
- [ ] Backups verified (`make backup-db`, `make backup-files`)
- [ ] `.env` is correct for target environment
- [ ] Feature flags configured
- [ ] `APP_DEBUG=false`

## Deploy
- [ ] Pull latest code
- [ ] Build images
- [ ] Apply staging/prod compose override
- [ ] Run migrations in maintenance window

## Post-release
- [ ] Health check `/api/v1/health` and `/api/v1/ready`
- [ ] Verify login + RBAC
- [ ] Check queue/scheduler logs
- [ ] Smoke test script `bash scripts/smoke_api.sh`

