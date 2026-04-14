# Runbook (Operations)

## Start / Stop

```
make up
make down
```

## Logs

```
make logs
docker compose logs -f app
docker compose logs -f nginx
docker compose logs -f queue
docker compose logs -f scheduler
```

Log rotation is enforced via docker logging options (`max-size=10m`, `max-file=5`) in `docker-compose.yml`.

## Common Incidents

- **502/504**: check `app` container health, PHP-FPM logs.
- **DB connection errors**: ensure `db` is healthy and credentials are correct.
- **Queue stuck**: restart `queue` container.
- **Storage permission**: ensure `storage/` is writable in container.

## Backups

```
make backup-db
make backup-files
make restore-db FILE=ops/backup/backups/daily/...
make restore-files FILE=ops/backup/backups/daily/...
make restore-test
```

## Secrets / Env

- rotate `APP_KEY` and `BACKUP_PASSPHRASE` on security events.
- store secrets in `.env`, never in git.
