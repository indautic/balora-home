# Balora Home

Web de Balora Home, inmobiliaria boutique en Sant Cugat del Vallès. Next.js
(App Router) + Tailwind CSS.

Este repo es **solo la web pública** más una API interna
(`/api/admin/**`). La gestión (propiedades, leads, reseñas, ajustes) vive
en un proyecto aparte, [`balora-home-admin`](../balora-home-admin), que **no se
publica en internet**: escucha solo en `127.0.0.1:4100` dentro del servidor y se
abre desde la tailnet con Tailscale Serve. La API solo responde a peticiones
que llegan por el bucle local (`Host: 127.0.0.1:3000`, sin cabeceras de
Cloudflare); desde fuera, `/api/admin/**` devuelve 404. Así los datos de los
leads (nombre y teléfono de terceros) no pasan por ningún sitio público.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # rellena ADMIN_API_KEY (y las de IMAP si quieres probar leads)
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para la web pública.

`ADMIN_API_KEY` puede generarse con `openssl rand -hex 32` — debe coincidir
con la que se configure en `balora-home-admin`.

## API interna (`/api/admin/**`)

Rutas usadas exclusivamente por `balora-home-admin`, nunca por el
navegador de un visitante. Cada una exige la cabecera
`Authorization: Bearer <ADMIN_API_KEY>` (comprobada en
[`lib/api-auth.ts`](lib/api-auth.ts) con comparación a tiempo constante,
igual que antes se comprobaba la contraseña del panel) — sin ella,
devuelven 401. Cubre propiedades y sus fotos, leads y reseñas/ajustes;
la lógica de negocio sigue siendo la misma de siempre
(`lib/properties.ts`, `lib/leads.ts`, `lib/reviews.ts`, `lib/settings.ts`,
`lib/upload.ts`), solo cambia cómo se invoca.

Los datos (base SQLite `balora.db` y fotos en `uploads/`) viven en la carpeta
`BALORA_DATA_DIR` (por defecto `./data` en desarrollo; en el servidor,
`/var/lib/balora-home`). Las fotos se sirven desde `/uploads/...` con un
route handler (`app/uploads/[...ruta]/route.ts`), no desde `public/`. Ninguna de las dos carpetas está en git — son datos que
vive el propio servidor, no código fuente.

## Retención de leads

`npm run purge-leads` borra los leads con más de `LEADS_RETENCION_DIAS` días (por
defecto 365; entero entre 30 y 3650) y solo imprime cuántos. Está pensado para un
timer diario de systemd. Un lead concreto se borra al momento desde el panel
(derecho de supresión).

## Contraseña del panel

`sudo balora-clave-admin` (ver `despliegue/bin/`): pide la contraseña dos veces sin
mostrarla, guarda su hash scrypt en `/etc/balora-home.env` y cierra todas las sesiones.

## Leads de idealista

Cuando alguien escribe a través de idealista interesándose por un
inmueble, la agencia recibe un correo de `reply@idealista.com` con nombre,
teléfono y mensaje. `npm run fetch-leads` revisa ese buzón por IMAP, extrae
esos datos y los guarda en la base de datos (tabla `leads`) para que
`balora-home-admin` los muestre resumidos — sin que haga falta entrar a
Gmail. Es de solo lectura: no marca correos como leídos ni cambia nada del
buzón. Este script sigue corriendo aquí, en el servidor de producción —
no pasa por la API ni por la app admin, escribe directo en la base de
datos porque ya vive en la misma máquina.

Configuración (variables en `.env.local` / `.env` de producción, ver
`.env.example`):

- `IMAP_HOST` (por defecto `imap.gmail.com`)
- `IMAP_USER` — la dirección del buzón (p. ej. `info@balancehome.com`)
- `IMAP_APP_PASSWORD` — una **contraseña de aplicación** de Google (Cuenta
  de Google → Seguridad → Verificación en 2 pasos → Contraseñas de
  aplicaciones), no la contraseña normal de la cuenta. Requiere tener la
  verificación en 2 pasos activada.

Para probar sin escribir nada en la base de datos:

```bash
npm run fetch-leads -- --dry-run
```

En producción, este script no corre solo: hay que darlo de alta como tarea
periódica (por ejemplo cron en la VM, cada 5-10 minutos):

```
*/5 * * * * cd /ruta/a/balora-home && npm run fetch-leads >> logs/fetch-leads.log 2>&1
```

El parser (`lib/parse-idealista-lead.ts`) se puede verificar de forma
aislada, sin credenciales de correo, contra un correo real de ejemplo:

