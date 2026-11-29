"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { ProductionSeason } from "./registry";

export function SeasonalityPanel({ activeId, options, children }: { activeId?: string; options: readonly Pick<ProductionSeason, "id" | "label">[]; children: ReactNode }) {
  const search = useSearchParams();
  const selected = search.get("saison");
  const [open, setOpen] = useState(selected !== null);
  return (
    <details id="saisons" className="unified-method" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>Saisons des productions</summary>
      {open && <nav aria-label="Productions et saisonnalité" className="season-options">
        {options.map(({ id, label }) => {
          const query = new URLSearchParams(search.toString());
          query.set("saison", id);
          return <Link key={id} prefetch={false} href={`/analyse?${query}#saisons`} aria-current={id === activeId ? "page" : undefined}>{label}</Link>;
        })}
      </nav>}
      {children}
    </details>
  );
}

export function SeasonMapLink({ path, params, label, selectedLabel }: {
  path: "/analyse" | "/productions";
  params: Record<string, string>;
  label: string;
  selectedLabel?: string;
}) {
  const requested = useSearchParams().get("pra");
  const pra = requested && /^pra:[0-9A-Z]{5}$/.test(requested) ? requested : null;
  const query = new URLSearchParams(params);
  if (pra) query.set("pra", pra);
  return <Link prefetch={false} href={`${path}?${query}`}>{pra && selectedLabel ? selectedLabel : label}</Link>;
}
