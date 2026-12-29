#!/bin/sh
# O argumento normal é uma referência temporária, sem permissão de login.
set -eu
cd "$(dirname "$0")"
docker compose exec -T painel node --disable-warning=ExperimentalWarning server/approve.mjs "${1:-}"
