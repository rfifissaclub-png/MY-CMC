# MyCMC RBAC Matrix

This matrix documents the default permissions assigned by `RolesPermissionsSeeder`.

## Roles

| Role | Key Permissions |
|---|---|
| Admin | `*` (all permissions) |
| Direction | `users.view`, `announcements.view/create/update`, `tickets.view/update`, `documents.view`, `grades.view`, `audit.view`, `alerts.view/update` |
| Chef de pole | `announcements.view/create/update`, `attendance.view/update`, `grades.view/update`, `tickets.view/update`, `documents.view`, `alerts.view` |
| Formateur | `attendance.view/create/update`, `grades.view/create/update`, `documents.view/create`, `tickets.view/create/update`, `announcements.view` |
| Stagiaire | `tickets.create/view`, `documents.view` |

## Notes

- Resource ownership and policy checks still apply (e.g. ticket/document access scope).
- Add or remove permissions via seeder updates, then run:
  - `docker compose exec -T app php artisan db:seed --class=RolesPermissionsSeeder --force`
