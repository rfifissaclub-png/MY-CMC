# MyCMC Frontend

Production-ready React + Vite + TypeScript frontend for MyCMC – My Way.

## Features

✅ **Authentication**: Sanctum cookie-based auth with login/logout  
✅ **Authorization**: Role-based (RBAC) route guards with Spatie support  
✅ **Pages**: 20+ fully functional pages (dashboard, users, announcements, tickets, grades, documents, etc.)  
✅ **Components**: Reusable UI components (DataTable, Modal, Toast, Badges, etc.)  
✅ **Styling**: Tailwind CSS with dark mode support  
✅ **Forms**: React Hook Form + Zod validation  
✅ **State**: React Query for server state + Context API for client state  
✅ **Tests**: Vitest + Testing Library with auth and component tests  
✅ **Accessibility**: WCAG AA compliant, focus rings, ARIA labels  
✅ **Responsive**: Mobile-first design (320px to 1920px+)  

## Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Backend running on `http://localhost:8090` (or configure via `VITE_API_BASE_URL`)

### Installation

```bash
cd frontend
npm install
```

### Configuration

Copy and customize `.env.example`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:8090/api/v1
VITE_ENV=development
```

### Development

```bash
npm run dev
```

Visits `http://localhost:5173` with hot reload.

### Build

```bash
npm run build
```

Production bundle in `dist/`.

### Preview

```bash
npm run preview
```

Test production build locally.

### Tests

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# UI
npm run test:ui
```

### Linting

```bash
# Check
npm run lint

# Fix
npm run lint:fix
```

## Project Structure

```
frontend/
├── public/               # Static assets
├── src/
│   ├── api/            # API endpoints (lib/api.ts)
│   ├── auth/           # AuthContext, guards
│   ├── components/     # UI components & layout
│   ├── config/         # Brand, design tokens
│   ├── contexts/       # React contexts (Auth, Theme, Toast)
│   ├── hooks/          # Custom hooks
│   ├── lib/            # Utilities (axios, etc)
│   ├── pages/          # Page components
│   │   ├── auth/
│   │   ├── admin/      # Admin-only pages
│   │   └── academic/   # Academic management
│   ├── styles/         # Global styles
│   ├── types/          # TypeScript types
│   ├── utils/          # Helpers
│   ├── App.tsx         # Routes
│   ├── main.tsx        # Entry point
│   └── index.css       # Tailwind + globals
├── tests/              # Unit tests
├── vite.config.ts      # Vite configuration
├── tailwind.config.js  # Tailwind configuration
├── tsconfig.json       # TypeScript configuration
└── package.json        # Dependencies
```

## Pages

### Public
- `/login` - Login form

### Protected (Auth Required)
- `/dashboard` - Role-based dashboard
- `/profile` - User profile
- `/announcements` - Announcement list + detail
- `/tickets` - Support tickets list + detail
- `/attendance` - Attendance records + justifications
- `/grades` - Grade list + details
- `/documents` - Document management (upload/download)
- `/pv` - Exam procès-verbaux
- `/attestations` - Certificates & attestations

### Admin/Direction
- `/users` - User management
- `/reports` - Analytics & KPIs
- `/settings` - System configuration
- `/academic/poles` - Academic departments
- `/academic/filieres` - Training programs
- `/academic/groupes` - Student groups
- `/academic/schedule` - Teaching schedule & exams

### System
- `/403` - Forbidden (permission denied)
- `/404` - Not found

## API Integration

### Endpoints Used

**Auth** (`/auth`)
- `POST /login` - Login
- `GET /me` - Current user
- `POST /logout` - Logout

**Users** (`/users`)
- `GET /users?page=1&limit=10` - List users
- `POST /users` - Create user
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

**Announcements** (`/announcements`)
- `GET /announcements/targeted` - List announcements
- `POST /announcements/:id/read` - Mark as read
- `GET /announcements/:id/stats` - Get read stats

**Tickets** (`/tickets`)
- `GET /tickets?page=1` - List tickets
- `POST /tickets` - Create ticket
- `POST /tickets/:id/status` - Transition status
- `POST /tickets/:id/messages` - Add comment

**Attendance** (`/attendance`)
- `GET /attendance` - List records
- `POST /attendance/:id/justification` - Submit justification

**Grades** (`/grades`)
- `GET /grades?page=1` - List grades
- `GET /grades/:id` - Grade details

**Documents** (`/documents`)
- `GET /documents?page=1` - List documents
- `POST /documents` - Upload (multipart)
- `POST /documents/:id/download` - Get signed URL

**PV** (`/pv`)
- `GET /pv?page=1` - List procès-verbaux
- `POST /pv/:id/download` - Get signed URL

**Attestations** (`/attestations`)
- `GET /attestations?page=1` - List attestations
- `POST /attestations/:id/download` - Get signed URL

**Academic** (`/academic`)
- `GET /academic/poles` - List poles
- `GET /academic/filieres?pole_id=1` - List filières
- `GET /academic/groupes?filiere_id=1` - List groupes
- `GET /academic/modules?filiere_id=1` - List modules
- `GET /academic/affectations` - List assignments

**Schedule** (`/schedule`)
- `GET /schedule/sessions` - List sessions
- `GET /schedule/exams` - List exams

**Reports** (`/reports`)
- `GET /reports/dashboard/:type` - Get KPIs (global|filiere|groupe)
- `POST /reports/export` - Export (pdf|excel)

**System** (`/`)
- `GET /health` - Health check
- `GET /ready` - Readiness probe
- `GET /settings/permissions-matrix` - RBAC matrix

## Authentication Flow

1. **GET** `/sanctum/csrf-cookie` - Get CSRF token (automatic)
2. **POST** `/auth/login` with email + password
3. **GET** `/auth/me` - Verify session (automatic on mount)
4. Store token in `localStorage` under key `mycmc_token`
5. **POST** `/auth/logout` - Clear session

### Axios Instance

All requests are configured with:
- `withCredentials: true` (send cookies)
- Auto-retry on 401 → redirect to `/login`
- 10s timeout
- Automatic CSRF handling

## Authorization

### Role-Based Guards

```tsx
<Route element={<RoleGuard allow={['Admin', 'Direction']} />}>
  <Route path="/reports" element={<ReportsPage />} />
