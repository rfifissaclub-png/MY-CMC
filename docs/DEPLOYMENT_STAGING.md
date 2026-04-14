# Staging Deployment

## Prerequisites
- Docker Engine + Docker Compose
- Domain: `staging.mycmc.local` (or your staging domain)
- DNS pointing to the server

## Files to configure
- `.env` (based on `.env.staging.example`)
- `docker-compose.staging.yml`

## Run
```bash
docker compose -f docker-compose.yml -f docker-compose.staging.yml up -d --build
```

## Verify
```bash
docker compose ps
curl -s https://staging.mycmc.local/api/v1/health
```

## Logs
```bash
docker compose logs -f --tail=120 app
```

