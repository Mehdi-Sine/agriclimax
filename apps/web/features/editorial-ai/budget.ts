import "server-only";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import { agriculturalReferences, rankEditorialEvents, type EditorialMemory } from "./editorial-line";
import type { Illustration } from "./model";
import type { Run } from "./archive";
import { cost, type AIConfig } from "./config";
import { inputTokenBound } from "./provider";
export function editorialPayload(
  briefing: EditorialBriefingBundle,
  assets: Illustration[] = [],
  mapSelection?: unknown,
  memory?: EditorialMemory[],
  skill?: {version: string; agronomy: unknown[]; territory: unknown[]},
  comparisonLimit?: number,
) {
  return JSON.stringify({
    briefing: memory ? compactBriefing(briefing, comparisonLimit) : briefing,
    ...(memory ? { editorial_line: {
      memory,
      ranking: rankEditorialEvents(briefing, memory).map(({ candidate, score, factors }) =>
        ({ id: candidate.id, score, ...(skill ? {} : { factors }) })),
      agricultural_references: agriculturalReferences(briefing),
    } } : {}),
    ...(skill ? {editorial_skill: skill} : {}),
    ...(mapSelection ? {map_selection: mapSelection} : {}),
    illustrations: assets.map(({ data, ...v }) => {
      void data;
      return v;
    }),
  });
}
// Only the provider request is compacted. The archive and independent validator
// retain the complete original evidence, provenance, admission and diagnostics.
function compactBriefing(b: EditorialBriefingBundle, comparisonLimit?: number) {
  const ag = b.agronomic_selection;
  const linkedNews = new Set(b.candidates.flatMap(candidate => candidate.news_ids));
  const qualified = b.national.comparisons.filter(row =>
    row.kind === "historical_evolution" || row.kind === "forecast_revision");
  const byId = new Map(qualified.map(row => [row.id, row]));
  const comparisons = comparisonLimit === undefined ? qualified : [...new Set(b.candidates.flatMap(candidate => {
    const options = candidate.temporal_ids.flatMap(id => byId.get(id) ?? []);
    const best = options.sort((a, b) =>
      Number(a.change.status === "maintained") - Number(b.change.status === "maintained") ||
      b.support_count * (a.support_count + a.excluded_count) - a.support_count * (b.support_count + b.excluded_count) ||
      a.horizon - b.horizon || a.id.localeCompare(b.id))[0];
    return best ? [best] : [];
  }))].slice(0, comparisonLimit);
  const retained = new Set(comparisons.map(row => row.id));
  const shortened = comparisons.length < qualified.length;
  return {
    bundle_id: b.bundle_id,
    edition_date: b.edition_date,
    validity: b.validity,
    national: {
      coverage: b.national.coverage,
      comparisons,
      facts: b.national.facts.map(({ id, text, value, unit, period, weather_support, quality_flags }) =>
        ({ id, text, value, unit, period, weather_support, quality_flags })),
    },
    candidates: b.candidates.map(({ id, title, topic_key, nature, period, evidence_ids, temporal_ids,
      regions, phenomenon, seasonal_window_ids, news_ids }) =>
      ({ id, title, topic_key, nature, period, evidence_ids,
        temporal_ids: shortened ? temporal_ids.filter(id => retained.has(id)) : temporal_ids,
        regions, phenomenon, seasonal_window_ids, news_ids })),
    contributions: b.contributions,
    seasonal: b.seasonal,
    previous_seasonal_ids: b.previous_seasonal_ids,
    documentary: {
      publications: b.documentary.publications.filter(row => linkedNews.has(row.id)),
      links: b.documentary.links.filter(row => linkedNews.has(row.publication_id)),
    },
    agronomic_selection: ag && { situations: ag.situations.map(({ weatherFactId }) => ({ weatherFactId })) },
    limitations: shortened ? [
      ...b.limitations,
      "Contexte temporel réduit pour respecter le budget. Toute évolution citée doit être étayée par une comparaison transmise.",
    ] : b.limitations,
  };
}

export function budgetReport(
  payload: string,
  c: AIConfig,
  runs: Run[],
  now = new Date().toISOString(),
) {
  const month = now.slice(0, 7),
    input = inputTokenBound(payload, c);
  const used = runs
    .filter((r) => r.month === month)
    .reduce((s, r) => s + (r.actual_eur ?? r.reserved_eur), 0);
  const reserved = cost(input, c.max_output_tokens, c.pricing);
  const remaining = Math.max(0, c.monthly_budget_eur - used);
  const blockers: string[] = [];
  if (
    runs.some((r) =>
      ["running", "reserved", "outcome_unknown"].includes(r.state),
    )
  )
    blockers.push("UNRECONCILED_GENERATION");
  if (reserved > c.max_edition_eur) blockers.push("EDITION_COST_EXCEEDED");
  if (reserved > remaining) blockers.push("MONTHLY_BUDGET_EXCEEDED");
  return {
    model: c.model,
    month,
    pricing_version: c.pricing.version,
    input_bytes: Buffer.byteLength(payload),
    input_token_upper_bound: input,
    max_output_tokens: c.max_output_tokens,
    reserved_eur: reserved,
    edition_cap_eur: c.max_edition_eur,
    monthly_cap_eur: c.monthly_budget_eur,
    accounted_month_eur: used,
    available_month_eur: remaining,
    blockers,
    allowed: blockers.length === 0,
  };
}

export class BudgetRefusal extends Error {
  constructor(public report: ReturnType<typeof budgetReport>) {
    super("BUDGET_EXCEEDED");
  }
}
