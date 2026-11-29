import { productions } from "./registry";
import { windows } from "./model";

const historicalCandidates = new Set(["wheat", "oilseed-rape", "winter-barley", "grain-maize", "sunflower", "vine"]);

// Admission du propriétaire, 29 novembre 2026.
// Portée, provenance et limites : docs/codex/AGRO-07/DECISION-PROPRIETAIRE.md
const admittedCalendars = new Set(["sugar-beet", "potato", "vine"]);
const admittedHistory = new Set(["wheat", "oilseed-rape", "winter-barley", "grain-maize", "sunflower", "vine"]);
const admittedAssociations = new Set([
  "cereal-wet-sowing",
  "cereal-frost",
  "wheat-hot-grainfill",
  "rape-dry-establishment",
  "vine-frost-budburst",
]);

// AGRO-08B. Admission documentaire uniquement, sans activation de méthode.
export const fao56Documentary = [
  "wheat", "winter-barley", "spring-barley", "grain-maize", "oilseed-rape",
  "sunflower", "sugar-beet", "potato", "pea", "soy", "vine", "apple",
  "cherry", "pear", "apricot", "peach", "olive", "alfalfa",
] as const;

// La publication descriptive utilise exclusivement seasonalPublication(false).
export const agronomicSituationsPublished = true;

export function seasonalPublication(review: boolean) {
  return productions.map(production => ({
    production,
    calendar: production.maturity === "A" && (review || admittedCalendars.has(production.id)),
    historical: historicalCandidates.has(production.id) && (review || admittedHistory.has(production.id)),
    associations: windows.filter(window =>
      window.maturity === "A" && window.productions.includes(production.id) &&
      (review || admittedAssociations.has(window.id))
    ),
  })).filter(({ calendar, historical, associations }) => calendar || historical || associations.length > 0);
}

export type SeasonalPublication = ReturnType<typeof seasonalPublication>[number];
