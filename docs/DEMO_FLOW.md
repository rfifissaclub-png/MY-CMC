# MyCMC — Demo Flow (10–12 min)

## Pre‑demo setup
- `docker compose up -d --build`
- Open frontend: http://localhost:5173
- Admin credentials: admin@cmc.local / password

## Demo Script
1) **Login**
   - Show role‑based landing.

2) **Dashboard**
   - Highlight summary metrics.

3) **Users**
   - Filters, pagination, roles.

4) **Announcements**
   - Create/publish + read stats.

5) **Attendance**
   - Submit → validate → justify.

6) **Grades & PV**
   - Publish grades, download PV (signed URL).

7) **Documents**
   - Upload + download (signed URL).

8) **Tickets**
   - SLA, status transitions, comments.

9) **Attestations**
   - Generate/Upload + issue + download.

10) **Health/Ready**
   - `/api/v1/health` and `/api/v1/ready`

## Closing
- Emphasize security (RBAC, signed URLs), auditability, and Dockerized deployment.
