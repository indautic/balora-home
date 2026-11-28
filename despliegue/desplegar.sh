#!/usr/bin/env bash
# Construye y despliega la web y el panel en /opt (propiedad de root, solo lectura para balora).
#
#   despliegue/desplegar.sh [web|admin|todo]        (por defecto: todo)
#
# - Despliega lo que está COMMITEADO en HEAD de cada repo (git archive), no el árbol de trabajo.
# - Compila en /opt/<app>.nuevo con dependencias de desarrollo, ejecuta "npm prune --omit=dev"
#   y deja en /opt solo lo necesario para ejecutar. Los scripts de la web (fetch-leads,
#   purge-leads) se empaquetan a JS en dist/ para no depender de tsx en producción.
# - Cambia de versión con un renombrado y, si el servicio no responde, VUELVE a la anterior.
# - Idempotente. Se ejecuta como un usuario normal con sudo (no como root).
# Variables: SRC_WEB, SRC_ADMIN (rutas de los repos), NODE_OPTIONS.
set -euo pipefail

[ "$(id -u)" -ne 0 ] || { echo "Ejecútalo como tu usuario (usa sudo por dentro), no como root." >&2; exit 1; }
sudo -n true 2>/dev/null || { echo "Hace falta sudo sin contraseña para este usuario." >&2; exit 1; }

SRC_WEB="${SRC_WEB:-$HOME/src/balora-home}"
SRC_ADMIN="${SRC_ADMIN:-$HOME/src/balora-home-admin}"
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=1536}"
export NEXT_TELEMETRY_DISABLED=1
DATA=/var/lib/balora-home
WHAT="${1:-todo}"

log() { printf '\n==> %s\n' "$*"; }

deploy_app() {
  local name="$1" src="$2" unit="$3" port="$4" health="$5" cache="$6" extra_build="${7:-}"
  local final="/opt/$name" stage="/opt/$name.nuevo" old="/opt/$name.anterior"

  log "$name: commit $(git -C "$src" rev-parse --short HEAD) ($(git -C "$src" branch --show-current))"
  if [ -n "$(git -C "$src" status --porcelain)" ]; then
    echo "AVISO: hay cambios sin commitear en $src; NO se despliegan (solo HEAD)." >&2
  fi

  sudo rm -rf "$stage"
  sudo install -d -o "$USER" -g "$(id -gn)" -m 0755 "$stage"
  git -C "$src" archive HEAD | tar -x -C "$stage"

  (
    cd "$stage"
    log "$name: npm ci + build"
    npm ci --no-audit --no-fund
    BALORA_DATA_DIR="$stage/.datos-build" npm run build
    [ -n "$extra_build" ] && npm run "$extra_build"
    log "$name: quitando dependencias de desarrollo"
    npm prune --omit=dev --no-audit --no-fund
    rm -rf .datos-build .next/cache node_modules/.cache
  )

  # Sin typescript (es de desarrollo) Next no puede leer next.config.ts: comprobación explícita.
  sudo install -d -m 0700 -o balora -g balora "$DATA/$cache"
  sudo ln -sfn "$DATA/$cache" "$stage/.next/cache"
  sudo chown -R root:root "$stage"
  sudo chmod -R go-w,a+rX "$stage"

  log "$name: cambio de versión"
  [ -d "$final" ] && { sudo rm -rf "$old"; sudo mv "$final" "$old"; }
  sudo mv "$stage" "$final"
  sudo systemctl enable "$unit.service" >/dev/null 2>&1 || true
  sudo systemctl restart "$unit.service"

  local ok=0
  for _ in $(seq 1 40); do
    if [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$health")" = "200" ]; then ok=1; break; fi
    sleep 1
  done
  if [ "$ok" = 1 ]; then
    echo "$name: responde en 127.0.0.1:$port$health"
    sudo rm -rf "$old"
  else
    echo "ERROR: $unit no responde; vuelvo a la versión anterior." >&2
    sudo journalctl -u "$unit" -n 15 --no-pager >&2 || true
    if [ -d "$old" ]; then
      sudo rm -rf "$final.fallida"; sudo mv "$final" "$final.fallida"; sudo mv "$old" "$final"
      sudo systemctl restart "$unit.service" || true
    fi
    exit 1
  fi
}

case "$WHAT" in web|todo|admin) ;; *) echo "Uso: $0 [web|admin|todo]" >&2; exit 1 ;; esac
if [ "$WHAT" = web ] || [ "$WHAT" = todo ]; then
  deploy_app balora-home "$SRC_WEB" balora-web 3000 /robots.txt cache-web build:scripts
fi
if [ "$WHAT" = admin ] || [ "$WHAT" = todo ]; then
  deploy_app balora-home-admin "$SRC_ADMIN" balora-admin 4100 /login cache-admin
fi
log "Hecho. Estado: sudo balora-gestion"
