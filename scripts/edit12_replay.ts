/** Offline replay of pre-existing snapshots, operator diagnostics and point-in-time memory. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { editorialPayload } from "../apps/web/features/editorial-ai/budget";
import { EDITION_CAP_EUR, type EditorialMemory } from "../apps/web/features/editorial-ai/editorial-line";
import { operationalConfig, operationalPayload } from "../apps/web/features/editorial-ai/generate-operational";
import { inputTokenBound, requestBody, type ProviderResult } from "../apps/web/features/editorial-ai/provider";
import { cost } from "../apps/web/features/editorial-ai/config";
import { chooseDaily, dailyRequest, verifyDailySelection, type DailySelection } from "../apps/web/features/editorial-map-selection/daily";
import { rankCatalogue } from "../apps/web/features/editorial-map-selection/rank";
import { verifySnapshot, type DailyEditorialSnapshot } from "../apps/web/features/nightly/snapshot";

const dir = process.argv[2] ?? "work/edit12";
const parse = <T>(name: string): T => JSON.parse(readFileSync(join(dir, name + ".json"), "utf8")) as T;
const sizes = (v: object) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Buffer.byteLength(JSON.stringify(x))]));
const dates = Array.from({length: 6}, (_, i) => `2026-12-0${i + 1}`);
const rows = dates.map(date => {
  const snapshot = parse<DailyEditorialSnapshot>("snapshot_read-" + date);
  verifySnapshot(snapshot);
  const briefing = snapshot.briefing;
  if (!briefing || snapshot.edition_date !== date) throw Error("EDIT12_REPLAY_SNAPSHOT");
  const history = parse<{diagnostics: {kind: string; selection?: DailySelection; result?: ProviderResult}[]}>("edition_context-" + date);
  const archivedMaps = history.diagnostics.find(d => d.kind === "map_selection_request")?.selection;
  // Diagnostics travel as JSONB. Rebuild the ranking from its cards in runtime order.
  const maps = archivedMaps ? chooseDaily(
    rankCatalogue(archivedMaps.ranking.ranked.map(row => row.card), {min_score: archivedMaps.ranking.policy.min_score, max_cards: 6}),
    archivedMaps.maps_sha256,
  ) : undefined;
  const receipt = history.diagnostics.find(d => d.kind === "provider_response")?.result;
  const memory = parse<EditorialMemory[]>("recent-" + date).filter(row => row.date < date);
  const config = operationalConfig(receipt?.model ?? "gpt-6.1-terra");
  const historical = editorialPayload(briefing, [], maps ? dailyRequest(maps.ranking) : undefined);
  const baseline = operationalPayload(briefing, config, maps, memory);
  function measure(payload: string | null) {
    if (!payload) return null;
    const tokens = inputTokenBound(payload, config);
    const estimated = cost(tokens, config.max_output_tokens, config.pricing);
    const body = requestBody(payload, config);
    return { request_bytes: Buffer.byteLength(JSON.stringify(body)), input_token_upper_bound: tokens, output_reserved: config.max_output_tokens, reasoning_effort: body.reasoning?.effort,
      max_eur: estimated, margin_eur: Math.round((EDITION_CAP_EUR - estimated) * 1e6) / 1e6,
      components_bytes: {...sizes(JSON.parse(body.input[0].content[0].text)), instructions: Buffer.byteLength(body.instructions),
        output_schema: Buffer.byteLength(JSON.stringify(body.text.format.schema))} };
  }
  const start = performance.now();
  const effective = operationalPayload(briefing, config, maps, memory, true);
  const elapsed_ms = Math.round((performance.now() - start) * 100) / 100;
  const mapControl = maps;
  if (mapControl) verifyDailySelection(mapControl);
  const deterministicMaps = mapControl?.response.priority.concat(mapControl.response.complementary).map(({map_id}) => {
    const card = mapControl.ranking.ranked.find(row => row.card.id === map_id)?.card;
    if (!card?.admission.eligible) throw Error("EDIT12_REPLAY_UNQUALIFIED_MAP");
    return {title: card.title, nature: card.nature, period: card.period};
  });
  return {date, cutoff: snapshot.cutoff_at, snapshot: snapshot.id, historical_reconstructed: measure(historical),
    historical_recorded_usage: receipt?.usage,
    edit11: {...measure(baseline.payload), map_request: baseline.map_request_included, memory_editions: memory.length},
    edit12: {...measure(effective.payload), skill: effective.skill?.version,
      selected_knowledge: effective.skill?.agronomy.map(row => row.title),
      territory: effective.skill?.territory.map(row => row.title),
      map_request: effective.map_request_included, deterministic_maps: deterministicMaps, elapsed_ms} };
});
console.log(JSON.stringify({paid_calls: 0, rows}, null, 2));
