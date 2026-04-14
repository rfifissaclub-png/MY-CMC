# MyCMC – My Way — PFE Report Template

## Cover Page
- **Project Title:** MyCMC – My Way (réseau national des centres CMC, OFPPT)
- **Student:** [Your Name]
- **Institution:** [Your Institution]
- **Supervisor:** [Supervisor Name]
- **Academic Year:** [YYYY/YYYY]

---

## Abstract
Provide a concise summary of the problem, solution, results, and key technologies.

---

## 1. Introduction
### 1.1 Context
Describe the training center context and the need for a centralized system.

### 1.2 Problem Statement
Explain the issues with existing processes (manual, fragmented data, low traceability).

### 1.3 Objectives
- Build a secure academic management platform
- Provide dashboards and workflows for staff
- Ensure data consistency and auditability

---

## 2. Requirements Analysis
### 2.1 Functional Requirements
- Authentication & RBAC
- Academic reference management
- Attendance workflow
- Grades workflow + PV generation
- Documents & announcements
- Tickets and SLA management
- Dashboards and alerts

### 2.2 Non‑Functional Requirements
- Security (RBAC, signed URLs, rate limiting)
- Performance & scalability
- Reliability & observability
- Dockerized deployment

---

## 3. System Design
### 3.1 Architecture Overview
Explain the architecture: Laravel API + PostgreSQL + Docker + React frontend.

### 3.2 Tech Stack
- Backend: Laravel 11, PostgreSQL 15, Sanctum, Spatie Permission
- Frontend: React + Vite + TypeScript + Tailwind
- Infrastructure: Docker Compose, Nginx, Redis

### 3.3 Database Design
Provide ERD/Schema summary:
- Users, roles, permissions
- Academic reference (poles, filieres, groups, modules, semesters)
- Attendance, grades, documents, tickets, audit logs

---

## 4. Implementation
### 4.1 Backend Modules
Describe key modules and services.

### 4.2 Frontend Modules
Describe UI pages: login, dashboard, users, announcements, tickets, attendance, grades, documents, PVs, attestations.

### 4.3 Security
RBAC, policies, signed URLs, rate limiting, secure uploads.

### 4.4 Observability
Health/ready endpoints, structured logs, audit trail.

---

## 5. Testing & Validation
### 5.1 Backend Tests
Summarize test coverage (feature tests for workflows, security, SLA).

### 5.2 Frontend Tests
Summarize UI tests (guards, tables, downloads).

---

## 6. Deployment
### 6.1 Local Deployment with Docker
Steps: `docker compose up -d --build`

### 6.2 Environment Configuration
Use `.env` & `.env.example`.

---

## 7. Results & Demonstration
Provide screenshots or demo steps:
- Login
- Dashboard metrics
- Attendance validation
- Grades publish + PV download
- Document signed download
- Ticket SLA view

---

## 8. Conclusion & Future Work
Summarize achievements and propose next steps:
- Mobile app
- Advanced analytics
- Multi‑campus support

---

## References
List documentation, libraries, and tools used.

