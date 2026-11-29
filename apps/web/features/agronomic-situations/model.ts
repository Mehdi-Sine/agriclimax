import { agriculturalValue, type AgriculturalDataset } from "../agriculture/model";
import type { AgroResult } from "../agroclimatic/calculate";
import { isCalendarDate } from "../national/daily-availability";
import { inSeason, type AgronomicBrief } from "../seasonality/model";
import { seasonalPublication } from "../seasonality/publication";
import { SEASON_VERSION, sources } from "../seasonality/registry";

export const ENGINE_VERSION = "agronomic-situations-1.1.0";
const admitted = seasonalPublication(false);
const DAY = 86_400_000;

export function civilMonth(day: string): number | null {
  return isCalendarDate(day) ? new Date(day).getUTCMonth() + 1 : null;
}

export function resolveCalendar(production: string, day: string, region: string,
  confirmedDomain?: "itb-survey-basin" | "storage-potato",
) {
  const entry = admitted.find(item => item.production.id === production && item.calendar);
  const month = civilMonth(day);
  const inDomain = production === "vine" && region === "Occitanie" ||
    production === "sugar-beet" && confirmedDomain === "itb-survey-basin" ||
    production === "potato" && confirmedDomain === "storage-potato";
  if (!entry || month === null || !inDomain) return [];
  return (entry.production.periods ?? []).filter(period => inSeason(period, month));
}

export function plansFor(indicator: string) {
  return admitted.flatMap(({ production, associations }) => {
    const window = associations.find(item => item.indicator === indicator);
    const presence = production.presence;
    return window && presence ? [{ production, window, presence }] : [];
  });
}

export interface Territory {
  pra: string;
  label: string;
  region: string;
}

export interface WeatherPeriod {
  indicator: string;
  nature: "forecast" | "observation" | "reanalysis";
  start: string;
  end: string;
  cycle: string | null;
  version: string;
  operator?: string;
}

export type Plan = ReturnType<typeof plansFor>[number];

