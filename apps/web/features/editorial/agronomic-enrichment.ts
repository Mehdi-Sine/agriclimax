import { bindAgronomicFacts } from "../agronomic-situations/briefing";
import type { Situation } from "../agronomic-situations/model";
import type { AgronomyDiagnostics } from "../nightly/snapshot";
import type { EditorialBriefingBundle } from "./briefing";
import { hash } from "./temporal";
import { assertBriefing, BRIEFING_MAX_BYTES } from "./validate";

export async function enrichWithAgronomy(briefing: EditorialBriefingBundle, evaluate: () => Promise<Situation[]>) {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  try {
    const situations = await evaluate();
    const counts: Record<string, number> = {};
    for (const situation of situations) counts[situation.state] = (counts[situation.state] ?? 0) + 1;
    const { selection, newFacts, compatibleFacts } = bindAgronomicFacts(situations, briefing.national.facts);
    const enriched = {
      ...briefing,
      national: { ...briefing.national, facts: [...briefing.national.facts, ...newFacts] },
      agronomic_selection: selection,
    };
    enriched.bundle_id = hash({ ...enriched, bundle_id: undefined });
    const exceedsBudget = selection.situations.length > 0 && (
      enriched.national.facts.length > 60 || Buffer.byteLength(JSON.stringify(enriched)) > BRIEFING_MAX_BYTES
    );
    const useSelection = selection.situations.length > 0 && !exceedsBudget;
    if (useSelection) assertBriefing(enriched);
    const diagnostics: AgronomyDiagnostics = {
      status: exceedsBudget ? "budget_exceeded" : useSelection ? "selected" : "no_subject",
      evaluated: situations.length, eligible: counts.conditional ?? 0,
      exclusions: Object.fromEntries(Object.entries(counts).filter(([state]) => state !== "conditional")),
      compatibleFacts, selected: useSelection ? selection.situations.length : 0,
      selection_bytes: Buffer.byteLength(JSON.stringify(selection)), elapsed_ms: elapsed(),
    };
    return { briefing: useSelection ? enriched : briefing, diagnostics };
  } catch (error) {
    const reason = error instanceof Error && /^[A-Z_]+$/.test(error.message) ? error.message :
      error instanceof Error ? error.name : "UnknownError";
    const diagnostics: AgronomyDiagnostics = { status: "unavailable", reason, elapsed_ms: elapsed() };
    return { briefing, diagnostics };
  }
}
