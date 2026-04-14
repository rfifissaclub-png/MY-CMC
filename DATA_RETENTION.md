# Data Retention Policy

## Defaults
- Audit logs: 365 days
- Notifications: 365 days

Retention settings are configurable in `.env`:

```
RETENTION_AUDIT_LOGS_DAYS=365
RETENTION_NOTIFICATIONS_DAYS=365
```

## Academic Records
Academic records (attendance, grades, assessments) are not deleted by default.

## Prune Command

```
php artisan retention:prune
```

This command is safe and only applies to audit logs and notifications unless explicitly extended.
