import Image from "next/image";

const ASPECT_RATIO = 3204 / 566;

/** The client's real logo asset (public/logo/), trimmed and recolored — not
 * a recreated web-font wordmark. "dark" is the original ink-on-transparent
 * version for light backgrounds; "light" is a cream/gold recolor (same
 * shapes) for dark backgrounds.
 *
 * Size it with a height utility in `className` (e.g. "h-7 sm:h-9") — width
 * follows automatically from the logo's real aspect ratio. */
export default function Logo({
  variant = "dark",
  className = "h-7",
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const src =
    variant === "light"
      ? "/logo/balora-home-logo-light.png"
      : "/logo/balora-home-logo.png";

  return (
    <Image
      src={src}
      alt="Balora Home"
      width={Math.round(100 * ASPECT_RATIO)}
      height={100}
      priority
      className={`w-auto ${className}`}
    />
  );
}
