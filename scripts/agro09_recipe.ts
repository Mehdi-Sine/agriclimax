/** Reuse the exact offline preparation and simulate the editorial response and publication locally. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildEditionMaps } from "./int01_map_builder";
import { buildCatalogue } from "../apps/web/features/editorial-map-selection/catalogue";
import { rankCatalogue } from "../apps/web/features/editorial-map-selection/rank";
import { chooseDaily, dailyRequest, mapsDigest } from "../apps/web/features/editorial-map-selection/daily";
import { sealBundle, verifyBundle } from "../apps/web/features/edition-maps/model";
import { publishJournal } from "./opti01_journal_projection";
import { verifySnapshot, type DailyEditorialSnapshot } from "../apps/web/features/nightly/snapshot";
import { encodeFrozenInputs, validateFrozenInputBudget } from "../apps/web/features/nightly/immutable-inputs";
import { sealArchive, verifyArchive } from "../apps/web/features/editorial-ai/archive";
import { fallbackDraft } from "../apps/web/features/editorial-ai/fallback";
import { CONFIG_VERSION, ENGINE, type Archive, type Block } from "../apps/web/features/editorial-ai/model";
import { editorialPrompt } from "../apps/web/features/editorial-ai/prompt";
import { assertBriefing } from "../apps/web/features/editorial/validate";
import { validateDraft } from "../apps/web/features/editorial-ai/validate";
import { resolveLocalFigureReferences } from "../apps/web/features/editorial-ai/local-figure";
import { editorialPayload } from "../apps/web/features/editorial-ai/budget";
import { inputTokenBound } from "../apps/web/features/editorial-ai/provider";
import { cost } from "../apps/web/features/editorial-ai/config";
import { operationalConfig, operationalPayload } from "../apps/web/features/editorial-ai/generate-operational";
import { hash } from "../apps/web/features/editorial/temporal";
import { localJournalStore } from "../apps/web/lib/server/journal-local-storage";
import { journalIndexPath, readJournalPublication, readJournalThumbnail } from "../apps/web/lib/server/journal-publication";

async function main() {
  const directory = resolve(process.argv[2] ?? "work/agro09/offline");
  const snapshot: DailyEditorialSnapshot = JSON.parse(readFileSync(join(directory, "prepare-offline.json"), "utf8"));
  verifySnapshot(snapshot);
  const frozen = readFileSync(join(directory, "frozen-inputs.json"));
  const inputs: Parameters<typeof buildEditionMaps>[2] = JSON.parse(frozen.toString("utf8"));
  const manifest = { fixture: "frozen-inputs.json", sha256: createHash("sha256").update(frozen).digest("hex"), bytes: frozen.length };
  const compressed = validateFrozenInputBudget(encodeFrozenInputs(manifest));
  const digest = createHash("sha256").update(compressed).digest("hex");
  const path = `editorial-inputs/${digest}.json.gz`;
  mkdirSync(join(directory, "editorial-inputs"), { recursive: true });
  writeFileSync(join(directory, path), compressed);
  snapshot.input_archive = { path, sha256: digest, bytes: compressed.length };
  snapshot.id = hash({ ...snapshot, id: undefined });
  verifySnapshot(snapshot);
  const briefing = snapshot.briefing;
  assert.ok(briefing?.agronomic_selection?.situations.length);
  const situation = briefing.agronomic_selection.situations[0];
  const unadmitted = structuredClone(briefing);
  Object.assign(unadmitted.agronomic_selection!.situations[0], { rule: "prairie-candidate" });
  unadmitted.bundle_id = hash({ ...unadmitted, bundle_id: undefined });
  assert.throws(() => assertBriefing(unadmitted), /EDITORIAL_AGRONOMIC_SELECTION/);
  const draft = fallbackDraft(briefing);
  const question: Block = {
    kind: "question",
    text: `Dans le territoire ${situation.territoryLabel}, quels éléments du drainage et de l’état du sol éclaireraient la situation des céréales d’hiver si elles sont en implantation ?`,
    evidence_ids: [situation.weatherFactId],
    seasonal_ids: [],
  };
  draft.article.push(question);
  const validation = validateDraft(draft, briefing);
  assert.notEqual(validation.status, "rejected", JSON.stringify(validation));
  const resolved = resolveLocalFigureReferences({
    ...draft, key_figures: [{ local_fact_id: situation.weatherFactId }],
  }, briefing) as typeof draft;
  assert.deepEqual(validateDraft(resolved, briefing).errors, []);
  const figure = resolved.key_figures[0];
  for (const [change, error] of [
    [{ scope: "regional_sample" }, "AGRONOMIC_FIGURE_SCOPE"],
    [{ region: "Bretagne" }, "FIGURE_REGION"],
    [{ pra_id: null }, "PRA_ATTRIBUTION"],
    [{ nature: "forecast" }, "FIGURE_NATURE"],
    [{ value: figure.value + 1 }, "FIGURE_MISMATCH"],
  ] as const) {
    const invalid = { ...draft, key_figures: [{ ...figure, ...change }] };
    assert.ok(validateDraft(resolveLocalFigureReferences(invalid, briefing), briefing).errors.includes(error));
  }
  for (const reference of [
    { local_fact_id: "missing" },
    { local_fact_id: situation.weatherFactId, value: figure.value + 1 },
  ]) {
    const invalid = { ...draft, key_figures: [reference] };
    assert.deepEqual(validateDraft(resolveLocalFigureReferences(invalid, briefing), briefing).errors, ["DRAFT_CONTRACT"]);
  }
  for (const text of [
    `Dans le territoire ${situation.territoryLabel}, la pluie a provoqué des dommages agricoles. Que vérifier ?`,
    `Dans le territoire ${situation.territoryLabel}, les céréales sont en cours de tallage. Que vérifier ?`,
    `${question.text} Les céréales ont subi un dommage.`,
  ]) {
    const invalid = { ...draft, article: [...draft.article.slice(0, -1), { ...question, text }] };
    assert.equal(validateDraft(invalid, briefing).status, "rejected");
  }
  const { agronomic_selection, ...original } = briefing;
  const ids = new Set(agronomic_selection.situations.map(item => item.weatherFactId));
  const baseline = { ...original, national: { ...original.national, facts: original.national.facts.filter(fact => !ids.has(fact.id)) } };
  baseline.bundle_id = hash({ ...baseline, bundle_id: undefined });
  assert.notEqual(validateDraft(fallbackDraft(baseline), baseline).status, "rejected");
  const prompt = editorialPrompt(false, true);
  function packageEdition(body: Omit<Archive, "checksum">, frozenSnapshot: DailyEditorialSnapshot) {
    const seed = sealArchive(body);
    const initialMaps = buildEditionMaps(seed, frozenSnapshot, inputs);
    const ranking = rankCatalogue(buildCatalogue(seed, initialMaps), { min_score: 45, max_cards: 6 });
    const archive = sealArchive({ ...body, map_selection: chooseDaily(ranking, mapsDigest(initialMaps)) });
    const { sha256, ...details } = initialMaps;
    void sha256;
    const maps = verifyBundle(sealBundle({ ...details, edition_checksum: archive.checksum }), archive);
    return { archive, maps };
  }
  const body: Omit<Archive, "checksum"> = {
    version: "editorial-archive-1", mode: "fallback", edition_id: hash([snapshot.id, "agro09-recipe-v2"]),
    supersedes: null, revision: 1, date: briefing.edition_date, generated_at: snapshot.frozen_at,
    engine: ENGINE, prompt_version: prompt.version, config_version: CONFIG_VERSION,
    briefing, draft, illustrations: [], validation, status: validation.status, receipt: null,
    prompt_sha256: hash(prompt.instructions), parameters: { model: "recette-locale", max_output_tokens: 6000 },
  };
  const { archive: edition, maps } = packageEdition(body, snapshot);
  const referenceDraft = fallbackDraft(baseline);
  const referenceValidation = validateDraft(referenceDraft, baseline);
  const referencePrompt = editorialPrompt(false);
  const referenceSnapshot = { ...snapshot, briefing: baseline };
  referenceSnapshot.id = hash({ ...referenceSnapshot, id: undefined });
  const reference = packageEdition({
    ...body, edition_id: hash([referenceSnapshot.id, "agro09-reference"]),
    briefing: baseline, draft: referenceDraft, status: referenceValidation.status, validation: referenceValidation,
    prompt_version: referencePrompt.version, prompt_sha256: hash(referencePrompt.instructions),
  }, referenceSnapshot);
  const rounds = JSON.parse(JSON.stringify(edition));
  verifyArchive(rounds);
  const preview = join(directory, "editions");
  mkdirSync(preview, { recursive: true });
  writeFileSync(join(preview, edition.edition_id + ".json"), JSON.stringify(edition));
  const localStore = localJournalStore(join(directory, "projection"));
  process.chdir(resolve("apps/web"));
  const index = await publishJournal(edition, maps, localStore);
  const baselineIndex = await publishJournal(reference.archive, reference.maps, localStore, false);
  const reread = await readJournalPublication(edition.edition_id, localStore);
  assert.deepEqual(reread?.edition.briefing.agronomic_selection, agronomic_selection);
  for (const item of reread.thumbnails) {
    const image = await readJournalThumbnail(reread, item.map_id, item.sha256, localStore);
    assert.ok(image);
    assert.equal(Buffer.from(image).toString("ascii", 8, 12), "WEBP");
  }
  const config = operationalConfig("gpt-6.1-terra");
  const before = inputTokenBound(editorialPayload(baseline, [], dailyRequest(reference.archive.map_selection!.ranking)), config);
  const after = inputTokenBound(editorialPayload(briefing, [], dailyRequest(edition.map_selection!.ranking)), config);
  const upperCost = (input: number) => cost(input, config.max_output_tokens, config.pricing);
  const providerRequest = operationalPayload(briefing, config, edition.map_selection);
  assert.ok(providerRequest.payload);
  const dispatchedBound = inputTokenBound(providerRequest.payload, config);
  assert.ok(upperCost(dispatchedBound) <= config.max_edition_eur);
  assert.equal(providerRequest.map_request_included, false);
  assert.equal(operationalPayload(briefing, { ...config, max_edition_eur: 0.01 }, edition.map_selection).payload, null);
  assert.equal(operationalPayload(briefing, operationalConfig("gpt-6-luna"), edition.map_selection).map_request_included, true);
  const metrics = {
    snapshot_id: snapshot.id, input_bytes: compressed.length, edition_id: edition.edition_id, date: edition.date, validation,
    before_bytes: Buffer.byteLength(JSON.stringify(baseline)), after_bytes: Buffer.byteLength(JSON.stringify(briefing)),
    input_token_bound_before: before, input_token_bound_after: after,
    cost_bound_before_eur: upperCost(before), cost_bound_after_eur: upperCost(after),
    configured_edition_cap_eur: config.max_edition_eur,
    dispatched_token_bound: dispatchedBound, dispatched_cost_bound_eur: upperCost(dispatchedBound),
    map_request_included: providerRequest.map_request_included,
    archive_bytes_before: Buffer.byteLength(JSON.stringify(reference.archive)),
    archive_bytes_after: Buffer.byteLength(JSON.stringify(edition)),
    index_bytes_before: "index_bytes" in baselineIndex ? baselineIndex.index_bytes : null,
    index_bytes_after: statSync(join(directory, "projection", journalIndexPath(edition.edition_id))).size, index,
    openai_calls: 0, remote_writes: 0,
  };
  writeFileSync(join(directory, "recipe.json"), JSON.stringify(metrics, null, 2) + "\n");
  console.log(JSON.stringify(metrics));
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
