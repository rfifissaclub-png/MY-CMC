#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://host.docker.internal:8090}"
CMC_EMAIL="${CMC_EMAIL:-admin@cmc.local}"
CMC_PASSWORD="${CMC_PASSWORD:-password}"

BASE_URL="$BASE_URL" CMC_EMAIL="$CMC_EMAIL" CMC_PASSWORD="$CMC_PASSWORD" \
  bash scripts/run_load_test.sh benchmark
