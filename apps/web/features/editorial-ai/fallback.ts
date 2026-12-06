import { comparableRegions, phenomenonLabel, rankEditorialEvents, type EditorialMemory } from "./editorial-line";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import type { Block, EditorialDraft } from "./model";
export function fallbackDraft(b: EditorialBriefingBundle): EditorialDraft {
  const literal = (
    text: string,
    evidence_ids: string[] = [],
    kind: Block["kind"] = "limitation",
  ): Block => ({ text, evidence_ids, seasonal_ids: [], kind });
  const c = b.candidates[0],
    fs = c?.evidence_ids ?? [];
  return {
    version: "editorial-draft-1",
    bundle_id: b.bundle_id,
    edition_date: b.edition_date,
    main_candidate_id: c?.id ?? null,
    decision: literal("Édition expérimentale de secours établie à partir des faits disponibles."),
    alternatives: [],
    secondary_candidate_ids: [],
    headline: literal(
      "Le point agroclimatique : des faits à mettre en perspective",
    ),
    lead: literal(
      "Cette édition expérimentale de secours rassemble les données disponibles et leurs limites. " +
      (c?.nature === "forecast"
        ? "L’article présente des prévisions issues des modèles, pour les périodes indiquées."
        : c?.nature === "reanalysis"
          ? "L’article présente une réanalyse historique, pour les périodes indiquées."
          : "Les sources et les périodes restent celles des faits disponibles."),
    ),
    article: fs.map((id) =>
      literal(b.national.facts.find((f) => f.id === id)!.text, [id], "fact"),
    ),
    key_figures: [],
    regions: [],
    productions: b.contributions
      .filter(
        (x, i, a) => a.findIndex((y) => y.production === x.production) === i,
      )
      .map((p) => ({
        production_id: p.production,
        blocks: [
          literal(
            b.national.facts.find((f) => f.id === p.fact_id)!.text,
            [p.fact_id],
            "fact",
          ),
        ],
      })),
    news_ids: [],
    illustration_ids: [],
    limitations: [
      literal(
        "Les fenêtres saisonnières sont théoriques. Aucun stade réel ni effet sur les récoltes n’est déduit.",
      ),
    ],
  };
}

/** Article built from verbatim qualified facts. New labels still pass full validation. */
export function editorialFallback(b: EditorialBriefingBundle, memory: EditorialMemory[]): EditorialDraft {
  const base = fallbackDraft(b);
  const candidates = rankEditorialEvents(b, memory).map(row => row.candidate)
    .filter(c => c.evidence_ids.length && phenomenonLabel[c.phenomenon]);
  const main = candidates[0];
  if (!main) return base;
  const contrast = candidates.find(row => comparableRegions(main, row));
  const other = candidates.find(row => row.phenomenon !== main.phenomenon);
  const selected = [main, ...(contrast ? [contrast] : []), ...(other ? [other] : [])];
  const evidence = new Map(b.national.facts.map(fact => [fact.id, fact]));
  const facts = [...new Set(selected.flatMap(c => c.evidence_ids))]
    .flatMap(id => {
      const fact = evidence.get(id);
      return fact ? [{ kind: "fact" as const, text: fact.text, evidence_ids: [id], seasonal_ids: [] }] : [];
    });
  const title = (c: typeof main) => {
    const label = phenomenonLabel[c.phenomenon];
    const source = c.nature === "forecast" ? "dans les prévisions" : "dans la réanalyse historique";
    const text = `${label} ${source} · ${c.regions.join(" et ")}`;
    const partial = c.evidence_ids.some(id => evidence.get(id)?.quality_flags.some(q => /partial/i.test(q)));
    return partial ? `${text} (couverture partielle)` : text;
  };
  return {
    ...base,
    main_candidate_id: main.id,
    secondary_candidate_ids: selected.slice(1).map(c => c.id),
    headline: { kind: "fact", text: title(main), evidence_ids: main.evidence_ids, seasonal_ids: [] },
    lead: { ...base.lead, text: "Édition de secours. Les faits ci-dessous précisent les territoires et les périodes couverts par chaque source." },
    article: facts,
  };
}
