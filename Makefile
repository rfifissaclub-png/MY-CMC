SHELL := /bin/bash

DC ?= docker compose
# PgBouncer (pool_mode=transaction) casse les migrations Laravel (DDL) : cibler PostgreSQL direct.
DB_DIRECT = -e DB_HOST=db -e DB_PORT=5432

.PHONY: up down build logs ps shell-app shell-db health test smoke backup-db backup-files restore-db restore-files restore-test migrate seed seed-demo key reset demo-setup optimize perf load benchmark

up:
	bash scripts/compose-up.sh

down:
	$(DC) down

build:
	$(DC) build

logs:
	$(DC) logs -f --tail=120

shell-app:
	$(DC) exec app sh

shell-db:
	$(DC) exec db sh

ps:
	$(DC) ps

health:
	$(DC) ps
	$(DC) logs --tail=20 app
	$(DC) logs --tail=20 nginx

test:
	$(DC) exec -T app php artisan test

smoke:
	bash scripts/smoke_api.sh

backup-db:
	bash ops/backup/backup_postgres.sh

backup-files:
	bash ops/backup/backup_files.sh

restore-db:
	@if [ -z "$(FILE)" ]; then echo "Usage: make restore-db FILE=backups/cmc_hub_YYYYMMDD_HHMMSS.sql.gz"; exit 1; fi
	bash ops/backup/restore_postgres.sh "$(FILE)"

restore-files:
	@if [ -z "$(FILE)" ]; then echo "Usage: make restore-files FILE=backups/storage_YYYYMMDD_HHMMSS.tar.gz.enc"; exit 1; fi
	bash ops/backup/restore_files.sh "$(FILE)"

restore-test:
	bash ops/backup/restore_test.sh

migrate:
	$(DC) exec -T $(DB_DIRECT) app php artisan migrate --force

seed:
	$(DC) exec -T $(DB_DIRECT) app php artisan db:seed --force

seed-demo:
	$(DC) exec -T $(DB_DIRECT) app php artisan db:seed --class=Database\\Seeders\\DemoDataSeeder --force

key:
	$(DC) exec -T app php artisan key:generate --force

reset:
	$(DC) down -v
	$(DC) up -d --build
	$(DC) exec -T app php artisan key:generate --force
	$(DC) exec -T $(DB_DIRECT) app php artisan migrate --force
	$(DC) exec -T $(DB_DIRECT) app php artisan db:seed --force

demo-setup:
	bash scripts/demo_setup.sh

optimize:
	$(DC) exec -T app php artisan optimize:clear
	$(DC) exec -T app php artisan optimize

perf:
	$(DC) exec -T app php artisan config:cache
	$(DC) exec -T app php artisan route:cache
	$(DC) exec -T app php artisan event:cache

load:
	bash scripts/run_load_test.sh auth_users

benchmark:
	bash scripts/benchmark_api.sh
