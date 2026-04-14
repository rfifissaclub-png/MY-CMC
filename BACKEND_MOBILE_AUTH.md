## Mobile Auth Endpoints (Added)

To support the Flutter app (Bearer tokens), the following minimal endpoints were added:

- `POST /api/v1/auth/mobile/login` → returns `{ token, user }`
- `POST /api/v1/auth/mobile/logout` → revokes current token
- `GET  /api/v1/me` → alias to `/auth/me`

Implementation:
- `routes/api.php` (new routes)
- `app/Http/Controllers/AuthController.php` (mobileLogin/mobileLogout methods)
- `docs/openapi.yaml` (documented)

No changes to existing auth behavior.
