# Database Migration Strategy

This project uses Laravel migrations. For staging/production, follow a safe, repeatable process.

## When to run
- Run migrations during a planned maintenance window.
- Ensure a fresh backup exists before running any migrations.

## Steps (safe)
1) Put the app in maintenance mode:
   - `docker compose exec -T app php artisan down`
2) Create a DB backup:
   - `make backup-db`
3) Run migrations:
   - `docker compose exec -T app php artisan migrate --force`
4) Warm caches (optional):
   - `docker compose exec -T app php artisan optimize`
5) Bring the app back:
   - `docker compose exec -T app php artisan up`

## Rollback plan
- If a migration fails and it is safe to rollback:
  - `docker compose exec -T app php artisan migrate:rollback --step=1`
- If rollback is not safe or data is impacted:
  - Restore the DB from the backup file and redeploy the previous version.

## Data safety rules
- Never run destructive migrations without a backup.
- Avoid dropping columns without a staged deprecation.
- Use nullable columns + backfills, then tighten constraints later.

