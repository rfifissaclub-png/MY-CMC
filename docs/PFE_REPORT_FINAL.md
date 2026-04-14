# MyCMC – My Way

![CMC Logo](../frontend/public/cmc-logo.svg){ width=180px }

## Rapport PFE — Version Finale

**Etudiant :** [Votre Nom]  
**Etablissement :** [Votre Etablissement]  
**Encadrant :** [Nom Encadrant]  
**Annee universitaire :** 2025/2026  

\newpage

## Resume
MyCMC est une plateforme complete de gestion academique pour le **reseau national des centres CMC** (OFPPT).  
Elle centralise le referentiel academique, les absences, les notes, les PV, les documents, les annonces, les tickets et les attestations.  
Le systeme est securise (RBAC, policies, URLs signees), auditable, et deployable via Docker.

\newpage

## 1. Introduction
### 1.1 Contexte
CMC a besoin d’un outil unique pour gerer ses processus academiques et administratifs.

### 1.2 Problematique
Les procedures manuelles creent des incoherences, des pertes de temps et un manque de traçabilite.

### 1.3 Objectifs
- Centraliser les donnees et workflows
- Offrir une experience simple aux differents roles
- Garantir securite et auditabilite

---

## 2. Analyse des besoins
### 2.1 Besoins fonctionnels
- Authentification + RBAC
- Gestion du referentiel (poles, filieres, groupes, modules)
- Absences (workflow complet)
- Notes + PV
- Documents + annonces
- Tickets + SLA
- Attestations (generation + upload)

### 2.2 Besoins non fonctionnels
- Securite et integrite des donnees
- Performance et scalabilite
- Observabilite (health/ready, logs)
- Deploiement reproductible via Docker

---

## 3. Conception
### 3.1 Architecture globale
- Backend Laravel 11 (API REST)
- PostgreSQL 15 (schema normalise)
- Frontend React/Vite
- Docker Compose (app/nginx/db/queue/scheduler/redis/frontend)

### 3.2 Pile technologique
- Laravel 11, Sanctum, Spatie Permission
- React + Vite + TypeScript + Tailwind
- Docker, Nginx, Redis, PostgreSQL

---

## 4. Realisation
### 4.1 Backend
- Services transactionnels
- Policies et RBAC strict
- Exports PDF / Excel
- Audit trail

### 4.2 Frontend
- Login + Dashboard
- Utilisateurs, annonces, tickets
- Absences, notes, PV, documents
- Attestations (generate / upload / download)

### 4.3 Securite
- URLs signees
- Rate limit sur endpoints sensibles
- Policies anti‑IDOR

---

## 5. Tests et validation
- 47 tests backend passes (192 assertions)
- 12 tests frontend passes

---

## 6. Deploiement
```
docker compose up -d --build
```

---

## 7. Conclusion et perspectives
- Application operationnelle pour un usage institutionnel
- Evolutions possibles : mobile, analytics avance, multi‑campus
