# MyCMC – My Way — PFE Report (Prefilled)

## Cover Page
- **Project Title:** MyCMC – My Way (réseau national des centres CMC, OFPPT)
- **Student:** [Your Name]
- **Institution:** [Your Institution]
- **Supervisor:** [Supervisor Name]
- **Academic Year:** 2025/2026

---

## Abstract
MyCMC is a full‑stack academic management platform for the **national CMC centre network** (OFPPT).
The solution centralizes academic reference data, attendance, grades, documents, announcements, tickets, and attestations, with secure RBAC‑based access, audit trails, and structured observability.
The system is built with Laravel 11 + PostgreSQL + Docker, and a modern React/Vite frontend.

---

## 1. Introduction
### 1.1 Context
CMC requires a centralized system to manage academic data, workflows, and communication between roles (Admin, Direction, Chef de pôle, Formateur, Stagiaire).

### 1.2 Problem Statement
Manual processes create inconsistent data, low traceability, and slow administrative workflows.

### 1.3 Objectives
- Provide a secure, role‑based API for all academic operations.
- Offer a modern dashboard UI for daily usage and supervision.
- Ensure auditability, data integrity, and operational reliability.

---

## 2. Requirements Analysis
### 2.1 Functional Requirements
- Authentication + RBAC (Sanctum + Spatie Permission)
- Academic reference management (poles, filieres, groups, modules, semesters)
- Attendance workflow (submit → validate → justify)
- Grades workflow (validate → publish → lock + PV)
- Documents & announcements
- Tickets with SLA, comments, transitions
- Attestation generation/upload + signed download
- Dashboards + alerts

### 2.2 Non‑Functional Requirements
- Strong data consistency (FK, uniques, constraints)
- Security (policies, signed URLs, rate limiting)
- Observability (health/ready, structured logs)
- Dockerized deployment for reproducibility

---

## 3. System Design
### 3.1 Architecture Overview
- Backend: Laravel 11 API (services, policies, validation)
- Database: PostgreSQL 15 with normalized schema
- Frontend: React + Vite + TypeScript
- Infrastructure: Docker Compose + Nginx + Redis

### 3.2 Tech Stack
**Backend:** Laravel 11, Sanctum, Spatie Permission, DomPDF, Laravel Excel
**Frontend:** React, Vite, Tailwind, React Query, Axios
**Infra:** Docker Compose, PostgreSQL 15, Redis

### 3.3 Database Design
Core entities:
- Users, roles, permissions
- Academic structures: poles, filieres, groups, modules, semesters, assignments
- Attendance records + justifications
- Assessments, grades, PVs
- Documents + announcements
- Tickets + SLA + history
- Attestations + templates
- Audit logs + alerts

---

## 4. Implementation
### 4.1 Backend Modules
- AuthService / UserService / AttendanceService / GradesService / TicketService
- Policies for all protected resources
- Signed downloads for private documents/PVs/attestations
- Cron‑based alerts and SLA checks

### 4.2 Frontend Modules
- Login + session handling
- Dashboard
- Users management
- Announcements (read + stats)
- Attendance workflow
- Grades + PV + module detail
- Documents (upload + signed download)
- Tickets (list/create/transition)
- Attestations (generate/issue/upload)

### 4.3 Security
- RBAC using Spatie Permission
- Policies to prevent IDOR
- Signed URLs for sensitive downloads
- Rate limiting on auth endpoints

### 4.4 Observability
- `/api/v1/health` and `/api/v1/ready`
- Structured logs and audit trail

---

## 5. Testing & Validation
### 5.1 Backend Tests
- 47 feature + unit tests (192 assertions)
- Coverage: workflows, RBAC, SLA, signed downloads

### 5.2 Frontend Tests
- 12 tests (guards, tables, downloads)

---

## 6. Deployment
### 6.1 Local Deployment (Docker)
```
docker compose up -d --build
```

### 6.2 Environment
Use `.env` and `.env.example`.

---

## 7. Results & Demonstration
### Demo flow
1) Login  
2) Dashboard overview  
3) Users list  
4) Announcements + read stats  
5) Attendance validation  
6) Grades publish + PV download  
7) Documents upload + signed download  
8) Tickets SLA + transitions  
9) Attestations generate/upload + download  

---

## 8. Conclusion & Future Work
- Mobile app
- Advanced analytics
- Multi‑campus support

---

## References
- Laravel 11 documentation
- PostgreSQL 15 documentation
- Docker documentation
- React & Vite documentation
