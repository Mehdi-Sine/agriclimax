import type { EditorialBriefingBundle } from "../editorial/briefing";

type Candidate = EditorialBriefingBundle["candidates"][number];

export interface EditorialMemory {
  date: string;
  edition_id: string;
  checksum: string;
  angle: string;
  topic_key: string | null;
  regions: string[];
  productions: string[];
  seasonal_ids: string[];
  facts: { id: string; value: number; unit: string; period: string[]; source: string }[];
}

export const EDITORIAL_LINE_VERSION = "editorial-board-fr-11";
export const EDITION_CAP_EUR = 0.105873;
export const phenomenonLabel: Record<string, string> = {
  frost: "Gel", rain: "Fortes pluies", dry: "Séquence sèche", heat: "Chaleur",
};
export const defaultWeights = {
  freshness: 3, extent: 1, duration: 1, comparison: 2, agricultural: 3,
  documentary: 2, contrast: 1, repetition: -2,
};

export function rankEditorialEvents(
  briefing: EditorialBriefingBundle,
  memory: EditorialMemory[],
  weights: typeof defaultWeights = defaultWeights,
) {
  const prior = memory.filter(row => row.date < briefing.edition_date)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  const ag = briefing.agronomic_selection?.situations ?? [];
  return briefing.candidates.map(candidate => {
    const { rationale, nature, phenomenon, period } = candidate;
    const repeated = prior.filter(row => row.topic_key === candidate.topic_key).length;
    const factors = {
      freshness: Number(rationale.fresh),
      extent: Math.min(rationale.affected_pra, 100) / 100,
      duration: Math.min(rationale.duration_days, 7) / 7,
      comparison: Number(briefing.national.comparisons.some(row =>
        row.kind === (nature === "forecast" ? "forecast_revision" : "historical_evolution") &&
        row.phenomenon === phenomenon && candidate.regions.includes(row.region) &&
        row.period[0] === period[0] && row.period[1] === period[1] &&
        candidate.temporal_ids.includes(row.id))),
      agricultural: Number(ag.some(row => row.nature === nature &&
        row.period[0] === period[0] && row.period[1] === period[1] &&
        candidate.evidence_ids.includes(row.weatherFactId))),
      documentary: Number(candidate.news_ids.length > 0),
      contrast: Number(briefing.candidates.some(other => comparableRegions(candidate, other))),
      repetition: Math.min(repeated, 4) / 4,
    };
    const score = Object.entries(factors).reduce(
      (total, [key, value]) => total + weights[key as keyof typeof weights] * value, 0,
    );
    return { candidate, score, factors };
  }).sort((a, b) => b.score - a.score || a.candidate.id.localeCompare(b.candidate.id));
}

export function comparableRegions(a: Candidate, b: Candidate) {
  return a.nature === b.nature && a.phenomenon === b.phenomenon &&
    a.period[0] === b.period[0] && a.period[1] === b.period[1] &&
    a.regions.every(region => !b.regions.includes(region));
}

export function agriculturalReferences(b: EditorialBriefingBundle) {
  return (b.agronomic_selection?.situations ?? []).map(row => ({
    weather_fact_id: row.weatherFactId,
    production_id: row.production,
    crop_scope: row.cropScope,
    territory: row.territoryLabel,
    mechanism: row.wording,
    source: row.source,
    conditions: row.conditions,
  }));
}
