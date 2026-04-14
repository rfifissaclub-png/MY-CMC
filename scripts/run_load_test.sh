#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://host.docker.internal:8090}"
CMC_EMAIL="${CMC_EMAIL:-admin@cmc.local}"
CMC_PASSWORD="${CMC_PASSWORD:-password}"
SCENARIO="${1:-auth_users}"

SCRIPT_PATH="scripts/load/${SCENARIO}.js"
if [[ ! -f "$SCRIPT_PATH" ]]; then
  echo "Load test script not found: $SCRIPT_PATH"
  exit 1
fi

docker run --rm -i \
  --network host \
  -e BASE_URL="$BASE_URL" \
  -e CMC_EMAIL="$CMC_EMAIL" \
  -e CMC_PASSWORD="$CMC_PASSWORD" \
  -v "$(pwd):/workdir" \
  -w /workdir \
  grafana/k6:0.52.0 run "$SCRIPT_PATH"