```bash
npm run verify-parser
```

## Contenido inicial

Las 6 propiedades con las que arranca la web son las que la agencia (listada
en idealista como "Balance Home", nombre previo a Balora Home) tenía
publicadas en idealista en septiembre de 2026. Sirven de contenido real de
partida y se pueden editar o borrar desde `balora-home-admin` en cuanto el
propietario quiera actualizarlas.

## Subagentes del proyecto

En `.claude/agents/` hay cuatro subagentes de Claude Code específicos de este
repo, invocables por nombre o automáticamente cuando la tarea encaja:

- **diseno-marca** — revisa/aplica cambios visuales manteniendo la paleta,
  tipografía y tono de marca; verifica en el navegador (desktop y móvil).
- **seguridad-revision** — revisión de seguridad antes de desplegar (auth,
  subida de archivos, Server Actions, SQL) y checklist de build/lint/audit.
- **seo-contenido** — metadata, Open Graph, datos estructurados y calidad
  del copy, sin inventar cifras que no vengan del cliente.
- **sync-idealista** — compara el catálogo real de idealista con la base de
  datos local y reporta altas/bajas/cambios de precio, sin escribir nunca en
  la base de datos por su cuenta.

Cada uno lee y actualiza su propia memoria en `docs/conocimiento/`, más un
archivo compartido (`docs/conocimiento/_compartido.md`) con gotchas y
decisiones que le sirven a más de uno.

## Despliegue

Esta web **no es estática**: guarda datos en SQLite y fotos en disco, así
que necesita un servidor Node.js con almacenamiento persistente (no vale un
hosting estático ni, sin configuración adicional, un entorno serverless con
sistema de archivos efímero como el Vercel gratuito por defecto).

Encaja bien con:

- Un VPS o VM propia (`npm run build && npm start`, detrás de nginx/Caddy
  con HTTPS) — por ejemplo una VM del propio Proxmox.
- Render, Railway o similar con un disco persistente montado en
  `data/` y `public/uploads/`.

Variables de entorno necesarias en producción: `ADMIN_API_KEY` (usa un
valor distinto al de desarrollo, y configura el mismo valor en
`balora-home-admin`). Si se activan los leads de idealista, añade también
`IMAP_HOST`, `IMAP_USER` e `IMAP_APP_PASSWORD`, y da de alta la tarea
periódica de `npm run fetch-leads` (ver sección "Leads de idealista").

## Pendiente antes de publicar

- El dominio `balorahome.com` está ocupado por un negocio sin relación
  (tienda de artículos de hogar) — hay que decidir un dominio alternativo.
- El formulario de contacto abre el cliente de correo del visitante
  (`mailto:`) porque no hay ningún servicio de envío de emails configurado
  todavía. Si se quiere que los mensajes lleguen directamente a una bandeja
  de entrada, hace falta contratar un proveedor (p. ej. Resend) y añadir su
  API key como variable de entorno — decisión y credencial que le
  corresponden al propietario del negocio, no algo que deba rellenar yo.

## Despliegue en el servidor (VM de Proxmox o minipc)

```bash
sudo despliegue/instalar.sh      # base: usuario, carpetas, UFW, SSH, swap, Node, unidades de systemd, scripts
despliegue/desplegar.sh          # compila lo que hay en HEAD y lo instala en /opt (web y panel); con "web" o "admin" solo uno
sudo balora-gestion              # estado, cuentas y últimos logs
```

`desplegar.sh` construye en `/opt/<app>.nuevo` con dependencias de desarrollo, ejecuta
`npm prune --omit=dev`, empaqueta `fetch-leads` y `purge-leads` a JS (`dist/*.mjs`, con esbuild,
que ya viene como dependencia transitiva de `tsx`; no se añade ningún paquete) y cambia de versión
con un renombrado. Si el servicio no responde tras el cambio, vuelve a la versión anterior.
En `/opt` el código es de root y solo de lectura para `balora`; la caché de Next
(`.next/cache`) es un enlace a `/var/lib/balora-home/cache-*`.

### Servicios (systemd, `despliegue/systemd/`)

| Unidad | Qué hace |
| --- | --- |
| `balora-web` | `next start -H 127.0.0.1 -p 3000` |
| `balora-admin` | `next start -H 127.0.0.1 -p 4100` (el panel) |
| `balora-leads.timer` | cada 10 min, `dist/fetch-leads.mjs`. **No se activa solo**: lo activa `sudo balora-clave-imap` |
| `balora-purga.timer` | cada día 03:30, borra leads más viejos que `LEADS_RETENCION_DIAS` (365 por defecto) |
| `balora-copia.timer` | cada día 03:00, `sqlite3 .backup` de `balora.db` y `admin.db` + `uploads/`, 14 copias |

