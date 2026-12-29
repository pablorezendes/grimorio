#!/bin/sh
# Atualiza apenas o serviço deste projeto, sem parar o Traefik.
set -eu
cd "$(dirname "$0")"
docker network inspect proxy >/dev/null
docker compose config --quiet
docker compose up -d --build --wait grimorio-tarotdajhu
docker compose exec -T grimorio-tarotdajhu nginx -t
docker compose exec -T grimorio-tarotdajhu test -s /usr/share/nginx/grimorio/amostra.pdf
docker compose ps grimorio-tarotdajhu
