#!/usr/bin/env bash
# Lance la stack MyCMC avec Docker Compose.
# Si tu vois "permission denied" sur docker.sock : ouvre un NOUVEAU terminal,
# ou exécute une fois : newgrp docker
# Alternative : sg docker -c "bash scripts/compose-up.sh"
set -euo pipefail
cd "$(dirname "$0")/.."

if ! docker info >/dev/null 2>&1; then
  echo "Impossible de parler au démon Docker (souvent: droits sur le socket)."
  echo ""
  echo "Solutions :"
  echo "  1) Nouveau terminal (recommandé après ajout au groupe docker)"
  echo "  2) Dans ce terminal : newgrp docker"
  echo "  3) Une seule commande : sg docker -c 'cd $(pwd) && docker compose up -d --build'"
  echo "  4) Provisoire : sudo docker compose up -d --build"
  exit 1
fi

exec docker compose up -d --build "$@"