Todas con `User=balora` (la copia, como root pero recortada), `EnvironmentFile=/etc/balora-home.env` y
endurecidas (`NoNewPrivileges`, `ProtectSystem=strict`, `ReadWritePaths=/var/lib/balora-home`,
`ProtectHome`, `PrivateTmp`, `PrivateDevices`, `ProtectKernel*`, `ProtectControlGroups`,
`RestrictNamespaces`, `RestrictSUIDSGID`, `LockPersonality`, `RestrictAddressFamilies`,
`CapabilityBoundingSet=` vacío, `SystemCallFilter=@system-service`, `UMask=0077`…).
**`MemoryDenyWriteExecute` queda fuera**: Node (V8) genera código en memoria y no arrancaría.
Comprobación: `systemd-analyze security balora-web.service` (web 0,9 · panel 0,9 · leads 1,1).

### Claves y atajos (`despliegue/bin/`, se instalan en `/usr/local/sbin`)

Los secretos los teclea José; nadie más los ve ni los genera (salvo `ADMIN_API_KEY`, que genera el
instalador con `openssl rand -hex 32` directamente en el archivo).

- `sudo balora-clave-admin` — contraseña del panel (guarda solo el hash scrypt y cierra las sesiones).
- `sudo balora-clave-imap` — buzón y contraseña de aplicación de Google; activa `balora-leads.timer`.
- `sudo balora-clave-copias` — clave **pública** de age para cifrar las copias (la privada se queda con José).
- `sudo balora-clave-api` — regenera `ADMIN_API_KEY` sin mostrarla y reinicia web y panel.
- `sudo balora-gestion [estado|logs [unidad] [n]|contar]` — estado, logs y nº de propiedades/leads (solo números).

Copias: `/var/backups/balora-home/balora-AAAAMMDD-HHMMSS.tar[.age]`. Sin clave de age se guardan
**sin cifrar y solo en la máquina** (root, 600); con ella salen como `.tar.age` y se pueden sacar de
la máquina. Restaurar: `age -d -i clave.txt copia.tar.age | tar -x -C /carpeta/temporal`.

### Panel por Tailscale Serve

```bash
sudo tailscale serve --bg --https=443 http://127.0.0.1:4100
```

El panel solo se ve desde la tailnet (`https://<nombre>.<tailnet>.ts.net`). Serve fija
`X-Forwarded-For` (con la IP real, descartando la que mande el cliente), `X-Forwarded-Host`,
`Tailscale-User-Login` y `Host`/`Origin` coinciden con el nombre de la tailnet, así que no hace falta
`ADMIN_ALLOWED_ORIGINS`.

## Túnel de Cloudflare (pendiente: aún no hay dominio)

**No está montado.** Cuando haya dominio: instalar `cloudflared` solo desde el repositorio apt firmado
oficial de Cloudflare (comprobando la huella de su clave contra la publicada por Cloudflare), crear el
túnel y poner `SITE_URL=https://tu-dominio` en `/etc/balora-home.env`. La configuración
(`/etc/cloudflared/config.yml`) debe tener la regla que devuelve 404 a `^/api/admin` **antes** de la
regla general:

```yaml
tunnel: <ID-DEL-TÚNEL>
credentials-file: /etc/cloudflared/<ID-DEL-TÚNEL>.json

ingress:
  # 1) La API interna NUNCA sale por el túnel (el panel la usa por 127.0.0.1:3000).
  - hostname: tu-dominio.example
    path: ^/api/admin
    service: http_status:404
  # 2) Todo lo demás, a la web pública (solo bucle local).
  - hostname: tu-dominio.example
    service: http://127.0.0.1:3000
  # 3) Cualquier otra cosa.
  - service: http_status:404
```

Notas: no pongas `originRequest.httpHostHeader: 127.0.0.1:3000` (anularía la segunda defensa: la web
ya devuelve 404 a `/api/admin/**` si el `Host` no es `127.0.0.1:3000` o si llegan `cf-ray`/
`cf-connecting-ip`). `cloudflared` solo hace conexiones de salida, así que UFW no cambia. El panel
(`127.0.0.1:4100`) no se expone nunca por el túnel.
