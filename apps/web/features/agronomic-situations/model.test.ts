import { resolveLocalFigureReferences } from "../editorial-ai/local-figure";
import example from "../../../../docs/codex/task33/evidence/briefing-example.json";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import { hash } from "../editorial/temporal";
import { localCandidates, proposeAgro10 } from "../editorial-ai/agro10";
import { fallbackDraft } from "../editorial-ai/fallback";
import { validateDraft } from "../editorial-ai/validate";

import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import selectionSchema from "../../../../contracts/jsonschema/agronomic-selection-2.schema.json";
import { describe, expect, it, vi } from "vitest";
import type { AgriculturalDataset } from "../agriculture/model";
import { calculate, type AgroResult } from "../agroclimatic/calculate";
import { ANALYSIS_RULES } from "../agroclimatic/analysis-catalogue";
import { agronomicSituationsPublished, fao56Documentary, seasonalPublication } from "../seasonality/publication";
import { qualifyCoverage } from "../climate-quality/policy";
import { calendarDays } from "../national/daily-availability";
import type { EditorialFact } from "../journal/model";
import { bindAgronomicFacts } from "./briefing";
import { editorialSelection, type WeatherFactSupport } from "./editorial";
import { civilMonth, evaluateSituation, plansFor, regionalGroups, resolveCalendar } from "./model";

const pra = { pra: "pra:01195", label: "Vallée de la Saône", region: "Auvergne-Rhône-Alpes" };
const plan = plansFor("wet_sequence1")[0];
const period = { indicator: "wet_sequence1", nature: "reanalysis", start: "2026-11-15",
  end: "2026-11-15", cycle: null, version: "synthetic", operator: "longestAtLeast" } as const;
const complete = qualifyCoverage(1, "sequence", {
  fraction: 1, support_id: "fixture", mask: "native_valid_cells", represented_area_m2: null,
  available_days: 1, expected_days: 1, continuous: true, homogeneous: true,
  method: "pra-native-1", estimate_certificate: null, reference_compatible: false,
});
const weather: AgroResult = {
  quality: complete, territoryId: pra.pra, value: 1, normal: null, anomaly: null, status: "available", reason: null,
  unit: "jours", observedDays: 1, expectedDays: 1, coverage: 1, rule_version: "synthetic",
  parameters: { threshold: 1 }, data_freshness: ["2026-11-15"], provenance: ["synthetic"], quality_flags: [],
  scientific_status: "exploratory", episodes: 1, longest: 1, signals: [], series: [],
};
const dataset: AgriculturalDataset = {
  indicator: { id: "rpg-group-1-surf-pra", production: "rpg-group-1", label: "Blé tendre", variable: "SURF",
    variable_label: "Surface", unit: "ha", scale: "pra", years: [2025, 2027], source_id: "rpg-2025",
    sha256: "fixture", unit_note: "Déclarations" },
  rows: [{ code: "01195", name: "Vallée de la Saône", values: [421, 2000], statuses: ["available", "available"],
    quality_code: "fixture", source_anomalies: {} }],
};
const evaluate = (row?: AgroResult, source = dataset) => evaluateSituation(plan, pra, period, row, source, source.rows[0]);

