---
title: "MyCMC – My Way"
subtitle: "Rapport PFE / Final Year Project Report"
author: "[Votre Nom / Your Name]"
date: "Annee universitaire 2025/2026"
toc: true
toc-title: "Sommaire / Table of Contents"
header-includes:
  - \usepackage{fancyhdr}
  - \pagestyle{fancy}
  - \fancyhf{}
  - \lhead{MyCMC – My Way}
  - \rhead{PFE Report}
  - \cfoot{\thepage}
---

![CMC Logo](../frontend/public/cmc-logo.svg){ width=160px }

\newpage

## Resume (FR)
MyCMC est une plateforme complete de gestion academique pour le **reseau national des centres CMC** (OFPPT).  
Elle centralise le referentiel academique, les absences, les notes, les PV, les documents, les annonces, les tickets et les attestations.  
Le systeme est securise (RBAC, policies, URLs signees), auditable, et deployable via Docker.

## Abstract (EN)
MyCMC is a full‑stack academic management platform for the **national CMC centre network** (OFPPT).  
It centralizes academic reference data, attendance, grades, PV reports, documents, announcements, tickets, and attestations.  
The system is secure (RBAC, policies, signed URLs), auditable, and Docker‑deployable.

\newpage

## 1. Introduction (FR)
CMC a besoin d’un outil unique pour gerer ses processus academiques et administratifs.

## 1. Introduction (EN)
CMC requires a unified tool to manage academic and administrative processes.

---

## 2. Analyse des besoins (FR)
- Authentification + RBAC  
- Referentiel academique  
- Absences, notes, PV  
- Documents, annonces  
- Tickets + SLA  
- Attestations  

## 2. Requirements Analysis (EN)
- Authentication + RBAC  
- Academic reference  
- Attendance, grades, PV  
- Documents, announcements  
- Tickets + SLA  
- Attestations  

---

## 3. Conception (FR)
Architecture: Laravel 11 API + PostgreSQL 15 + React/Vite + Docker.

## 3. Design (EN)
Architecture: Laravel 11 API + PostgreSQL 15 + React/Vite + Docker.

---

## 4. Realisation (FR)
Modules backend et frontend finalises, workflows complets, securite renforcee.

## 4. Implementation (EN)
Backend and frontend modules completed, workflows finalized, security hardened.

---

## 5. Tests (FR)
47 tests backend, 12 tests frontend.

## 5. Testing (EN)
47 backend tests, 12 frontend tests.

---

## 6. Deploiement / Deployment
```
docker compose up -d --build
```

---

## 7. Conclusion (FR)
Plateforme operationnelle, evolutive, et prete pour usage institutionnel.

## 7. Conclusion (EN)
Operational, scalable platform ready for institutional use.
