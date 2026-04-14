# MyCMC Frontend (My Way)

React + Vite + TypeScript frontend for MyCMC backend API.

## Stack

- React 19 + TypeScript
- React Router
- Axios (`withCredentials`)
- TanStack Query
- React Hook Form + Zod
- Tailwind CSS v4
- Vitest + Testing Library

## Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default:

```env
VITE_API_BASE_URL=http://localhost:8090/api/v1
VITE_SENTRY_ENABLED=false
VITE_SENTRY_DSN=
VITE_SENTRY_ENV=local
```

## Run

```bash
npm install
npm run dev
```

- **Développement Vite** : `http://localhost:5173`
- **Docker Compose (Nginx)** : `http://localhost:8090` — URL à utiliser pour un parcours proche de la prod (même origine que l’API).

Site public (mêmes chemins sur 5173 ou 8090) : accueil, programmes, actualités, FAQ, contact ; CTA vers `/login`.

## Auth (Sanctum cookie-based)

Login flow:
1. `GET /sanctum/csrf-cookie`
2. `POST /api/v1/auth/login`
3. `GET /api/v1/auth/me`

Logout:
- `POST /api/v1/auth/logout`

## Branding

- Brand config: `src/config/brand.ts`
- Logo placeholder: `src/assets/cmc-logo.svg` (replace with official CMC logo)
- Theme: primary **blue/white**, secondary **black/gray/red**

## Observability (optional)

Sentry frontend:

```
VITE_SENTRY_ENABLED=true
VITE_SENTRY_DSN=...
VITE_SENTRY_ENV=production
```

## Available pages

- Login
- Dashboard
- Annonces (list + mark as read + stats when allowed)
- Users (list + filters + pagination, role-guarded)
- Tickets (list + create + transition + comments)
- Analytics (multi-scope, charts, exports PDF/Excel)
- Public site (Home/Programs/News/FAQ/Contact)
- 403 Forbidden
- Placeholder routes ready for Absences, Notes, Documents, Settings

## Tests

```bash
npm run test
```

Includes:
- Auth guard behavior
- Pagination helper
- 403 page render
