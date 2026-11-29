import type { EditorialFact } from "../journal/model";
import { windows } from "../seasonality/model";
import { regionalGroups, type Situation } from "./model";

export const EDITORIAL_VERSION = "agronomic-selection-2.0.0";
const MAX_GROUPS = 5;
const MAX_BYTES = 4096;

type Hazard = NonNullable<Situation["brief"]["hazard"]>;

/** Map exact weather facts to their structured support at the briefing boundary. */
export interface WeatherFactSupport {
  id: string;
  pra: string;
  indicator: string;
  nature: Hazard["nature"];
  cycle: string | null;
  threshold: number;
  operator: string;
  support_id: string;
  coverage: number;
}

export function supports(row: Situation, support: WeatherFactSupport, fact: EditorialFact) {
  const hazard = row.brief.hazard;
  return hazard && support.pra === row.brief.territory.pra && support.indicator === hazard.id &&
    support.nature === hazard.nature && support.cycle === row.cycle && support.threshold === row.threshold &&
    support.operator === row.weather_operator && support.support_id === row.weather_support_id &&
    support.coverage === row.spatial_coverage && fact.source === row.weather_source_version &&
    /^fact-[0-9a-f]+$/.test(fact.id) && fact.period[0] === hazard.start && fact.period[1] === hazard.end &&
    fact.unit === hazard.unit && fact.value === hazard.value && fact.rule_version === row.weather_version &&
    fact.provenance.length > 0 && fact.provenance.every(ref => row.weather_provenance.includes(ref)) &&
    row.weather_provenance.every(ref => fact.provenance.includes(ref));
}

export function agronomicMapPath(view: string, indicator: string, period: readonly [string, string], pra: string, threshold: number) {
  return "/analyse?" + new URLSearchParams({
    production: view, agro: indicator, agro_start: period[0], agro_end: period[1],
    pra, agro_threshold: String(threshold),
  });
}

export function editorialSelection(
  rows: readonly Situation[], facts: readonly EditorialFact[], support: readonly WeatherFactSupport[] = [],
) {
  const byId = new Map(facts.map(fact => [fact.id, fact]));
  const bindings = [...support].sort((a, b) => a.id.localeCompare(b.id));
  const selections = regionalGroups(rows).flatMap(group => {
    for (const row of group.situations) {
      const hazard = row.brief.hazard!;
      const binding = bindings.find(item => {
        const fact = byId.get(item.id);
        return fact && supports(row, item, fact);
      });
      const presence = row.brief.evidence.find(item => item.kind === "agricultural_presence");
      const association = row.brief.evidence.find(item => item.kind === "documented_sensitivity");
      const rule = windows.find(item => item.id === association?.associationId);
      if (!binding || !presence || !association || !rule) continue;
      const context = row.brief.evidence.find(item => item.kind === "seasonal_context");
      return [{
        id: [rule.id, row.brief.production, binding.id, binding.pra, row.brief.rule_version].join("/"),
        rule: rule.id, production: row.brief.production, region: row.region, pra: binding.pra,
        territoryLabel: row.brief.territory.label,
        matchedPra: group.situations.length, weatherEvaluablePra: group.evaluable,
        weatherFactId: binding.id, nature: hazard.nature, period: [hazard.start, hazard.end], cycle: row.cycle,
        rpgYear: presence.sourceYear, rpgSource: presence.provenance[0], cropScope: presence.cropScope,
        context: context ? { label: context.period.label, reference: context.provenance[0] } : null,
        source: association.provenance[0], conditions: association.conditions,
        wording: rule.limits, rulesVersion: row.brief.rule_version,
        map: hazard.nature === "reanalysis" && row.threshold !== null
          ? agronomicMapPath(rule.view, hazard.id, [hazard.start, hazard.end], binding.pra, row.threshold) : null,
        duration: hazard.value, coverage: row.spatial_coverage ?? 0,
      }];
    }
    return [];
  }).sort((a, b) =>
    b.coverage - a.coverage || b.duration - a.duration ||
    b.matchedPra - a.matchedPra || a.id.localeCompare(b.id)
  );
  const output = { version: EDITORIAL_VERSION, situations: [] as typeof selections, limits: [
    "Le RPG documente des déclarations historiques.",
    "Stade, pratique et impact restent à vérifier.",
    "Éviter toute affirmation de dommage, de surface touchée ou de stade actuel.",
  ] };
  const used = new Set<string>();
  const encoder = new TextEncoder();
  for (const situation of selections) {
    if (used.has(situation.rule) || used.has(situation.weatherFactId)) continue;
    const situations = [...output.situations, situation];
    if (encoder.encode(JSON.stringify({ ...output, situations })).length > MAX_BYTES) continue;
    output.situations.push(situation);
    used.add(situation.rule);
    used.add(situation.weatherFactId);
    if (output.situations.length === MAX_GROUPS) break;
  }
  return output;
}

export type AgronomicSelection = ReturnType<typeof editorialSelection>;
