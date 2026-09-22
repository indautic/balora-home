/**
 * A thin gold seam at the top of a section — replaces the earlier
 * color-blend gradient, which read as a muddy wash between the dark and
 * cream sections. A hairline accent (same gold used for underlines and the
 * decorative frame around the Manifiesto photo) marks the boundary on
 * purpose instead of trying to hide it.
 */
export default function SeamFade() {
  return (
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent" />
  );
}
