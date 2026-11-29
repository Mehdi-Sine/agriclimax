import type { EditorialFact } from "../journal/model";
import { hash } from "../editorial/temporal";
import { agronomicMapPath, editorialSelection, supports, type WeatherFactSupport } from "./editorial";
import { regionalGroups, type Situation } from "./model";

export type SupportedFact = EditorialFact & { weather_support?: Omit<WeatherFactSupport, "id"> };

export function weatherFactId(fact: Omit<SupportedFact, "id">) {
  const support = fact.weather_support;
  return "fact-" + hash([
    support && [support.pra, support.indicator, support.nature, support.cycle, support.threshold,
      support.operator, support.support_id, support.coverage], fact.period, fact.unit, fact.value, fact.source,
    fact.rule_version, [...fact.provenance].sort(), [...fact.data_freshness].sort(),
  ]).slice(0, 24);
}

export function bindAgronomicFacts(rows: readonly Situation[], existing: readonly SupportedFact[]) {
  const support = existing.flatMap(fact => fact.weather_support ? [{ ...fact.weather_support, id: fact.id }] : []);
  const existingById = new Map(existing.map(fact => [fact.id, fact]));
  const matched = new Set<string>();
  const constructed = new Map<string, SupportedFact>();
  for (const group of regionalGroups(rows)) {
    const existingMatches = support.filter(binding => {
      const fact = existingById.get(binding.id);
      return fact && group.situations.some(row => supports(row, binding, fact));
    });
    if (existingMatches.length) {
      for (const match of existingMatches) matched.add(match.id);
      continue;
    }
    const row = group.situations[0];
    const hazard = row.brief.hazard;
    if (!hazard || hazard.nature !== "reanalysis" || !["wet_sequence1", "field_frost"].includes(hazard.id) ||
        !row.weather_source_version || !row.weather_version || !row.weather_operator ||
        !row.weather_support_id || row.spatial_coverage === null || row.threshold === null) continue;
    const weather_support = {
      pra: row.brief.territory.pra, indicator: hazard.id, nature: hazard.nature, cycle: row.cycle,
      threshold: row.threshold, operator: row.weather_operator, support_id: row.weather_support_id,
      coverage: row.spatial_coverage,
    };
    const text = hazard.id === "wet_sequence1"
      ? `La réanalyse ERA5-Land indique une suite maximale de ${hazard.value} ${hazard.value === 1 ? "jour humide consécutif" : "jours humides consécutifs"} (pluie ≥ 1 mm par jour) dans le territoire ${row.brief.territory.label}.`
      : `La réanalyse ERA5-Land indique du gel météorologique (Tmin < 0 °C) dans le territoire ${row.brief.territory.label}.`;
    const body: Omit<SupportedFact, "id"> = {
      text, value: hazard.value, unit: hazard.unit, period: [hazard.start, hazard.end], source: row.weather_source_version,
      rule_version: row.weather_version, provenance: row.weather_provenance, data_freshness: row.weather_freshness,
      quality_flags: row.weather_quality,
      href: agronomicMapPath("field", hazard.id, [hazard.start, hazard.end], weather_support.pra, row.threshold),
      weather_support,
    };
    const id = weatherFactId(body);
    constructed.set(id, { id, ...body });
  }
  const facts = [...existing, ...constructed.values()];
  const bindings = facts.flatMap(fact => fact.weather_support ? [{ ...fact.weather_support, id: fact.id }] : []);
  const selection = editorialSelection(rows, facts, bindings);
  const selectedIds = new Set(selection.situations.map(row => row.weatherFactId));
  return {
    selection,
    newFacts: [...constructed.values()].filter(fact => selectedIds.has(fact.id)),
    compatibleFacts: new Set([...constructed.keys(), ...matched]).size,
  };
}
