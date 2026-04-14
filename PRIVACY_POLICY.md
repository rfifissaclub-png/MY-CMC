# Privacy Policy (MyCMC)

## Purpose
**MyCMC** (plateforme du réseau des centres CMC) processes educational and administrative data to manage training programs, attendance, grades, and support requests across authorised centres.

## Data Categories
- Identity: name, email, phone
- Academic: group, filiere, attendance, grades
- Operations: tickets, announcements, audit logs

## Access Control
- Access is role-based (RBAC) and enforced by backend policies.
- Sensitive downloads require signed URLs.
- Actions are logged in `audit_logs`.

## User Rights
- Access, correction, and deactivation requests must be handled by Admin.
- Export requests are fulfilled via reports endpoints.

## Security Measures
- Password hashing, rate limiting, audited access.
- No public access to private files.
- Daily backups and retention policy.