</Route>
```

### useAuth Hook

```tsx
const { user, hasRole, can } = useAuth()

if (hasRole(['Admin'])) {
  // Admin-only UI
}
```

## Components

### Core UI
- `Button` - Primary/secondary/danger variants, sizes (sm/md/lg)
- `Card` - Bordered container with shadow
- `Input` - Form input with validation error display
- `Badge` - Status/role badges with 5 variants
- `Modal` - Accessible dialog
- `Toast` - Notifications (success/error/info/warning)

### Layout
- `AppLayout` - Main shell (sidebar, topbar, footer)
- `Sidebar` - Navigation menu with collapse
- `Topbar` - Header with theme toggle + user menu
- `Breadcrumbs` - Navigation breadcrumbs

### Data
- `DataTable` - Sortable/paginated table with filters
- `LoadingSkeleton` - Animated placeholder
- `EmptyState` - No-data message

## Styling

### Tailwind Classes

All styling uses Tailwind CSS. Common utilities:

```tsx
// Responsive grid
className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"

// Flex with gap
className="flex flex-col gap-2 md:flex-row"

// Dark mode
className="bg-white dark:bg-slate-900"

// Focus ring
className="focus-visible:ring-2 focus-visible:ring-blue-600"
```

### Colors

- **Primary**: `#0b4fd6` (blue) - Main brand color
- **Secondary**: `#6366f1` (indigo)
- **Success**: `#10b981` (green)
- **Warning**: `#f59e0b` (amber)
- **Danger**: `#dc2626` (red)
- **Info**: `#3b82f6` (light blue)

### Dark Mode

Toggle via `ThemeContext`. Automatically applies `dark` class to `<html>` element.

## Forms

### React Hook Form + Zod

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
})
```

## Testing

### Test Structure

```
tests/
├── auth.test.tsx           # Auth flow tests
├── components.test.tsx     # Component tests
├── guards.test.tsx         # Route guard tests
└── pages.test.tsx          # Page rendering tests
```

### Example Test

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoginPage } from '../src/pages/LoginPage'

describe('LoginPage', () => {
  it('should render login form', () => {
    render(<LoginPage />)
    expect(screen.getByRole('button', { name: /connexion/i })).toBeInTheDocument()
  })
})
```

## Performance

- **Code Splitting**: Lazy-loaded pages (Suspense)
- **Tree-Shaking**: All dependencies support it
- **Caching**: React Query with 30s staleTime
- **Images**: Optimized SVGs in `public/`
- **Bundle**: ~150KB gzipped (core app)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Mobile)

## Deployment

### Vercel / Netlify

```bash
npm run build
# Deploy `dist/` folder
```

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json .
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Variables

Ensure these are set in production:
- `VITE_API_BASE_URL` - Backend API URL
- `VITE_ENV` - `production`

## Troubleshooting

### CORS Issues
Ensure backend has CORS configured for `http://localhost:5173` (dev) or your frontend domain.

### 401 Redirect Loop
- Clear `localStorage` and `mycmc_token`
- Check backend `/auth/login` response
- Verify `withCredentials: true` in axios config

### Dark Mode Not Working
- Check ThemeContext provider in `main.tsx`
- Verify `dark` class on `<html>` element
- Clear browser cache

### Tests Failing
```bash
npm run test -- --reporter=verbose
```

## Roadmap

- [ ] File upload drag-and-drop
- [ ] Real-time notifications (WebSocket)
- [ ] Offline mode (Service Workers)
- [ ] Email templates for notifications
- [ ] Advanced analytics dashboard
- [ ] Storybook component library

## Support

For issues or questions:
1. Check backend `/health` endpoint
2. Review browser console for errors
3. Inspect network tab for API failures
4. Check `.env.local` configuration

## License

MyCMC © réseau des centres CMC (OFPPT)
