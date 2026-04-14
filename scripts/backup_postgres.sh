#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$(pwd)/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
DB_SERVICE="${DB_SERVICE:-db}"
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-mycmc}"

if docker compose version >/dev/null 2>&1; then
  DC=(docker compose --project-name "$PROJECT_NAME" --project-directory "$PROJECT_ROOT" -f "$PROJECT_ROOT/docker-compose.yml")
elif command -v docker-compose >/dev/null 2>&1; then
  DC=(docker-compose -p "$PROJECT_NAME" -f "$PROJECT_ROOT/docker-compose.yml")
else
  echo "Missing docker compose command." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
timestamp="$(date +%Y%m%d_%H%M%S)"
backup_file="$BACKUP_DIR/cmc_hub_${timestamp}.sql.gz"

echo "Creating backup: $backup_file"
"${DC[@]}" exec -T "$DB_SERVICE" pg_dump -U cmc_user -d cmc_hub | gzip > "$backup_file"

echo "Pruning backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -type f -name "cmc_hub_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed."
