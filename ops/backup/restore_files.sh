#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: bash ops/backup/restore_files.sh <backup_file.tar.gz.enc>" >&2
  exit 1
fi

BACKUP_FILE="$1"
PASSPHRASE="${BACKUP_PASSPHRASE:-changeme}"
DEST_DIR="${DEST_DIR:-$(pwd)/storage/app}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

tmp_file="$(mktemp /tmp/cmc_files_restore_XXXX.tar.gz)"
openssl enc -aes-256-cbc -d -pbkdf2 -pass env:PASSPHRASE -in "$BACKUP_FILE" -out "$tmp_file"
mkdir -p "$DEST_DIR"
tar -xzf "$tmp_file" -C "$DEST_DIR"
rm -f "$tmp_file"

echo "Files restore completed."
