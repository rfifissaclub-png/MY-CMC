# MyCMC Mobile (Flutter)

Production-ready Flutter app for **MyCMC – My Way** (réseau des centres CMC, OFPPT).

## Prerequisites
- Flutter stable (3.38+)
- Android Studio / Xcode (for device builds)
- Backend running at `http://localhost:8090`

## Quick Start
```bash
cd mobile
flutter pub get
flutter run
```

## Configuration
Copy `.env.example` to `.env` and adjust:
```
API_BASE_URL=http://localhost:8090/api/v1
ENABLE_SENTRY=false
ENABLE_TICKETS=false
APP_NAME=MyCMC
```

## Build APK
```bash
flutter build apk --release
```

## iOS (release)
```bash
flutter build ios --release
```

## Features
- Auth (Bearer tokens via `/auth/mobile/login`)
- Role-based navigation
- Dashboards, announcements, schedule, attendance, grades, documents
- Tickets module (feature-flagged)
- Offline-friendly cache for announcements with retry banner
- Built-in PDF viewer for documents and PVs

## Notes
- Mobile uses `flutter_secure_storage` for tokens
- All API calls use `Authorization: Bearer <token>`
