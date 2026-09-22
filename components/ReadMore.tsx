"use client";

import { useState, useId } from "react";
import { AnimatePresence, motion } from "motion/react";

/**
 * Summary always visible; `children` (the rest of the text) stays collapsed
 * behind a "Saber más" / "Saber menos" toggle — same pattern as
 * orioltarrida.com's category cards, adapted to Balora's palette.
 */
export default function ReadMore({
  summary,
  children,
  dark = false,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      {summary}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className={`mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] transition ${
          dark
            ? "text-brand-gold/80 hover:text-brand-gold"
            : "text-brand-tan hover:text-brand-gold"
        }`}
      >
        {open ? "Saber menos" : "Saber más"}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="inline-block"
        >
          ↓
        </motion.span>
      </button>
    </div>
  );
}