describe("rapprochement agronomique hors ligne", () => {
  it("reste conditionnel même avec un signal et une déclaration agricole documentée", () => {
    const row = evaluate(weather);
    expect(row.state).toBe("conditional");
    expect(row.brief.evidence).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: "agricultural_presence", sourceYear: 2025, hectares: 421 }),
      expect.objectContaining({ kind: "abstention", about: "current_stage" }),
      expect.objectContaining({ kind: "abstention", about: "impact" }),
    ]));
    expect(row.brief.evidence.some(item => ["current_observation", "estimate", "observed_impact"].includes(item.kind))).toBe(false);
  });

  it("distingue support incomplet, absence de signal et présence insuffisante", () => {
    expect(evaluate().state).toBe("weather_unqualified");
    expect(evaluate({ ...weather, quality: { ...complete, scope: "observed_area" } }).state).toBe("weather_unqualified");
    expect(evaluate({ ...weather, territoryId: "pra:33128" }).state).toBe("weather_unqualified");
    expect(evaluate({ ...weather, parameters: { threshold: 2 } }).state).toBe("weather_unqualified");
    expect(evaluate({ ...weather, value: 0 }).state).toBe("no_signal");
    expect(evaluate(weather, { ...dataset, rows: [{ ...dataset.rows[0], values: [0, 0] }] }).state).toBe("presence_absent");
    expect(evaluate(weather, { ...dataset, rows: [] }).state).toBe("presence_unqualified");
    expect(evaluate(weather, { ...dataset, rows: [{ ...dataset.rows[0], code: "33128" }] }).state).toBe("presence_unqualified");
    expect(evaluateSituation(plan, pra, { ...period, nature: "forecast" }, weather, dataset, dataset.rows[0]).state).toBe("weather_unqualified");
    for (const candidate of ["ice_days", "warm_nights20"]) expect(plansFor(candidate)).toEqual([]);
    expect(plansFor("wet_sequence1").map(item => item.window.id)).toEqual(["cereal-wet-sowing", "cereal-wet-sowing"]);
  });

  it("traverse les 1 461 dates de recette sans I/O ni modèle phénologique", () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(Error("réseau hors service"));
    try {
      let days = 0;
      for (const year of [2026, 2027, 2028, 2030]) {
        const dates = calendarDays(year + "-01-01", year + "-12-31");
        expect(dates).toHaveLength(year === 2028 ? 366 : 365);
        for (const day of dates) {
          const window = { ...period, start: day, end: day };
          const contexts = resolveCalendar("vine", day, "Occitanie");
          for (const region of ["Corse", "Bretagne", "Auvergne-Rhône-Alpes"]) {
            expect(resolveCalendar("vine", day, region)).toEqual([]);
          }
          const month = civilMonth(day)!;
          expect(contexts.length).toBe([1, 2, 3, 5, 6, 8, 9, 10, 12].includes(month) ? 1 : 0);
          const scenario = (month - 1) % 4;
          const row = evaluateSituation(plan, pra, window, scenario === 0 ? undefined :
            { ...weather, value: scenario === 1 ? 0 : 1 }, dataset, scenario === 2 ? undefined : dataset.rows[0]);
          expect(row.state).toBe(["weather_unqualified", "no_signal", "presence_unqualified", "conditional"][scenario]);
          expect(JSON.stringify(row)).toBe(JSON.stringify(evaluateSituation(plan, pra, window, scenario === 0 ? undefined :
            { ...weather, value: scenario === 1 ? 0 : 1 }, dataset, scenario === 2 ? undefined : dataset.rows[0])));
          days++;
        }
      }
      expect(days).toBe(1461);
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });

  it("respecte le domaine de filière et le 29 février", () => {
    expect(civilMonth("2027-02-29")).toBeNull();
    expect(resolveCalendar("vine", "2028-02-29", "Occitanie")[0]?.label).toContain("Taille");
    expect(resolveCalendar("sugar-beet", "2026-10-19", "Occitanie")).toEqual([]);
    expect(resolveCalendar("sugar-beet", "2026-10-19", "Occitanie", "itb-survey-basin")).toHaveLength(1);
    expect(resolveCalendar("potato", "2026-10-19", "Corse", "storage-potato")).toHaveLength(1);
  });

  it.each([
    ["frost", "vine-frost-budburst", "2026-04-08", 0, "Corse"],
    ["field_frost", "cereal-frost", "2026-01-18", 0, "Auvergne-Rhône-Alpes"],
    ["hot", "wheat-hot-grainfill", "2026-07-18", 30, "Bretagne"],
    ["field_dry_sequence", "rape-dry-establishment", "2026-09-06", 1, "Occitanie"],
  ] as const)("isole la sensibilité et l’aléa de %s dans un cas synthétique", (indicator, association, day, threshold, region) => {
    const selected = plansFor(indicator)[0];
    const source = { ...dataset, indicator: {
      ...dataset.indicator, id: selected.presence.indicator + "-surf-pra", production: selected.presence.indicator,
    } };
    const result = evaluateSituation(selected, { ...pra, region },
      { ...period, indicator, start: day, end: day },
      { ...weather, parameters: { threshold } }, source, source.rows[0]);
    expect(result.state).toBe("conditional");
    expect(result.brief.evidence).toContainEqual(expect.objectContaining({
      kind: "documented_sensitivity", associationId: association, weatherIndicator: indicator,
    }));
    expect(result.brief.evidence).toContainEqual(expect.objectContaining({ kind: "abstention", about: "impact" }));
  });

  it.each([
    ["wet_sequence1", 1, 0.99, 1, 1.01, [0, 1, 1]],
    ["field_dry_sequence", 1, 0.99, 1, 1.01, [1, 0, 0]],
    ["field_frost", 0, -0.01, 0, 0.01, [1, 0, 0]],
    ["frost", 0, -0.01, 0, 0.01, [1, 0, 0]],
    ["hot", 30, 29.99, 30, 30.01, [0, 0, 1]],
  ] as const)("applique la comparaison météo de %s sous, au et au-dessus du seuil", (id, threshold, below, exact, above, expected) => {
    const rule = ANALYSIS_RULES.find(item => item.id === id)!;
    const actual = [below, exact, above].map(value => calculate(pra.pra, [{
      pra: pra.pra, date: period.start, values: { [rule.variables[0]]: value },
      complete: true, compatible: true, nature: "reanalysis", source: "synthetic", run: null,
      freshness: "synthetic", provenance: ["synthetic"], quality_flags: [],
    }], period.start, period.end, rule, threshold).value);
    expect(actual).toEqual(expected);
  });

  it("sépare la publication dans Analyse des références documentaires et des modèles", () => {
    expect(agronomicSituationsPublished).toBe(true);
    expect(new Set(fao56Documentary).size).toBe(18);
    expect(fao56Documentary).not.toContain("permanent-grassland");
    expect(fao56Documentary).not.toContain("temporary-grassland");
    expect(new Set(seasonalPublication(false).flatMap(item => item.associations.map(rule => rule.id))).size).toBe(5);
    expect(plansFor("fao56-standard-etc")).toEqual([]);
  });

  it("groupe sur des supports comparables et borne la synthèse", () => {
    const row = evaluate(weather);
    expect(regionalGroups([row, evaluate({ ...weather, value: 0 })])[0].evaluable).toBe(1);
    const fact: EditorialFact = {
      id: "fact-abcdef", text: "Jour humide", value: 1, unit: "jours",
      period: [period.start, period.end], source: "synthetic", rule_version: "synthetic",
      provenance: ["synthetic"], quality_flags: [], data_freshness: [], href: "/analyse",
    };
    const support: WeatherFactSupport = { id: fact.id, pra: pra.pra, indicator: period.indicator,
      nature: period.nature, cycle: null, threshold: 1, operator: period.operator, support_id: "fixture", coverage: 1 };
    for (const change of [{ cycle: "2026-11-14" }, { coverage: .9 }, { operator: "atLeast" }, { support_id: "other" }]) {
      expect(editorialSelection([row], [fact], [{ ...support, ...change }]).situations).toHaveLength(0);
    }
    expect(editorialSelection([row], [], [support]).situations).toHaveLength(0);
    expect(editorialSelection([row], [fact]).situations).toHaveLength(0);
    expect(editorialSelection([row], [fact], [{ ...support, pra: "pra:33128" }]).situations).toHaveLength(0);
    expect(editorialSelection([row], [fact], [{ ...support, indicator: "wet_days1" }]).situations).toHaveLength(0);
    expect(editorialSelection([row], [{ ...fact, value: 2 }], [support]).situations).toHaveLength(0);
    expect(editorialSelection([row], [{ ...fact, period: ["2026-11-14", period.end] }], [support]).situations).toHaveLength(0);
    expect(editorialSelection([{ ...row, brief: { ...row.brief, territory: { ...pra, label: "é".repeat(2500) } } }], [fact], [support]).situations).toHaveLength(0);
    const output = editorialSelection([row, row], [fact], [support]);
    const validate = addFormats(new Ajv2020()).compile(selectionSchema);
    expect(validate(output), JSON.stringify(validate.errors)).toBe(true);
    expect(output.situations).toHaveLength(1);
    expect(output.situations[0]).toMatchObject({
      weatherFactId: fact.id, rpgYear: 2025, matchedPra: 1,
    });
  });
});

