// Local CLI. Read only private archive and memory files, emit a factual review.
import { readFileSync } from "node:fs";
import { verifyArchive } from "./archive";
import { localCandidates, proposeAgro10 } from "./agro10";
import { operationalConfig, operationalPayload } from "./generate-operational";
import { EDITION_CAP_EUR, rankEditorialEvents, type EditorialMemory } from "./editorial-line";
import { budgetReport } from "./budget";
import { resolveLocalFigureReferences } from "./local-figure";
import { fallbackDraft } from "./fallback";
import { validateDraft } from "./validate";

for (const path of process.argv.slice(2)) {
  const a: unknown = JSON.parse(readFileSync(path, "utf8"));
  verifyArchive(a, false);
  const memory: EditorialMemory[] = JSON.parse(readFileSync(path + ".memory", "utf8"));
  const before = a.briefing;
  const eligible = localCandidates(before);
  const b = proposeAgro10(before, memory);
  const prior = rankEditorialEvents(before, memory);
  const ranked = rankEditorialEvents(b, memory);
  const config = { ...operationalConfig(a.parameters.model), max_edition_eur: EDITION_CAP_EUR };
  const baseline = operationalPayload(before, config, a.map_selection, memory, true);
  const request = operationalPayload(b, config, a.map_selection, memory, true);
  if (!request.payload) throw Error("AGRO10_NO_PAYLOAD");
  const report = budgetReport(request.payload, config, [], a.generated_at);
  if (!report.allowed) throw Error("AGRO10_BUDGET");
  const sent = JSON.parse(request.payload);
  console.log(`\n## ${a.date}\n\n${a.prompt_version} → ${request.skill?.version ?? "sans corpus"}. Borne ${report.reserved_eur} €. Cartes IA ${baseline.map_request_included ? "oui" : "non"} → ${request.map_request_included ? "oui" : "non"}. Mémoire ${memory.length}. Situations admissibles ${eligible.length}.\n`);
  console.log("Rang avant | Rang après | Score après | Facteurs | Sujet | Fait | Fenêtres ou règle | Preuve");
  console.log("---:|---:|---:|---|---|---|---|---");
  for (const c of [...before.candidates, ...eligible]) {
    const i = prior.findIndex(x => x.candidate.id === c.id);
    const j = ranked.findIndex(x => x.candidate.id === c.id);
    const row = b.agronomic_selection?.situations.find(s => c.evidence_ids.includes(s.weatherFactId));
    const facts = c.evidence_ids.map(id => b.national.facts.find(f => f.id === id)!);
    const factors = j < 0 ? "–" : Object.entries(ranked[j].factors)
      .filter(([, value]) => value > 0).map(([key, value]) => key + " " + Number(value.toFixed(2))).join(", ");
    console.log([i+1 || "–", j+1 || "–", ranked[j]?.score.toFixed(2) ?? "–", factors, c.title,
      facts.map(f => f.text).join(" "), row ? [row.rule, row.pra, row.period.join(" / "), row.conditions].join(" · ") : c.seasonal_window_ids.join(", "),
      c.evidence_ids.join(", ")].join(" | "));
  }
  if (!eligible.length) console.log("\nAbstention agricole. Aucun fait local admissible.");
  for (const {candidate: c} of ranked.filter(r => eligible.some(e => e.id === r.candidate.id))) {
    const id = c.evidence_ids[0];
    if (!sent.briefing.candidates.some((x: {id:string; evidence_ids:string[]}) =>
      x.id === c.id && x.evidence_ids.includes(id)) ||
      !sent.editorial_line.agricultural_references.some((x: {weather_fact_id:string}) =>
        x.weather_fact_id === id)) throw Error("AGRO10_WIRE");
    const draft = fallbackDraft(b);
    draft.secondary_candidate_ids = [c.id];
    const figure = validateDraft(resolveLocalFigureReferences({
      ...draft, key_figures: [{ local_fact_id: id }],
    }, b), b);
    if (figure.errors.length) throw Error(figure.errors.join(", "));
    draft.article.push({ kind: "question", text: c.question, evidence_ids: [id], seasonal_ids: [] });
    const validation = validateDraft(draft, b);
    console.log(`\nChiffre local · ${figure.status}. Question expérimentale · ${c.question} · ${validation.status}${validation.errors.join(", ")}`);
    if (validation.errors.length) process.exitCode = 1;
  }
}
