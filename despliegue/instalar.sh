#!/usr/bin/env bash
# Balora Home — instalador idempotente de la base del servidor (Ubuntu 24.04).
# Sirve para la VM de Proxmox y para un minipc futuro. Se puede ejecutar varias veces.
# Uso:  sudo despliegue/instalar.sh
# Variables opcionales: LAN_CIDR, NODE_MAJOR, SWAP_SIZE, SWAPPINESS
set -euo pipefail

LAN_CIDR="${LAN_CIDR:-192.168.68.0/24}"
NODE_MAJOR="${NODE_MAJOR:-24}"            # LTS activa
SWAP_SIZE="${SWAP_SIZE:-2G}"
SWAPPINESS="${SWAPPINESS:-10}"
# Huella oficial de la clave de firma de NodeSource (se comprueba antes de confiar en ella)
NODESOURCE_FPR="6F71F525282841EEDAF851B42F59B5F99B1BE0B4"

APP_USER="balora"
DATA_DIR="/var/lib/balora-home"
BACKUP_DIR="/var/backups/balora-home"
ENV_FILE="/etc/balora-home.env"

log() { printf '\n==> %s\n' "$*"; }
[ "$(id -u)" -eq 0 ] || { echo "Ejecuta con sudo." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive

log "1/9 Actualizar sistema y paquetes base (solo repos oficiales de Ubuntu)"
apt-get update -qq
apt-get -y -qq full-upgrade
apt-get -y -qq install unattended-upgrades qemu-guest-agent ufw sqlite3 age \
  ca-certificates curl gnupg openssl build-essential python3
systemctl enable --now qemu-guest-agent 2>/dev/null || true

log "2/9 Actualizaciones de seguridad automáticas"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'CONF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
CONF

log "3/9 Node.js ${NODE_MAJOR} desde el repo firmado de NodeSource"
install -d -m 0755 /etc/apt/keyrings
if [ ! -s /etc/apt/keyrings/nodesource.gpg ]; then
  tmp="$(mktemp -d)"
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key -o "$tmp/key.asc"
  got="$(gpg --show-keys --with-colons "$tmp/key.asc" | awk -F: '/^fpr/ {print $10; exit}')"
  if [ "$got" != "$NODESOURCE_FPR" ]; then
    echo "¡La huella de la clave de NodeSource no coincide! esperada=$NODESOURCE_FPR recibida=$got" >&2
    rm -rf "$tmp"; exit 1
  fi
  gpg --dearmor < "$tmp/key.asc" > /etc/apt/keyrings/nodesource.gpg
  chmod 0644 /etc/apt/keyrings/nodesource.gpg
  rm -rf "$tmp"
fi
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_${NODE_MAJOR}.x nodistro main" \
  > /etc/apt/sources.list.d/nodesource.list
apt-get update -qq
apt-get -y -qq install nodejs

log "4/9 Usuario de sistema, carpetas y permisos"
if ! id "$APP_USER" >/dev/null 2>&1; then
  useradd --system --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin "$APP_USER"
fi
# Código: propiedad de root, solo lectura para balora
for d in /opt/balora-home /opt/balora-home-admin; do
  install -d -m 0755 -o root -g root "$d"
done
# Datos: solo balora
install -d -m 0700 -o "$APP_USER" -g "$APP_USER" "$DATA_DIR" "$DATA_DIR/uploads"
# Copias: solo root
install -d -m 0700 -o root -g root "$BACKUP_DIR"
# Archivo de entorno (secretos): root, 600
if [ ! -e "$ENV_FILE" ]; then install -m 0600 -o root -g root /dev/null "$ENV_FILE"; fi
chown root:root "$ENV_FILE"; chmod 0600 "$ENV_FILE"
grep -q '^BALORA_DATA_DIR=' "$ENV_FILE" || echo "BALORA_DATA_DIR=$DATA_DIR" >> "$ENV_FILE"
# ADMIN_API_KEY: se genera aquí, directamente en el archivo, sin mostrarla
if ! grep -q '^ADMIN_API_KEY=.' "$ENV_FILE"; then
  sed -i '/^ADMIN_API_KEY=/d' "$ENV_FILE"
  printf 'ADMIN_API_KEY=%s\n' "$(openssl rand -hex 32)" >> "$ENV_FILE"
fi

# Atajos de administración (balora-clave-*, etc.): root, solo ejecutables con sudo
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -d "$SCRIPT_DIR/bin" ]; then
  for f in "$SCRIPT_DIR"/bin/*; do
    [ -f "$f" ] && install -m 0755 -o root -g root "$f" "/usr/local/sbin/$(basename "$f")"
  done
fi

# Unidades de systemd (web, panel, leads, purga, copia). balora-leads.timer NO se activa aquí:
# lo activa "sudo balora-clave-imap" cuando José pone la contraseña de Gmail.
if [ -d "$SCRIPT_DIR/systemd" ]; then
  for f in "$SCRIPT_DIR"/systemd/*; do
    install -m 0644 -o root -g root "$f" "/etc/systemd/system/$(basename "$f")"
  done
  systemctl daemon-reload
  systemctl enable balora-web.service balora-admin.service balora-purga.timer balora-copia.timer >/dev/null 2>&1 || true
  systemctl start balora-purga.timer balora-copia.timer
fi

log "5/9 Swap ${SWAP_SIZE} y swappiness=${SWAPPINESS}"
if ! swapon --show=NAME --noheadings | grep -qx /swapfile; then
  if [ ! -e /swapfile ]; then
    fallocate -l "$SWAP_SIZE" /swapfile
    chmod 0600 /swapfile
    mkswap /swapfile >/dev/null
  fi
  chmod 0600 /swapfile
  swapon /swapfile
fi
grep -qE '^/swapfile\s' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
echo "vm.swappiness=${SWAPPINESS}" > /etc/sysctl.d/99-balora.conf
sysctl -q -p /etc/sysctl.d/99-balora.conf

log "6/9 SSH: solo claves, sin root, sin contraseña"
cat > /etc/ssh/sshd_config.d/10-balora.conf <<'CONF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
CONF
chmod 0644 /etc/ssh/sshd_config.d/10-balora.conf
sshd -t
systemctl reload ssh

log "7/9 Cortafuegos UFW"
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw allow from "$LAN_CIDR" to any port 22 proto tcp comment 'ssh LAN' >/dev/null
ufw allow in on tailscale0 to any port 22 proto tcp comment 'ssh tailnet' >/dev/null
ufw --force enable >/dev/null

log "8/9 Tailscale: netfilter-mode=nodivert (si no, se salta UFW)"
if command -v tailscale >/dev/null 2>&1; then
  tailscale set --netfilter-mode=nodivert || echo "AVISO: no se pudo aplicar nodivert; repetir cuando Tailscale esté conectado." >&2
else
  echo "AVISO: Tailscale no instalado; nodivert pendiente." >&2
fi

log "9/9 Resumen"
node -v; npm -v
ufw status verbose | sed -n '1,12p'
swapon --show
[ -e /var/run/reboot-required ] && echo "NOTA: hay un reinicio pendiente (kernel/librerías)." || true
echo "Listo."
