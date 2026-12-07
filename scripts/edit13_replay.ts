/** Rehearse a locally prepared operational snapshot. Supabase access is limited to archived reads. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { verifyArchive, type Run } from "../apps/web/features/editorial-ai/archive";
import { cost } from "../apps/web/features/editorial-ai/config";
import { fallbackDraft } from "../apps/web/features/editorial-ai/fallback";
import { generateOperational, operationalConfig, operationalPayload } from "../apps/web/features/editorial-ai/generate-operational";
import type { Archive } from "../apps/web/features/editorial-ai/model";
import { inputTokenBound, requestBody } from "../apps/web/features/editorial-ai/provider";
import { configuredEditorialMemory } from "../apps/web/features/editorial-ai/supabase-store";
import { verifyDailySelection, type DailySelection } from "../apps/web/features/editorial-map-selection/daily";
import { hash } from "../apps/web/features/editorial/temporal";
import { encodeFrozenInputs, validateFrozenInputBudget } from "../apps/web/features/nightly/immutable-inputs";
import { verifySnapshot, type DailyEditorialSnapshot } from "../apps/web/features/nightly/snapshot";
import { decodeFrozenMapInputs } from "./edit04_frozen";
import { prepareDailySelection } from "./edit04_selection";
import { buildEditionMaps } from "./int01_map_builder";
import { publishJournal } from "./opti01_journal_projection";

async function main() {
  const directory = process.argv[2] ?? "work/edit13/07";
  const snapshot = JSON.parse(readFileSync(join(directory, "prepare-offline.json"), "utf8")) as DailyEditorialSnapshot;
  verifySnapshot(snapshot);
  const briefing = snapshot.briefing;
  if (!briefing || snapshot.input_archive || snapshot.test_only) throw Error("LOCAL_OPERATIONAL_SNAPSHOT_REQUIRED");
  const manifest: unknown = JSON.parse(readFileSync(join(directory, "frozen-inputs.json"), "utf8"));
  const bytes = validateFrozenInputBudget(encodeFrozenInputs(manifest));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  snapshot.input_archive = { sha256, path: `editorial-inputs/${sha256}.json.gz`, bytes: bytes.length };
  const { id, ...body } = snapshot;
  snapshot.id = hash(body);
  verifySnapshot(snapshot);
  const inputs = await decodeFrozenMapInputs(bytes, snapshot);
  const memory = await configuredEditorialMemory(snapshot.edition_date);
  if (!memory) throw Error("EDIT11_CONTEXT_REQUIRED");
  const config = operationalConfig(process.env.AGRICLIMAX_EDITORIAL_MODEL ?? "gpt-6.1-terra");
  const draft = fallbackDraft(briefing);
  const profiles = [];
  for (const useSkill of [false, true]) {
    let run: Run | undefined;
    let simulatedCalls = 0;
    let requestBound = 0;
    let wireBytes = 0;
    let comparisonCount = 0;
    let preparationError: string | null = null;
    let mapMode = false;
    let mapResponse: DailySelection["response"] | undefined;
    let skill: string | null = null;
    const archives = new Map<string, Archive>();
    const store = {
      async claimAttempt(proposed: Run) { return run ??= proposed; },
      async finishAttempt(completed: Run) { run = completed; },
      async diagnostic() {},
      async save(archive: Archive) { verifyArchive(archive); archives.set(archive.edition_id, archive); },
      async read(archiveId: string) { return archives.get(archiveId) ?? null; },
    };
    const simulation: Parameters<typeof generateOperational>[0] = {
      briefing, config, store, memory, useSkill, manualRetry: false,
      async prepareSelection(editionId) {
        const maps = await prepareDailySelection(snapshot, editionId, inputs).catch((error: unknown) => {
          preparationError = error instanceof Error ? error.message : "MAP_PREPARATION_FAILED";
          throw error;
        });
        verifyDailySelection(maps);
        const request = operationalPayload(briefing, config, maps, memory, useSkill);
        if (!request.payload) throw Error("SIMULATION_REQUEST_REJECTED");
        requestBound = cost(inputTokenBound(request.payload, config), config.max_output_tokens, config.pricing);
        wireBytes = Buffer.byteLength(JSON.stringify(requestBody(request.payload, config)));
        mapMode = request.map_request_included;
        mapResponse = maps.response;
        skill = request.skill?.version ?? null;
        return maps;
      },
      async provider(payload, providerConfig) {
        simulatedCalls += 1;
        const context = JSON.parse(payload) as { briefing: { national: { comparisons: unknown[] } } };
        comparisonCount = context.briefing.national.comparisons.length;
        if (cost(inputTokenBound(payload, providerConfig), providerConfig.max_output_tokens, providerConfig.pricing) !== requestBound ||
            requestBound > 0.105873 || (useSkill && !skill)) throw Error("SIMULATION_BUDGET_OR_PROFILE");
        return { model: config.model, response_id: "local-simulation", usage: null,
          draft: mapMode ? { draft, map_selection: mapResponse } : draft };
      },
    };
    const archive = await generateOperational(simulation);
    const repeated = await generateOperational(simulation);
    if (simulatedCalls !== 1 || archive.mode !== "live" || archive.status === "rejected" ||
        archive.checksum !== repeated.checksum || !archive.map_selection) {
      throw Error(`SIMULATION_FAILED ${JSON.stringify({ useSkill, simulatedCalls, requestBound, mapMode, skill,
        mode: archive.mode, status: archive.status, error: run?.error, preparationError, errors: archive.validation.errors })}`);
    }
    const maps = buildEditionMaps(archive, snapshot, inputs);
    const cwd = process.cwd();
    process.chdir(resolve("apps/web"));
    const projection = await publishJournal(archive, maps, {
      read: async () => null,
      insert: async () => { throw Error("SIMULATION_WRITE_FORBIDDEN"); },
    }, false).finally(() => process.chdir(cwd));
    profiles.push({ useSkill, skill, map_request: mapMode, selection: archive.map_selection.mode,
      request_bytes: wireBytes, comparisons_sent: comparisonCount, bound_eur: requestBound, simulated_calls: simulatedCalls,
      validation: archive.status, maps: maps.maps.length, projection_bytes: "index_bytes" in projection ? projection.index_bytes : null,
      thumbnails: projection.thumbnails });
  }
  console.log(JSON.stringify({ date: snapshot.edition_date, local_snapshot_id: id, quality: snapshot.quality,
    briefing_bytes: Buffer.byteLength(JSON.stringify(briefing)), facts: briefing.national.facts.length,
    diagnostics: briefing.national.horizon_diagnostics, memory_entries: memory.length, profiles, paid_calls: 0 }));
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "EDIT13_REPLAY_FAILED");
  process.exitCode = 1;
});
