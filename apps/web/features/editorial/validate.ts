import Ajv2020 from "ajv/dist/2020";
import selectionSchema from "../../../../contracts/jsonschema/agronomic-selection-2.schema.json";
import geography from "../../data/operational/pra-watch-places.json";
import { agronomicMapPath } from "../agronomic-situations/editorial";
import { plansFor, resolveCalendar } from "../agronomic-situations/model";
import { weatherFactId } from "../agronomic-situations/briefing";
import { ANALYSIS_RULES } from "../agroclimatic/analysis-catalogue";
import { UNIFIED_AGRO_VERSION } from "../climate-quality/calculate";
import { SEASON_VERSION, sources } from "../seasonality/registry";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import schema from "../../../../contracts/jsonschema/editorial-briefing-1.schema.json";
import episodeSchema from "../../../../contracts/jsonschema/climate-episode-memory-1.schema.json";
import type { ClimateEpisode } from "./temporal";
import type { EditorialBriefingBundle } from "./briefing";
import { hash } from "./temporal";
const ajv = new Ajv({ strict: true });
addFormats(ajv);
const check = ajv.compile<EditorialBriefingBundle>(schema);
const checkSelection = addFormats(new Ajv2020({ strict: true })).compile(selectionSchema);
export const BRIEFING_MAX_BYTES = 96 * 1024;

