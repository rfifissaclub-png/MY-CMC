# MyCMC — vue d’ensemble plateforme

Document de référence pour **exploitants**, **intégrateurs** et **direction SI** : périmètre fonctionnel, identité produit et posture de déploiement.

## 1. Positionnement

**MyCMC** est le portail numérique du **réseau national des centres CMC** (dispositif OFPPT). Elle couvre :

- la **vie scolaire et administrative** (référentiel, absences, notes, PV, documents, annonces) ;
- les **échanges structurés** (tickets, SLA) ;
- le **campus** (ressources, réservations, incidents) ;
- la **formation continue** (catalogue, parcours, évaluations) — selon activation des fonctionnalités ;
- le **site public multilingue** (FR / EN / AR) et la **gestion de contenus** (actualités, blocs CMS, médias).

L’objectif est une **expérience institutionnelle homogène** : un stagiaire ou un agent ne doit pas percevoir l’outil comme une démo locale, mais comme un **service officiel** aligné sur la gouvernance du réseau.

## 2. Architecture technique

| Couche | Technologie |
|--------|-------------|
| API | Laravel 11, PostgreSQL, Sanctum, Spatie Permission |
| SPA | React 19, Vite, TypeScript, TanStack Query, Tailwind CSS v4 |
| Mobile (optionnel) | Flutter, consommation des endpoints `auth/mobile/*` |
| Exécution | Docker Compose (Nginx, PHP-FPM, DB, observabilité optionnelle) |

Les **secrets** et **URLs canoniques** (APP_URL, FRONTEND_URL, CORS, mails) doivent être fixés par environnement ; ne pas versionner de `.env` réel.

## 3. Identité & charte dans le code

- **Logo** : `frontend/public/cmc-logo.svg` (remplaçable par le visuel officiel du réseau).
- **Textes produit** : `frontend/src/config/brand.ts` (`shortName`, `organisationName`, `productLine`, `tagline`, contacts).
- **Thème** : couleurs et rayons dans `frontend/src/index.css` (`@theme`, surfaces `.surface-card`, `.stat-tile`, etc.).

Toute personnalisation **centre par centre** (nom local, coordonnées) peut compléter le branding national via **contenus CMS** (blocs publics, page contact) sans fork du code.

## 4. Données de démonstration

Le seeder `DemoDataSeeder` fournit un **jeu cohérent** (utilisateurs, pôle, filière, annonces, actualité publique, ticket, parcours e-learning) avec des libellés **réalistes** et des comptes techniques `@cmc.local` documentés dans le `README.md`.

En **préproduction / production**, désactiver ou remplacer ce seeder par des imports contrôlés (CSV, synchronisation annuaire, etc.).

## 5. Déploiement — contrôle qualité minimal

1. Variables d’environnement alignées (API, mail, stockage médias, Sentry/Telemetry si utilisés).
2. Migrations + politiques de rôles à jour (`RolesPermissionsSeeder`).
3. Build frontend (`npm run build`) servi derrière Nginx sur la **même origine** que l’API ou avec CORS/Sanctom configurés explicitement.
4. Fichiers publics SEO : remplacer les URL `localhost` dans `frontend/public/sitemap.xml` et `robots.txt` par l’**URL canonique** du site.

## 6. Documentation associée

- `README.md` — démarrage, commandes, comptes de test.
- `docs/openapi.yaml` — contrat API.
- `BRANDING.md` — emplacements des actifs et consignes de remplacement du logo.
- `PRIVACY_POLICY.md` / `DATA_RETENTION.md` — cadre conformité (à valider juridiquement avant diffusion publique).

---

*Document maintenu avec le dépôt ; dernière révision alignée sur la ligne éditoriale « réseau CMC / OFPPT ».*
