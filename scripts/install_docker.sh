#!/usr/bin/env bash
# Installe Docker Engine et Docker Compose v2 (paquets Ubuntu/Debian).
# Usage : bash scripts/install_docker.sh   (le script ré-invoke avec sudo si besoin)
set -euo pipefail

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  exec sudo bash "$0" "$@"
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y docker.io docker-compose-v2

systemctl enable docker --now

if [[ -n "${SUDO_USER:-}" ]]; then
  usermod -aG docker "$SUDO_USER"
  echo "OK : l'utilisateur '$SUDO_USER' a été ajouté au groupe 'docker'."
  echo ""
  echo "IMPORTANT — sans ça, 'docker compose' affiche 'permission denied' sur le socket :"
  echo "  • Ferme ce terminal et ouvre-en un nouveau, OU"
  echo "  • Dans ce terminal : newgrp docker"
  echo "  • Ou une fois : sg docker -c 'cd $(pwd) && docker compose up -d --build'"
  echo "  • Provisoire : sudo docker compose ..."
else
  echo "Ajoute ton utilisateur au groupe docker : sudo usermod -aG docker \$USER"
fi

docker --version
docker compose version
