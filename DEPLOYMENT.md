# 🚀 Guide de déploiement MyCMC

## Prérequis
- Docker & Docker Compose
- Git
- Node.js 18+ (pour le développement)
- PHP 8.3 (optionnel, pour développement local)

## 1. Clonage du repo
```bash
git clone https://github.com/VOTRE_USERNAME/MyCMC.git
cd MyCMC
```

## 2. Configuration de l'environnement
```bash
# Copier le fichier d'exemple
cp .env.example .env

# Générer la clé d'application Laravel
make key
# ou
php artisan key:generate
```

## 3. Configuration de la base de données
```bash
# Démarrer PostgreSQL
make postgres
# ou
docker-compose up -d postgres

# Attendre que la DB soit prête, puis migrer
make migrate
make seed
```

## 4. Installation des dépendances
```bash
# Backend (Composer)
make composer-install
# ou
composer install

# Frontend (npm)
cd frontend && npm install
```

## 5. Build et démarrage
```bash
# Build des assets frontend
cd frontend && npm run build

# Démarrage complet (backend + frontend)
make up
# ou
docker-compose up -d
```

## 6. Accès à l'application
- **Frontend**: http://localhost:8090
- **API**: http://localhost:8090/api/v1
- **Adminer** (DB): http://localhost:8091
- **MailHog** (emails): http://localhost:8025

## 7. Comptes de test
- **Admin**: admin@cmc.local / password
- **Direction**: direction@cmc.local / password
- **Formateur**: formateur@cmc.local / password
- **Stagiaire**: stagiaire1@cmc.local / password

## Commandes utiles
```bash
# Logs
make logs
docker-compose logs -f

# Tests
make test
make test-frontend

# Reset complet
make reset

# Arrêt
make down
docker-compose down
```

## Variables d'environnement importantes
```bash
# Base de données
DB_CONNECTION=pgsql
DB_HOST=pgbouncer
DB_PORT=6432
DB_DATABASE=mycmc
DB_USERNAME=mycmc
DB_PASSWORD=password

# Application
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8090

# Frontend (dans frontend/.env)
VITE_API_BASE_URL=http://localhost:8090/api/v1
```

## Sécurité en production
- Changer tous les mots de passe par défaut
- Configurer HTTPS
- Utiliser des variables d'environnement sécurisées
- Configurer Sentry pour les erreurs
- Activer les backups automatiques

## Support
📖 Documentation: `docs/PLATFORM_OVERVIEW.md`
🐛 Issues: Créer une issue sur GitHub
💬 Discussions: Utiliser les GitHub Discussions