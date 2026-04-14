# Production Deployment

## Prerequisites
- Docker Engine + Docker Compose
- Domain: `mycmc.local` (replace with your real domain)
- Valid TLS certificates in `docker/nginx/certs/`:
  - `fullchain.pem`
  - `privkey.pem`

## Files to configure
- `.env` (based on `.env.production.example`)
- `docker-compose.prod.yml`
- `docker/nginx/prod.conf`

## Run
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Verify
```bash
curl -s https://your-domain/api/v1/health
curl -s https://your-domain/api/v1/ready
```

## Rollback
1) Restore the previous container images.
2) Restore database if needed: `make restore-db FILE=...`

