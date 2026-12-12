import type { EditorialBriefingBundle } from "../editorial/briefing";
import { windows } from "../seasonality/model";
import { hash } from "../editorial/temporal";
import { assertBriefing } from "../editorial/validate";
import { rankEditorialEvents, type EditorialMemory } from "./editorial-line";

type Candidate = EditorialBriefingBundle["candidates"][number];
const labels: Record<string, string> = {
  wet_sequence1: "Suite de jours humides",
  field_frost: "Gel météorologique",
};

// Only run against an authenticated snapshot. AGRO-09 owns scientific admission.
export function localCandidates(b: EditorialBriefingBundle): Candidate[] {
  assertBriefing(b);
  return (b.agronomic_selection?.situations ?? []).flatMap(row => {
    const fact = b.national.facts.find(f => f.id === row.weatherFactId)!;
    const indicator = fact.weather_support!.indicator;
    if (!Object.hasOwn(labels, indicator) || !["wheat", "winter-barley"].includes(row.production) || row.period[1] !== b.validity.history_cutoff ||
        row.coverage !== 1 || row.duration <= 0 || !row.matchedPra ||
        row.id !== [row.rule, row.production, fact.id, row.pra, row.rulesVersion].join("/")) return [];
    const association = windows.find(w => w.id === row.rule && w.indicator === indicator);
    if (!association) return [];
    const crop = row.production === "wheat" ? "blé tendre" : "orge d’hiver";
    const cropPhrase = row.production === "wheat" ? "de blé tendre" : "d’orge d’hiver";
    const checks = indicator === "wet_sequence1" ? "le drainage et les conditions d’accès" :
      "le stade éventuel et les températures au champ";
    const key = ["agro10", row.rule, row.production, row.pra].join("/");
    return [{
      id: hash([key, row.id, b.edition_date]), topic_key: key,
      title: `Réanalyse · ${labels[indicator]} · ${row.territoryLabel} · ${crop} (RPG ${row.rpgYear})`,
      question: `Dans le territoire ${row.territoryLabel}, pour les parcelles éventuelles ${cropPhrase}, comment vérifier ${checks} ?`,
      phenomenon: indicator, regions: [row.region], productions: [row.production],
      production_context: [], production_context_status: "seasonal_hypothesis_not_presence",
      nature: "reanalysis", period: fact.period, evidence_ids: [fact.id],
      temporal_ids: [], seasonal_window_ids: [], news_ids: [],
      qualification: "proposal_requires_editorial_review", publication_eligible: false,
      missing: ["Stade, activité et impact non observés."],
      limitations: ["Réanalyse historique locale, présence déclarée au RPG.", association.period, row.conditions, row.wording],
      rationale: { fresh: false, qualified_evidence: true, temporal: false,
        affected_pra: row.matchedPra, duration_days: fact.unit === "jours" ? fact.value : 0,
        seasonal_match: !!row.context, documentary_matches: 0, novel: false },
    } satisfies Candidate];
  });
}

/** Shadow shortlist only. Keep the original order of surviving candidates for fallbackDraft. */
export function proposeAgro10(b: EditorialBriefingBundle, memory: EditorialMemory[]) {
  const local = localCandidates(b);
  if (!local.length) return b;
  const ids = new Set(local.map(c => c.id));
  const pool = [...b.candidates.filter(c => !ids.has(c.id)), ...local];
  const ranked = rankEditorialEvents({ ...b, candidates: pool }, memory);
  const best = ranked.find(r => ids.has(r.candidate.id))!.candidate;
  const representatives = b.candidates.filter((c, i, all) =>
    !ids.has(c.id) && all.findIndex(other => other.phenomenon === c.phenomenon) === i);
  const selected = new Set([...new Set([best, ...representatives, ...ranked.map(r => r.candidate)])].slice(0, 12));
  const candidates = pool.filter(c => selected.has(c));
  const proposals = b.journal_proposals;
  const next = { ...b, candidates, journal_proposals: { ...proposals,
    headline_candidate_ids: candidates.filter(c => c.rationale.fresh).slice(0, 3).map(c => c.id),
    regional_candidate_ids: candidates.map(c => c.id),
    visualizations: proposals.visualizations.filter(v =>
      candidates.some(c => c.evidence_ids.some(id => v.evidence_ids.includes(id)))),
  }};
  next.bundle_id = hash({ ...next, bundle_id: undefined });
  assertBriefing(next);
  return next;
}
