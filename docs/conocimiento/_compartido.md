# Conocimiento compartido — Balora Home

Memoria transversal entre los agentes del proyecto, distinta de la memoria individual de cada uno (`docs/conocimiento/<agente>.md`). Aquí va lo que le sirve a más de un agente — un gotcha técnico del stack, una decisión de producto, una lección de proceso.

Todos los agentes de este proyecto leen este archivo antes de empezar y añaden aquí (además de en su propio archivo) cualquier aprendizaje que no sea exclusivo de su función. Cada entrada corta (1-3 líneas) y fechada.

## Producto y negocio

- 2026-09-15 — Balora Home es el rebranding de "Balance Home" (cliente de idealista desde 2016, misma dirección en Sant Cugat del Vallès). Perfil real: `idealista.com/pro/balancehome/`. Los 6 inmuebles semilla de `lib/seed-data.ts` son los que tenían publicados ahí en esa fecha.
- 2026-09-15 — El dominio `balorahome.com` está ocupado por un negocio de e-commerce sin relación. Pendiente de decidir uno alternativo con el cliente.
- 2026-09-15 — El formulario de contacto usa `mailto:` (sin backend de email) a propósito — no hay proveedor de envío configurado ni API key. No asumir que hay que "arreglarlo": es una decisión pendiente del propietario del negocio.

## Técnico

- 2026-09-15 — Next.js 16 renombró `middleware.ts` a `proxy.ts` (función `proxy`, runtime siempre Node, no configurable). El repo trae `AGENTS.md` avisando de leer `node_modules/next/dist/docs` antes de escribir código — esta versión tiene cambios respecto al conocimiento de entrenamiento de cualquier modelo.
- 2026-09-15 — La autenticación del panel `/admin` está en dos capas: `proxy.ts` bloquea la ruta, y cada Server Action mutadora llama a `requireAdminSession()` por su cuenta (defensa en profundidad — una Server Action es un POST alcanzable sin pasar por la UI).
- 2026-09-15 — `better-sqlite3` necesita `db.pragma("busy_timeout = 5000")` o el build de Next falla con `SQLITE_BUSY` (varios workers de build importan `lib/db.ts` en paralelo).
- 2026-09-15 — El id de una foto en `property_photos` NO se puede derivar del nombre de archivo — ambos usan `randomUUID()` independientes. Usar siempre el campo `id` real que expone `lib/properties.ts`.

## Proceso

- 2026-09-15 — El navegador de previsualización (`mcp__Claude_Browser__*`) a veces devuelve capturas en blanco/recortadas que **no** reflejan un bug real: la causa de fondo es que el panel del navegador está oculto en la UI del usuario en ese momento (`tabs_context` lo dice explícitamente: "The Browser pane is currently hidden") — con el panel oculto la página no se pinta, así que `computer screenshot` puede volver en blanco aunque el DOM esté perfecto. `tabs_select` no siempre lo arregla (fuerza la pestaña activa, no la visibilidad del panel). **No perder tiempo reintentando capturas** en ese estado: comprobar `tabs_context` primero, y si dice "hidden", verificar con `get_page_text`/`read_page`/`getBoundingClientRect` vía `javascript_tool` en vez de capturas — son fiables incluso con el panel oculto.
