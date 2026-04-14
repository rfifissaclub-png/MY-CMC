#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/restore_postgres.sh <backup_file.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"
if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-mycmc}"

if docker compose version >/dev/null 2>&1; then
  DC=(docker compose --project-name "$PROJECT_NAME" --project-directory "$PROJECT_ROOT" -f "$PROJECT_ROOT/docker-compose.yml")
elif command -v docker-compose >/dev/null 2>&1; then
  DC=(docker-compose -p "$PROJECT_NAME" -f "$PROJECT_ROOT/docker-compose.yml")
else
  echo "Missing docker compose command." >&2
  exit 1
fi

echo "Restoring database from $BACKUP_FILE..."
gunzip -c "$BACKUP_FILE" | "${DC[@]}" exec -T db psql -U cmc_user -d cmc_hub
echo "Restore completed."