export function evaluateSituation(
  plan: Plan, territory: Territory, period: WeatherPeriod,
  weather: AgroResult | undefined, dataset: AgriculturalDataset | undefined, row: AgriculturalDataset["rows"][number] | undefined,
) {
  const { production, presence, window } = plan;
  const indicator = dataset?.indicator;
  const years = indicator?.years.filter(year => Number.isInteger(year) && year <= Number(period.start.slice(0, 4))) ?? [];
  const year = Math.max(...years);
  const agriculture = indicator && agriculturalValue(row, indicator.years, year);
  const qualifiedPresence = indicator?.id === `${presence.indicator}-surf-pra` && indicator.production === presence.indicator && indicator.scale === "pra" && indicator.unit === "ha" && row?.code === territory.pra.slice(4) &&
    /^rpg(?:-|$)/.test(indicator.source_id) && Boolean(indicator.sha256) &&
    agriculture?.status === "available" && agriculture.value !== null &&
    Number.isFinite(agriculture.value) && agriculture.value >= 0;
  const hasPresence = qualifiedPresence && agriculture.value! > 0;
  const days = (Date.parse(period.end) - Date.parse(period.start)) / DAY + 1;
  const threshold = weather?.parameters.threshold;
  const expectedThreshold = window.indicator === "hot" ? threshold :
    window.indicator === "frost" || window.indicator === "field_frost" ? 0 : 1;
  const qualified = /^pra:[0-9A-Z]{5}$/.test(territory.pra) &&
    isCalendarDate(period.start) && isCalendarDate(period.end) &&
    days >= 1 && days <= 30 && (!["frost", "field_frost"].includes(window.indicator) || days === 1) &&
    period.indicator === window.indicator && (period.nature !== "forecast" || Boolean(period.cycle)) &&
    weather?.territoryId === territory.pra && weather.status === "available" && weather.expectedDays === days &&
    weather.observedDays === days && weather.quality?.indicator_eligible && weather.quality.scope === "whole_pra" &&
    weather.unit === "jours" && weather.quality.evidence.fraction !== null &&
    weather.quality.evidence.fraction > 0 && weather.quality.evidence.fraction <= 1.0001 && weather.rule_version && period.version &&
    weather.value !== null && Number.isInteger(weather.value) && weather.value >= 0 && weather.value <= days &&
    threshold != null && Number.isFinite(threshold) && threshold === expectedThreshold &&
    weather.provenance.length > 0 && weather.data_freshness.length > 0;

  const data = qualified && weather ? weather : undefined;
  const state = !data ? "weather_unqualified" : data.value === 0 ? "no_signal" :
    !qualifiedPresence ? "presence_unqualified" : !hasPresence ? "presence_absent" : "conditional";
  const reference = sources[window.reference];
  const evidence: AgronomicBrief["evidence"][number][] = [];
  if (hasPresence) evidence.push({
    kind: "agricultural_presence", pra: territory.pra, sourceYear: year, cropScope: presence.scope,
    hectares: agriculture.value!, data_freshness: String(year), provenance: [indicator.source_id, indicator.sha256],
    quality_flags: ["historical_rpg_declaration"],
  });
  else evidence.push({
    kind: "abstention", about: "presence", reason: qualifiedPresence ? "Surface nulle dans le millésime RPG." : "Présence RPG qualifiée indisponible pour ce rapprochement.",
    data_freshness: "", provenance: [], quality_flags: [],
  });

  const startPeriods = resolveCalendar(production.id, period.start, territory.region);
  const endPeriods = resolveCalendar(production.id, period.end, territory.region);
  const contexts = days <= 30 ? startPeriods.filter(item => endPeriods.includes(item)) : [];
  for (const item of contexts) evidence.push({
    kind: "seasonal_context", domain: item.scope, period: item, confidence: "indicative",
    data_freshness: sources[item.reference].date ?? "", provenance: [sources[item.reference].url], quality_flags: [],
  });
  if (!contexts.length) evidence.push({
    kind: "abstention", about: "context", reason: "Aucun repère admis applicable à toute la période et à ce territoire.",
    data_freshness: "", provenance: [], quality_flags: [],
  });
  if (state === "conditional") evidence.push({
    kind: "documented_sensitivity", domain: window.scope ?? reference.scope, associationId: window.id,
    conditions: window.needs, weatherIndicator: window.indicator,
    data_freshness: reference.date ?? "", provenance: [reference.url], quality_flags: ["field_conditions_unverified"],
  });
  for (const about of ["current_stage", "estimate", "impact"] as const) evidence.push({
    kind: "abstention", about, reason: {
      current_stage: "Stade ou pratique contemporaine à vérifier.",
      estimate: "Aucune estimation phénologique admise disponible.",
      impact: "Aucun constat d’impact associé.",
    }[about], data_freshness: "", provenance: [], quality_flags: [],
  });

  const brief: AgronomicBrief = {
    rule_version: SEASON_VERSION, production: production.id, territory: { pra: territory.pra, label: territory.label },
    evidence, hazard: data && data.value !== null ? { id: period.indicator, nature: period.nature,
      start: period.start, end: period.end, value: data.value, unit: data.unit } : null,
    provenance: [...new Set([...(data?.provenance ?? []), ...evidence.flatMap(item => item.provenance)])],
    data_freshness: [...new Set([...(data?.data_freshness ?? []), ...evidence.map(item => item.data_freshness).filter(Boolean)])],
    quality_flags: [...new Set([...(data?.quality_flags ?? []), ...evidence.flatMap(item => item.quality_flags)])],
  };
  return {
    state, brief, region: territory.region, association: window.id,
    engine_version: ENGINE_VERSION, weather_source_version: data ? period.version : null, weather_version: data?.rule_version ?? null,
    cycle: data && period.nature === "forecast" ? period.cycle : null,
    weather_provenance: data?.provenance ?? [],
    weather_freshness: data?.data_freshness ?? [],
    weather_quality: data?.quality_flags ?? [],
    weather_operator: data ? period.operator ?? null : null,
    weather_support_id: data?.quality?.evidence.support_id ?? null,
    spatial_coverage: data?.quality?.evidence.fraction ?? null, threshold: data?.parameters.threshold ?? null,
  };
}

export type Situation = ReturnType<typeof evaluateSituation>;

export function regionalGroups(rows: readonly Situation[]) {
  const groups = new Map<string, Situation[]>();
  for (const row of rows) {
    const { brief, region, association, cycle, threshold } = row;
    const hazard = brief.hazard;
    if (!hazard) continue;
    const key = JSON.stringify([region, brief.production, association, hazard.id, hazard.nature,
      hazard.start, hazard.end, cycle, threshold, row.weather_version, row.weather_source_version, hazard.unit]);
    const group = groups.get(key) ?? [];
    group.push(row);
    groups.set(key, group);
  }
  return [...groups].map(([key, group]) => ({
    key, region: group[0].region, production: group[0].brief.production,
    evaluable: new Set(group.map(row => row.brief.territory.pra)).size,
    situations: [...new Map(group.filter(row => row.state === "conditional")
      .map(row => [row.brief.territory.pra, row])).values()].sort((a, b) =>
      b.brief.hazard!.value - a.brief.hazard!.value || a.brief.territory.pra.localeCompare(b.brief.territory.pra)),
  })).filter(group => group.situations.length).sort((a, b) =>
    b.situations.length - a.situations.length || a.key.localeCompare(b.key));
}
