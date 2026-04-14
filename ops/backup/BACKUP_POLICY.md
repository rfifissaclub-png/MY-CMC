# Backup Policy

## Scope
- PostgreSQL database
- Application files (storage/app)

## Retention
- 7 daily
- 4 weekly
- 6 monthly

## Encryption
Archives are encrypted using AES-256 with `BACKUP_PASSPHRASE`.

## Schedule
- Daily backup via cron or manual `make backup-db` / `make backup-files`
- Monthly restore test via `make restore-test`
