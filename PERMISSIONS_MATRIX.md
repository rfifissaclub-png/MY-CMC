# MyCMC Permissions Matrix

Reference matrix for default role permissions seeded by `RolesPermissionsSeeder`.

## Roles

- `Admin`: full access to all permissions.
- `Direction`: governance and read access.
- `Chef de pole`: pedagogy supervision.
- `Formateur`: delivery and class operations.
- `Stagiaire`: self-service access.

## Default Permissions by Role

| Permission | Direction | Chef de pole | Formateur | Stagiaire |
|---|---:|---:|---:|---:|
| `users.view` | ✅ | ❌ | ❌ | ❌ |
| `users.deactivate` | ❌ | ❌ | ❌ | ❌ |
| `users.reactivate` | ❌ | ❌ | ❌ | ❌ |
| `users.reset_password` | ❌ | ❌ | ❌ | ❌ |
| `users.import` | ❌ | ❌ | ❌ | ❌ |
| `announcements.view` | ✅ | ❌ | ❌ | ❌ |
| `tickets.view` | ✅ | ❌ | ❌ | ❌ |
| `tickets.update` | ❌ | ✅ | ❌ | ❌ |
| `tickets.create` | ❌ | ❌ | ❌ | ✅ |
| `attendance.view` | ❌ | ✅ | ❌ | ❌ |
| `attendance.create` | ❌ | ❌ | ✅ | ❌ |
| `grades.update` | ❌ | ✅ | ❌ | ❌ |
| `grades.create` | ❌ | ❌ | ✅ | ❌ |
| `documents.create` | ❌ | ❌ | ✅ | ❌ |
| `documents.view` | ❌ | ❌ | ❌ | ✅ |
| `audit.view` | ✅ | ❌ | ❌ | ❌ |
| `media.view` | ✅ | ❌ | ❌ | ❌ |
| `public.news.view` | ✅ | ❌ | ❌ | ❌ |

## Notes

- Endpoint-level authorization is additionally enforced by Laravel Policies.
- Some actions also require ownership constraints (for example ticket visibility).
- Signed route verification is required for protected downloads.