it("reuses an existing compatible fact and constructs a stable fallback only from qualified input", () => {
  const row = evaluate(weather);
  const first = bindAgronomicFacts([row], []);
  expect(first.selection.situations).toHaveLength(1);
  expect(first.newFacts).toHaveLength(1);
  expect(bindAgronomicFacts([row], first.newFacts)).toMatchObject({
    selection: first.selection,
    newFacts: [],
    compatibleFacts: 1,
  });
  expect(bindAgronomicFacts([evaluate({ ...weather, value: 0 })], []).newFacts).toEqual([]);
});

function agriculturalFixture() {
  const b = structuredClone(example) as unknown as EditorialBriefingBundle;
  const day = b.validity.history_cutoff;
  const rule = ANALYSIS_RULES.find(r => r.id === period.indicator)!;
  const situation = evaluateSituation(plan, { ...pra, label: "VALLEE DE LA SAONE - 01" },
    { ...period, start: day, end: day, version: rule.version },
    { ...weather, rule_version: rule.version, data_freshness: [day] }, dataset, dataset.rows[0]);
  const { selection, newFacts } = bindAgronomicFacts([situation], []);
  b.agronomic_selection = selection;
  b.national.facts.push(...newFacts);
  b.bundle_id = hash({ ...b, bundle_id: undefined });
  return b;
}

