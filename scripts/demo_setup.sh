#!/usr/bin/env bash
set -euo pipefail

DC="${DC:-docker compose}"

echo "[1/6] Starting containers..."
$DC up -d --build

echo "[2/6] Generating app key..."
$DC exec -T app php artisan key:generate --force

echo "[3/6] Running migrations (PostgreSQL direct — PgBouncer transaction mode breaks DDL)..."
$DC exec -T -e DB_HOST=db -e DB_PORT=5432 app php artisan migrate --force

echo "[4/6] Seeding demo data..."
$DC exec -T -e DB_HOST=db -e DB_PORT=5432 app php artisan db:seed --force

echo "[5/6] Running tests..."
$DC exec -T app php artisan test

echo "[6/6] Running smoke check..."
bash scripts/smoke_api.sh

cat <<'TXT'

Demo setup complete.

Demo credentials (password: password):
- admin@cmc.local
- direction@cmc.local
- chef.pole@cmc.local
- formateur@cmc.local
- stagiaire1@cmc.local
- stagiaire2@cmc.local
TXT

