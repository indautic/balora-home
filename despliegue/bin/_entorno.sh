# Funciones comunes de los scripts balora-clave-* (se instala junto a ellos, no es un comando).
ENV_FILE="${BALORA_ENV_FILE:-/etc/balora-home.env}"

necesita_root() { [ "$(id -u)" -eq 0 ] || { echo "Ejecuta con sudo." >&2; exit 1; }; [ -f "$ENV_FILE" ] || { echo "No existe $ENV_FILE (ejecuta antes despliegue/instalar.sh)." >&2; exit 1; }; }

# poner_entorno CLAVE VALOR  → reemplaza o añade CLAVE=VALOR conservando propietario y modo 600.
# (Función de bash: el valor no aparece en la lista de procesos.)
poner_entorno() {
  local key="$1" value="$2" tmp
  tmp="$(mktemp "${ENV_FILE}.XXXXXX")"
  chmod 600 "$tmp"
  grep -vE "^${key}=" "$ENV_FILE" > "$tmp" || true
  printf '%s=%s\n' "$key" "$value" >> "$tmp"
  chown --reference="$ENV_FILE" "$tmp"
  mv "$tmp" "$ENV_FILE"
}
