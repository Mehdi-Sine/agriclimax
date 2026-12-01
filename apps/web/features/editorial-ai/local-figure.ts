import type { EditorialBriefingBundle } from "../editorial/briefing";
import type { Figure } from "./model";

type Fact = EditorialBriefingBundle["national"]["facts"][number];
type Situation = NonNullable<EditorialBriefingBundle["agronomic_selection"]>["situations"][number];

export function localFigure(fact: Fact | undefined, situation: Situation | undefined): Figure | undefined {
  if (fact?.weather_support?.nature !== "reanalysis" || situation?.weatherFactId !== fact.id) return;
  return {
    fact_id: fact.id, value: fact.value, unit: fact.unit, period: fact.period,
    region: situation.region, pra_id: fact.weather_support.pra,
    nature: fact.weather_support.nature, scope: "pra",
  };
}

/** Expand only reference-only objects. Explicit provider assertions pass through intact. */
export function resolveLocalFigureReferences(draft: unknown, briefing: EditorialBriefingBundle): unknown {
  if (!draft || typeof draft !== "object" || !("key_figures" in draft) || !Array.isArray(draft.key_figures)) return draft;
  return {
    ...draft,
    key_figures: draft.key_figures.map((entry: unknown) => {
      if (!entry || typeof entry !== "object" || Object.keys(entry).length !== 1 ||
          !("local_fact_id" in entry) || typeof entry.local_fact_id !== "string") return entry;
      const situation = briefing.agronomic_selection?.situations.find(row => row.weatherFactId === entry.local_fact_id);
      return localFigure(briefing.national.facts.find(fact => fact.id === entry.local_fact_id), situation) ?? entry;
    }),
  };
}
