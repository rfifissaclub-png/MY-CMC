#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8090/api/v1}"
CMC_EMAIL="${CMC_EMAIL:-admin@cmc.local}"
CMC_PASSWORD="${CMC_PASSWORD:-password}"
CURL_MAX_TIME="${CURL_MAX_TIME:-15}"

login() {
  curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d "{\"email\":\"$CMC_EMAIL\",\"password\":\"$CMC_PASSWORD\"}" \
    | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'
}

TOKEN="${TOKEN:-$(login)}"
if [ -z "$TOKEN" ]; then
  echo "Failed to obtain token. Set TOKEN or check credentials."
  exit 1
fi

declare -a ENDPOINTS=(
  "/poles?simple=1&per_page=1"
  "/filieres?simple=1&per_page=5"
  "/groups?simple=1&per_page=5"
  "/announcements/targeted?simple=1&per_page=5"
  "/documents?simple=1&per_page=5"
  "/tickets?simple=1&per_page=5"
  "/reports/dashboard/global?period=monthly"
)

printf "%-50s %-6s %-12s %-10s %-10s\n" "endpoint" "code" "resp_ms" "db_ms" "db_q"
for path in "${ENDPOINTS[@]}"; do
  headers=$(curl -s --max-time "$CURL_MAX_TIME" -D - -o /dev/null \
    -H "Accept: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-Debug-Metrics: 1" \
    "$BASE_URL$path" || true)

  code=$(echo "$headers" | sed -n 's/^HTTP\/.* \([0-9][0-9][0-9]\).*/\1/p' | tail -n 1)
  resp=$(echo "$headers" | sed -n 's/^X-Response-Time-Ms: *//p' | tr -d '\r' | tail -n 1)
  dbt=$(echo "$headers" | sed -n 's/^X-DB-Time-Ms: *//p' | tr -d '\r' | tail -n 1)
  dbq=$(echo "$headers" | sed -n 's/^X-DB-Queries: *//p' | tr -d '\r' | tail -n 1)
  if [ -z "${code:-}" ]; then
    code="timeout"
  fi
  resp=${resp:-"-"}
  dbt=${dbt:-"-"}
  dbq=${dbq:-"-"}
  printf "%-50s %-6s %-12s %-10s %-10s\n" "$path" "$code" "$resp" "$dbt" "$dbq"
done
