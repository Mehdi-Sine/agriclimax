import "server-only";
import geography from "../../data/operational/pra-watch-places.json";
import { ANALYSIS_RULES } from "../../features/agroclimatic/analysis-catalogue";
import { evaluateSituation, plansFor, type Situation } from "../../features/agronomic-situations/model";
import { hash, shift } from "../../features/editorial/temporal";
import { calculateQualified, coverageRule } from "../../features/climate-quality/calculate";
import { datasets } from "./agriculture-index";
import type { ArchivedDaily } from "./weather-archives";
import { historicalWheatInputs } from "./wheat";

export async function evaluateEditorialAgronomy(history: ArchivedDaily[], cutoff: string) {
  const candidates = ANALYSIS_RULES.filter(rule =>
    rule.id === "wet_sequence1" || rule.id === "field_frost",
  );
  const field = new Map<string, ReturnType<(typeof datasets)[string]>>();
  const situations: Situation[] = [];
  for (const base of candidates) {
    const start = base.id === "field_frost" ? cutoff : shift(cutoff, -6);
    const days = history.filter(row => row.valid_date >= start && row.valid_date <= cutoff);
    const rule = coverageRule(base, base.priority ? base.version : undefined);
    const inputs = historicalWheatInputs(days, rule);
    const version = hash([...new Set(days.map(row => row.batch_key))].sort());
    const weather = geography.places.map(({ id }) =>
      calculateQualified(id, inputs[id] ?? [], start, cutoff, rule, rule.threshold),
    );
    for (const plan of plansFor(rule.id)) {
      const key = plan.presence.indicator + "-surf-pra";
      if (!field.has(key) && datasets[key]) field.set(key, datasets[key]());
      const dataset = await field.get(key);
      const byPra = new Map(dataset?.rows.map(row => [row.code, row]));
      geography.places.forEach((place, i) => {
        situations.push(evaluateSituation(plan, { pra: place.id, label: place.name, region: place.region },
          { indicator: rule.id, start, end: cutoff, cycle: null, nature: "reanalysis", version, operator: rule.operator },
          weather[i], dataset, byPra.get(place.id.slice(4))));
      });
    }
  }
  return situations;
}
