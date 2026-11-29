import { regionalGroups, type Situation } from "./model";

export const EDITORIAL_VERSION = "agronomic-selection-1.0.0";
const MAX_GROUPS = 3;
const MAX_BYTES = 4096;

/** Adapter for a future briefing. The caller links weather facts by their existing evidence IDs. */
export function editorialSelection(rows: readonly Situation[], weatherFactId: (row: Situation) => string | undefined) {
  const output = { version: EDITORIAL_VERSION, situations: [] as {
    rule: string; production: string; region: string; pra: string;
    matchedPra: number; weatherEvaluablePra: number; weatherFactId: string;
    rpgYear: number; cropScope: "species" | "group"; source: string; conditions: string;
  }[], limits: [
    "Le RPG documente des déclarations historiques.",
    "Stade, pratique et impact restent à vérifier.",
    "Éviter toute affirmation de dommage, de surface touchée ou de stade actuel.",
  ] };
  for (const group of regionalGroups(rows)) {
    const row = group.situations[0];
    const fact = weatherFactId(row);
    const presence = row.brief.evidence.find(item => item.kind === "agricultural_presence");
    const association = row.brief.evidence.find(item => item.kind === "documented_sensitivity");
    if (!fact || !presence || !association) continue;
    output.situations.push({
      rule: association.associationId, production: row.brief.production, region: row.region,
      pra: row.brief.territory.pra, matchedPra: group.situations.length, weatherEvaluablePra: group.evaluable,
      weatherFactId: fact, rpgYear: presence.sourceYear, cropScope: presence.cropScope,
      source: association.provenance[0], conditions: association.conditions,
    });
    if (new TextEncoder().encode(JSON.stringify(output)).length > MAX_BYTES) output.situations.pop();
    if (output.situations.length === MAX_GROUPS) break;
  }
  return output;
}
