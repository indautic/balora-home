const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "player.vimeo.com"]);
const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
const VIMEO_ID = /^\d{5,15}$/;

function getEmbedSrc(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id = u.searchParams.get("v");
    if (id && YOUTUBE_ID.test(id)) return `https://www.youtube.com/embed/${id}`;
    const m = u.pathname.match(/^\/(?:shorts|embed)\/([^/?]+)/);
    if (m && YOUTUBE_ID.test(m[1])) return `https://www.youtube.com/embed/${m[1]}`;
    return null;
  }
  if (host === "youtu.be") {
    const id = u.pathname.replace("/", "");
    if (YOUTUBE_ID.test(id)) return `https://www.youtube.com/embed/${id}`;
    return null;
  }
  if (VIMEO_HOSTS.has(host)) {
    const id = u.pathname.split("/").filter(Boolean).pop();
    if (id && VIMEO_ID.test(id)) return `https://player.vimeo.com/video/${id}`;
    return null;
  }
  return null;
}

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export default function VideoEmbed({ url }: { url: string }) {
  const embedSrc = getEmbedSrc(url);

  if (embedSrc) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-sm border border-brand-tan/30">
        <iframe
          src={embedSrc}
          title="Vídeo de la propiedad"
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  // TikTok and other platforms without a plain iframe embed: link out instead.
  if (!isHttpUrl(url)) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 rounded-sm border border-brand-tan/30 bg-white/50 px-6 py-8 text-sm uppercase tracking-wider text-brand-brown transition hover:border-brand-gold hover:text-brand-gold"
    >
      ▶ Ver vídeo de la propiedad ↗
    </a>
  );
}
