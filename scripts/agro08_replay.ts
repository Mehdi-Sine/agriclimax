import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import type { AgroPayload } from "../apps/web/lib/server/agroclimatic";
import type { AgriculturalDataset } from "../apps/web/features/agriculture/model";
import { evaluateSituation, plansFor, regionalGroups } from "../apps/web/features/agronomic-situations/model";
import { editorialSelection } from "../apps/web/features/agronomic-situations/editorial";
import geography from "../apps/web/data/operational/pra-watch-places.json";

const out = process.argv[2] ?? "work/agro08";
const origin = "https://agriclimax.vercel.app";
const dates = [25, 26, 27, 28, 29].map(day => "2026-11-" + day);

async function read<T>(path: string) {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw Error(`HTTP ${response.status} · ${path}`);
  const body = await response.text();
  return {
    data: JSON.parse(body) as T, bytes: Buffer.byteLength(body), gzipBytes: gzipSync(body).length,
    sha256: createHash("sha256").update(body).digest("hex"),
  };
}

async function main() {
  const plans = plansFor("wet_sequence1");
  const agriculture = await Promise.all(plans.map(async plan => ({
    plan, source: await read<AgriculturalDataset>("/api/agriculture?action=dataset&indicator=" + plan.presence.indicator + "-surf-pra"),
  })));
  const reports = [];
  for (const date of dates) {
    try {
      const journal = await read<{ briefing: { validity: { history_cutoff: string } } }>("/api/journal/edition?date=" + date);
      const end = journal.data.briefing.validity.history_cutoff;
      const start = new Date(Date.parse(end) - 6 * 86_400_000).toISOString().slice(0, 10);
      const path = "/api/agroclimatic?" + new URLSearchParams({ indicator: "wet_sequence1", start, end });
      const { data: payload, ...weatherReceipt } = await read<AgroPayload>(path);
      const weather = new Map(payload.data.map(row => [row.territoryId, row]));
      const began = performance.now();
      const situations = agriculture.flatMap(({ plan, source }) => {
        const rows = new Map(source.data.rows.map(row => ["pra:" + row.code, row]));
        return geography.places.map(place => evaluateSituation(
          plan, { pra: place.id, label: place.name, region: place.region },
          { ...payload.period, indicator: payload.rule.id, nature: "reanalysis", cycle: payload.run, version: payload.source_version },
          weather.get(place.id), source.data, rows.get(place.id),
        ));
      });
      const calculationMs = Math.round(performance.now() - began);
      const counts = { conditional: 0, no_signal: 0, presence_unqualified: 0, weather_unqualified: 0 };
      for (const row of situations) counts[row.state]++;
      const groups = regionalGroups(situations);
      // In this replay the references target the weather route. AGRO-09 will supply briefing evidence IDs.
      const selection = editorialSelection(situations, row => path + "&pra=" + encodeURIComponent(row.brief.territory.pra));
      reports.push({ date, period: { start, end }, weatherReceipt, counts, calculationMs,
        examples: groups.slice(0, 3).map(group => group.situations[0]),
        saone: situations.find(row => row.brief.production === "wheat" && row.brief.territory.pra === "pra:01195"),
        selection, selectionBytes: Buffer.byteLength(JSON.stringify(selection)),
      });
    } catch (error) {
      reports.push({ date, error: String(error) });
    }
  }
  await mkdir(out, { recursive: true });
  await writeFile(join(out, "rejeu.json"), JSON.stringify({
    kind: "replay-from-public-archives", agriculture: agriculture.map(({ plan, source }) => ({
      production: plan.production.id, sha256: source.sha256, bytes: source.bytes, gzipBytes: source.gzipBytes,
    })), reports,
  }, null, 2) + "\n");
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
