#!/usr/bin/env bash
set -euo pipefail

DC="${DC:-docker compose}"
DB_SERVICE="${DB_SERVICE:-db}"
PASSPHRASE="${BACKUP_PASSPHRASE:-changeme}"
BACKUP_DIR="${BACKUP_DIR:-$(pwd)/ops/backup/backups}"

latest="$(ls -t "$BACKUP_DIR/daily"/cmc_hub_*.sql.gz.enc 2>/dev/null | head -n 1)"
if [ -z "$latest" ]; then
  echo "No backup found in $BACKUP_DIR/daily" >&2
  exit 1
fi

tmp_file="$(mktemp /tmp/cmc_restore_test_XXXX.sql.gz)"
openssl enc -aes-256-cbc -d -pbkdf2 -pass env:PASSPHRASE -in "$latest" -out "$tmp_file"

echo "Creating restore test database..."
"${DC}" exec -T "$DB_SERVICE" psql -U cmc_user -d postgres -c "DROP DATABASE IF EXISTS cmc_hub_restore_test;"
"${DC}" exec -T "$DB_SERVICE" psql -U cmc_user -d postgres -c "CREATE DATABASE cmc_hub_restore_test;"

echo "Restoring backup to cmc_hub_restore_test..."
gunzip -c "$tmp_file" | "${DC}" exec -T "$DB_SERVICE" psql -U cmc_user -d cmc_hub_restore_test
rm -f "$tmp_file"

echo "Restore test completed."
