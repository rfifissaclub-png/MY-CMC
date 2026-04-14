#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: bash ops/backup/restore_postgres.sh <backup_file.sql.gz.enc>" >&2
  exit 1
fi

BACKUP_FILE="$1"
PASSPHRASE="${BACKUP_PASSPHRASE:-changeme}"
DC="${DC:-docker compose}"
DB_SERVICE="${DB_SERVICE:-db}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

tmp_file="$(mktemp /tmp/cmc_hub_restore_XXXX.sql.gz)"
openssl enc -aes-256-cbc -d -pbkdf2 -pass env:PASSPHRASE -in "$BACKUP_FILE" -out "$tmp_file"
gunzip -c "$tmp_file" | "${DC}" exec -T "$DB_SERVICE" psql -U cmc_user -d cmc_hub
rm -f "$tmp_file"

echo "Database restore completed."