export class BriefingContractError extends Error {
  constructor(readonly diagnostics:{path:string;keyword:string}[]) {super("EDITORIAL_BRIEFING_CONTRACT");}
}
export function assertBriefing(
  value: unknown,
): asserts value is EditorialBriefingBundle {
  if (!check(value))
    throw new BriefingContractError((check.errors??[]).map(e=>({path:e.instancePath,keyword:e.keyword})));
  if (Buffer.byteLength(JSON.stringify(value)) > BRIEFING_MAX_BYTES)
    throw Error("EDITORIAL_BRIEFING_BUDGET");
  if (hash({ ...value, bundle_id: undefined }) !== value.bundle_id)
    throw Error("EDITORIAL_BRIEFING_CHECKSUM");
  const selection = value.agronomic_selection;
  const supported = value.national.facts.filter(fact => fact.weather_support);
  if (selection) {
    if (!checkSelection(selection) || Buffer.byteLength(JSON.stringify(selection)) > 4096 ||
        new Set(selection.situations.map(row => row.rule)).size !== selection.situations.length ||
        new Set(selection.situations.map(row => row.weatherFactId)).size !== selection.situations.length ||
        supported.length !== selection.situations.length) throw Error("EDITORIAL_AGRONOMIC_SELECTION");
    for (const row of selection.situations) {
      const fact = supported.find(item => item.id === row.weatherFactId);
      const support = fact?.weather_support;
      const place = geography.places.find(item => item.id === row.pra);
      const plan = support && plansFor(support.indicator).find(item =>
        item.production.id === row.production && item.window.id === row.rule);
      const rule = ANALYSIS_RULES.find(item => item.id === support?.indicator);
      const context = resolveCalendar(row.production, row.period[0], row.region)
        .find(item => resolveCalendar(row.production, row.period[1], row.region).includes(item));
      if (!fact || !support || !rule || !plan || !place ||
          support.pra !== row.pra || place.name !== row.territoryLabel || place.region !== row.region ||
          support.nature !== row.nature || support.cycle !== row.cycle || support.coverage !== row.coverage ||
          row.nature !== "reanalysis" || row.cycle !== null || row.period[1] > value.validity.history_cutoff ||
          support.operator !== rule.operator || support.threshold !== rule.threshold ||
          fact.rule_version !== (rule.priority ? rule.version : UNIFIED_AGRO_VERSION) ||
          fact.period[0] !== row.period[0] || fact.period[1] !== row.period[1] ||
          fact.value !== row.duration || fact.unit !== rule.unit || fact.id !== weatherFactId(fact) ||
          fact.href !== agronomicMapPath(plan.window.view, rule.id, fact.period, row.pra, support.threshold) ||
          row.map !== fact.href ||
          row.rpgSource !== `rpg-${row.rpgYear}` ||
          (context ? row.context?.label !== context.label || row.context.reference !== sources[context.reference].url : row.context !== null) ||
          row.source !== sources[plan.window.reference].url || row.conditions !== plan.window.needs ||
          row.wording !== plan.window.limits || row.cropScope !== plan.presence.scope || row.rulesVersion !== SEASON_VERSION ||
          row.rpgYear > Number(row.period[0].slice(0, 4)) || row.matchedPra > row.weatherEvaluablePra) {
        throw Error("EDITORIAL_AGRONOMIC_FACT");
      }
    }
  } else if (supported.length) throw Error("EDITORIAL_AGRONOMIC_FACT");
  const agro = value.agro_field ?? [];
  if (new Set(agro.map(summary => summary.indicator)).size !== agro.length ||
      agro.some(summary =>
        summary.rule_version !== (summary.indicator.startsWith("field_") ? "agro-field-1.0.0" : "agro-analysis-1.0.0") ||
        summary.period.end !== value.validity.history_cutoff ||
        Date.parse(summary.period.end) - Date.parse(summary.period.start) !== 6 * 86400000 ||
        summary.maximum_count > summary.evaluable_pra ||
        summary.territories.length > summary.maximum_count ||
        summary.territories.some(pra => pra.value !== summary.maximum),
      )) throw Error("EDITORIAL_AGRO_FIELD_CONTEXT");
  const facts = new Set(value.national.facts.map((f) => f.id)),
    candidates = new Set(value.candidates.map((c) => c.id)),
    comparisons = new Set(value.national.comparisons.map((c) => c.id)),
    windows = new Set(value.seasonal.windows.map((w) => w.id)),
    pubs = new Set(value.documentary.publications.map((p) => p.id));
  if (
    facts.size !== value.national.facts.length ||
    candidates.size !== value.candidates.length ||
    value.candidates.some(
      (c) =>
        c.evidence_ids.some((id) => !facts.has(id)) ||
        !c.evidence_ids.length ||
        c.temporal_ids.some((id) => !comparisons.has(id)) ||
        c.seasonal_window_ids.some((id) => !windows.has(id)) ||
        c.news_ids.some((id) => !pubs.has(id)),
    ) ||
    value.contributions.some((c) => !facts.has(c.fact_id)) ||
    value.journal_proposals.headline_candidate_ids.some(
      (id) =>
        !candidates.has(id) ||
        !value.candidates.find((c) => c.id === id)?.rationale.fresh,
    ) ||
    value.documentary.links.some((l) => !pubs.has(l.publication_id))
  )
    throw Error("EDITORIAL_BRIEFING_REFERENCES");
  if (
    value.documentary.weak_matches.some(
      (l) =>
        l.relation !== "documentary-candidate" || !pubs.has(l.publication_id),
    )
  )
    throw Error("WEAK_DOCUMENTARY_REFERENCE");
  for (const c of value.candidates)
    if (c.nature === "forecast" && c.temporal_ids.length)
      throw Error("FORECAST_OBSERVED_TREND");
  for (const c of value.national.comparisons)
    if (
      (c.kind === "historical_evolution" && c.change.nature === "forecast") ||
      (c.kind === "forecast_revision" && c.change.nature !== "forecast")
    )
      throw Error("TEMPORAL_NATURE");
  for (const f of value.national.facts)
    if (
      !f.provenance.length ||
      !f.data_freshness.length ||
      f.period[0] > f.period[1]
    )
      throw Error("EDITORIAL_FACT_PROVENANCE");
}

const checkMemory = ajv.compile<{
  version: "climate-episode-memory-1";
  cutoff: string;
  episodes: ClimateEpisode[];
}>(episodeSchema);
export function assertEpisodeMemory(value: unknown): asserts value is {
  version: "climate-episode-memory-1";
  cutoff: string;
  episodes: ClimateEpisode[];
} {
  if (!checkMemory(value))
    throw Error(
      "EPISODE_MEMORY_CONTRACT: " + ajv.errorsText(checkMemory.errors),
    );
  for (const e of value.episodes)
    if (
      e.observations.length !== e.duration_days ||
      e.observations[0].date !== e.documented_start ||
      e.observations.at(-1)!.date !== e.documented_end ||
      (e.status === "ended" && e.closed_at === null)
    )
      throw Error("EPISODE_MEMORY_CONTINUITY");
}
