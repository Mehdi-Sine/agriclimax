import { productions } from "./registry";
import { windows } from "./model";

const historicalCandidates = new Set(["wheat", "oilseed-rape", "winter-barley", "grain-maize", "sunflower", "vine"]);

/**
 * Entries require an explicit owner decision before public display.
 * Record the decision reference and date here with each admitted ID.
 */
const admittedCalendars = new Set<string>();
const admittedHistory = new Set<string>();
const admittedAssociations = new Set<string>();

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