describe("AGRO-10", () => {
  it("abstention sans preuve et refus d’une liaison altérée", () => {
    const empty = example as unknown as EditorialBriefingBundle;
    expect(proposeAgro10(empty, [])).toBe(empty);
    const b = agriculturalFixture();
    expect(localCandidates(b)).toHaveLength(1);
    b.agronomic_selection!.situations[0].pra = "pra:33128";
    b.bundle_id = hash({ ...b, bundle_id: undefined });
    expect(() => localCandidates(b)).toThrow();
  });
  it("conserve un sujet admissible dans douze candidats sans modifier la source", () => {
    const b = agriculturalFixture();
    const [local] = localCandidates(b);
    const next = proposeAgro10(b, []);
    expect(next.candidates).toHaveLength(12);
    expect(next.candidates).toContainEqual(local);
    expect(b.candidates).not.toContainEqual(local);
    expect(next.journal_proposals.headline_candidate_ids).not.toContain(local.id);
    expect(proposeAgro10(next, [])).toEqual(next);
  });
  it("sélection secondaire sans citation puis question locale et contrôle du territoire", () => {
    const b = proposeAgro10(agriculturalFixture(), []);
    const [c] = localCandidates(b);
    const draft = fallbackDraft(b);
    draft.secondary_candidate_ids = [c.id];
    expect(draft.article.some(block => block.evidence_ids.includes(c.evidence_ids[0]))).toBe(false);
    expect(validateDraft(draft, b).errors).not.toContain("CANDIDATE_REFERENCE");
    const cited = resolveLocalFigureReferences({
      ...draft, key_figures: [{ local_fact_id: c.evidence_ids[0] }],
    }, b);
    expect(cited).toMatchObject({ key_figures: [{ fact_id: c.evidence_ids[0], pra_id: pra.pra }] });
    expect(validateDraft(cited, b).errors).toEqual([]);
    draft.article.push({ kind: "question", text: c.question, evidence_ids: c.evidence_ids, seasonal_ids: [] });
    expect(validateDraft(draft, b).errors).toEqual([]);
    draft.article.at(-1)!.text = "Que vérifier ailleurs ?";
    expect(validateDraft(draft, b).errors).toContain("AGRONOMIC_QUESTION_SCOPE");
  });
});
