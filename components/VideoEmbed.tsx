function getEmbedSrc(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      const shortMatch = u.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/);
      if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace("/", "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return null;
  }
  return null;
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
