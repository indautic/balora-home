"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { PublicProperty } from "@/lib/properties";
import PropertyCard from "@/components/PropertyCard";

const ALL = "__all__";

const selectClass =
  "w-full appearance-none rounded-full border border-brand-tan/40 bg-white/70 py-2.5 pl-4 pr-9 text-xs uppercase tracking-wider text-brand-brown outline-none transition focus:border-brand-gold sm:w-auto";

export default function PropiedadesGrid({
  properties,
}: {
  properties: (PublicProperty & { type: string })[];
}) {
  const [zona, setZona] = useState(ALL);
  const [tipo, setTipo] = useState(ALL);

  const zonas = useMemo(
    () => Array.from(new Set(properties.map((p) => p.location))).sort(),
    [properties]
  );
  const tipos = useMemo(
    () => Array.from(new Set(properties.map((p) => p.type))).sort(),
    [properties]
  );

  const filtered = properties.filter(
    (p) => (zona === ALL || p.location === zona) && (tipo === ALL || p.type === tipo)
  );

  const hasActiveFilters = zona !== ALL || tipo !== ALL;

  return (
    <div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <FilterSelect
            label="Zona"
            allLabel="Todas las zonas"
            value={zona}
            onChange={setZona}
            options={zonas}
          />
          <FilterSelect
            label="Tipo"
            allLabel="Todos los tipos"
            value={tipo}
            onChange={setTipo}
            options={tipos}
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setZona(ALL);
                setTipo(ALL);
              }}
              className="text-left text-xs uppercase tracking-wider text-brand-tan underline-offset-2 transition hover:text-brand-gold hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
        <p className="text-xs uppercase tracking-wider text-brand-tan">
          {filtered.length} {filtered.length === 1 ? "propiedad" : "propiedades"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-14 rounded-sm border border-dashed border-brand-tan/40 p-10 text-center text-brand-brown/60">
          No hay propiedades que coincidan con estos filtros.
        </p>
      ) : (
        <motion.div
          layout
          className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <PropertyCard property={p} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  allLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  allLabel: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClass}
      >
        <option value={ALL}>{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-tan">
        ▾
      </span>
    </div>
  );
}
