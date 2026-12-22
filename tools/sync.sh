#!/bin/sh
# Переносить нову версію гри з теки проєкту в репозиторій: tools/sync.sh /шлях/до/socks-game
set -e
from="${1:?вкажи теку socks-game}"
cd "$(dirname "$0")/.."
for f in $(node tools/build.mjs --list); do cp "$from/src/$f" "game/src/$f"; done
for d in face tiles music; do rm -rf "game/$d"; mkdir -p "game/$d"; cp "$from/$d"/* "game/$d/"; done
node tools/build.mjs
