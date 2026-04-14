#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-$(pwd)/ops/backup/backups}"
PASSPHRASE="${BACKUP_PASSPHRASE:-changeme}"
SRC_DIR="${SRC_DIR:-$(pwd)/storage/app}"

mkdir -p "$BACKUP_DIR/daily" "$BACKUP_DIR/weekly" "$BACKUP_DIR/monthly"

timestamp="$(date +%Y%m%d_%H%M%S)"
tmp_file="$BACKUP_DIR/storage_${timestamp}.tar.gz"
daily_file="$BACKUP_DIR/daily/storage_${timestamp}.tar.gz.enc"

tar -czf "$tmp_file" -C "$SRC_DIR" .
openssl enc -aes-256-cbc -salt -pbkdf2 -pass env:PASSPHRASE -in "$tmp_file" -out "$daily_file"
rm -f "$tmp_file"

if [ "$(date +%u)" -eq 7 ]; then
  cp "$daily_file" "$BACKUP_DIR/weekly/$(basename "$daily_file")"
fi

if [ "$(date +%d)" -eq 01 ]; then
  cp "$daily_file" "$BACKUP_DIR/monthly/$(basename "$daily_file")"
fi

ls -t "$BACKUP_DIR/daily"/*.enc | tail -n +8 | xargs -r rm -f
ls -t "$BACKUP_DIR/weekly"/*.enc | tail -n +5 | xargs -r rm -f
ls -t "$BACKUP_DIR/monthly"/*.enc | tail -n +7 | xargs -r rm -f

echo "File backup completed: $daily_file"
