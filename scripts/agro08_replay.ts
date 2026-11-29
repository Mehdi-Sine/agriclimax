import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AgroPayload } from "../apps/web/lib/server/agroclimatic";
import type { AgriculturalDataset } from "../apps/web/features/agriculture/model";
import type { EditorialFact } from "../apps/web/features/journal/model";
import { evaluateSituation, plansFor } from "../apps/web/features/agronomic-situations/model";
import { bindAgronomicFacts } from "../apps/web/features/agronomic-situations/briefing";
import { editorialSelection } from "../apps/web/features/agronomic-situations/editorial";
import geography from "../apps/web/data/operational/pra-watch-places.json";

const out = process.argv[2] ?? "work/agro08b";
const integration = process.argv.includes("--agro09");
const origin = "https://agriclimax.vercel.app";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
type Edition = {
  briefing: { validity: { history_cutoff: string }; national: { facts: EditorialFact[] } };
  draft: { headline: { text: string; evidence_ids: string[] } };
};

async function read<T>(path: string) {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(65_000) });
  if (!response.ok) throw Error(`HTTP ${response.status} · ${path}`);
  return await response.json() as T;
}

const agriculture = new Map<string, Promise<AgriculturalDataset>>();
function dataset(id: string) {
  let result = agriculture.get(id);
  if (!result) {
    result = read<AgriculturalDataset>("/api/agriculture?action=dataset&indicator=" + id + "-surf-pra");
    agriculture.set(id, result);
  }
  return result;
}

async function inventory(indicator: string, start: string, end: string, threshold: number, witness?: string) {
  const query = new URLSearchParams({ indicator, start, end, threshold: String(threshold) });
  if (witness) query.set("pra", witness);
  const path = "/api/agroclimatic?" + query;
  const payload = await read<AgroPayload>(path);
  assert.equal(payload.rule.id, indicator);
  assert.deepEqual(payload.period, { start, end, timezone: "UTC" });
  assert.equal(payload.parameters.threshold, threshold);
  const weather = new Map(payload.data.map(row => [row.territoryId, row]));
  assert.equal(weather.size, 713);
  const histogram: Record<string, number> = {};
  const supports: Record<string, number> = {};
  for (const row of weather.values()) {
    const key = String(row.value);
    histogram[key] = (histogram[key] ?? 0) + 1;
    const scope = row.quality?.state ?? "missing";
    supports[scope] = (supports[scope] ?? 0) + 1;
  }
  const runs = await Promise.all(plansFor(indicator).map(async plan => {
    const source = await dataset(plan.presence.indicator);
    const rows = new Map(source.rows.map(row => ["pra:" + row.code, row]));
    const situation = (place: typeof geography.places[number]) => evaluateSituation(
      plan, { pra: place.id, label: place.name, region: place.region },
      { ...payload.period, indicator, nature: "reanalysis", cycle: payload.run, version: payload.source_version, operator: payload.rule.operator },
      weather.get(place.id), source, rows.get(place.id),
    );
    const results = geography.places.map(situation);
    assert.deepEqual(results, geography.places.map(situation));
    const counts = { conditional: 0, no_signal: 0, presence_unqualified: 0, presence_absent: 0, weather_unqualified: 0 };
    for (const row of results) counts[row.state]++;
    const dispositions = hash(JSON.stringify(results.map(row => [row.brief.territory.pra, row.state])));
    return { production: plan.production.id, counts, dispositions, results };
  }));
  const selected = witness ? weather.get(witness) : undefined;
  const daily = selected?.series.map(item => [item.date, item.value] as const);
  if (daily?.length && indicator === "wet_sequence1") {
    let run = 0, longest = 0;
    for (const [, mm] of daily) {
      run = mm !== null && mm >= threshold ? run + 1 : 0;
      longest = Math.max(run, longest);
    }
    assert.equal(longest, selected?.value);
  }
  return { path, indicator, start, end, threshold, operator: payload.rule.operator,
    sourceVersion: payload.source_version, histogram, supports,
    weatherValuesSha256: hash(JSON.stringify([...weather].map(([pra, row]) => [pra, row.value, row.quality?.state]).sort())),
    evidence: selected ? { pra: witness, value: selected.value, daily } : null,
    counts: runs.map(({ production, counts, dispositions }) => ({ production, counts, dispositions })),
    rows: runs.flatMap(run => run.results) };
}

async function main() {
  const reports = await Promise.all([25, 26, 27, 28, 29].map(async day => {
    const date = "2026-11-" + day;
    const edition = await read<Edition>("/api/journal/edition?date=" + date);
    const end = edition.briefing.validity.history_cutoff;
    const start = new Date(Date.parse(end) - 6 * 86_400_000).toISOString().slice(0, 10);
    const { rows, ...receipt } = await inventory("wet_sequence1", start, end, 1, "pra:01195");
    const facts = edition.briefing.national.facts;
    const baseline = editorialSelection(rows, facts);
    const frost = integration ? await inventory("field_frost", end, end, 0) : null;
    const enriched = integration ? bindAgronomicFacts([...rows, ...(frost?.rows ?? [])], facts) : null;
    const selection = enriched?.selection ?? baseline;
    return { date, headline: edition.draft.headline, briefingFacts: facts.map(({ id, rule_version, period, unit }) =>
      ({ id, rule_version, period, unit })), ...receipt, selection,
      selectionBytes: Buffer.byteLength(JSON.stringify(selection)),
      ...(enriched ? {
        baseline: { selection: baseline, bytes: Buffer.byteLength(JSON.stringify(baseline)) },
        factsBefore: facts.length, factsConstructed: enriched.newFacts,
        evaluated: rows.length + (frost?.rows.length ?? 0), frostCounts: frost?.counts,
        compatibleFacts: enriched.compatibleFacts,
        briefingDeltaBytes: Buffer.byteLength(JSON.stringify({
          ...edition.briefing, agronomic_selection: selection,
          national: { ...edition.briefing.national, facts: [...facts, ...enriched.newFacts] },
        })) - Buffer.byteLength(JSON.stringify(edition.briefing)),
      } : { exclusion: "Aucun fait compatible indexé à la PRA pour wet_sequence1 dans le briefing publié." }) };
  }));
  const contrasts = [
    ["wet_sequence1", "2026-10-02", "2026-10-02", 1],
    ["field_dry_sequence", "2026-11-15", "2026-11-21", 1],
    ["field_frost", "2026-11-21", "2026-11-21", 0],
    ["frost", "2026-11-21", "2026-11-21", 0],
  ] as const;
  const cases = integration ? [] : await Promise.all(contrasts.map(async ([indicator, start, end, threshold]) => {
    const { rows, ...receipt } = await inventory(indicator, start, end, threshold);
    assert.equal(rows.length, receipt.counts.length * 713);
    return receipt;
  }));
  await mkdir(out, { recursive: true });
  await writeFile(join(out, integration ? "rejeux.json" : "qualification.json"), JSON.stringify({ reports, contrasts: cases }, null, 2) + "\n");
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
