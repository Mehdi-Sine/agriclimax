/** Reuse the exact offline preparation and simulate the editorial response and publication locally. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildEditionMaps } from "./int01_map_builder";
import { publishJournal } from "./opti01_journal_projection";
import { verifySnapshot, type DailyEditorialSnapshot } from "../apps/web/features/nightly/snapshot";
import { encodeFrozenInputs, validateFrozenInputBudget } from "../apps/web/features/nightly/immutable-inputs";
import { sealArchive, verifyArchive } from "../apps/web/features/editorial-ai/archive";
import { fallbackDraft } from "../apps/web/features/editorial-ai/fallback";
import { CONFIG_VERSION, ENGINE, type Block } from "../apps/web/features/editorial-ai/model";
import { editorialPrompt } from "../apps/web/features/editorial-ai/prompt";
import { validateDraft } from "../apps/web/features/editorial-ai/validate";
import { editorialPayload } from "../apps/web/features/editorial-ai/budget";
import { inputTokenBound } from "../apps/web/features/editorial-ai/provider";
import { operationalConfig } from "../apps/web/features/editorial-ai/generate-operational";
import { hash } from "../apps/web/features/editorial/temporal";
import { localJournalStore } from "../apps/web/lib/server/journal-local-storage";
import { readJournalPublication, readJournalThumbnail } from "../apps/web/lib/server/journal-publication";

async function main() {
  const directory = resolve(process.argv[2] ?? "work/agro09/offline");
  const snapshot: DailyEditorialSnapshot = JSON.parse(readFileSync(join(directory, "prepare-offline.json"), "utf8"));
  verifySnapshot(snapshot);
  const inputs: Parameters<typeof buildEditionMaps>[2] = JSON.parse(readFileSync(join(directory, "frozen-inputs.json"), "utf8"));
  const compressed = validateFrozenInputBudget(encodeFrozenInputs(inputs));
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
  for (const text of [
    `Dans le territoire ${situation.territoryLabel}, la pluie a provoqué des dommages agricoles. Que vérifier ?`,
    `Dans le territoire ${situation.territoryLabel}, les céréales sont en cours de tallage. Que vérifier ?`,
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
  const edition = sealArchive({
    version: "editorial-archive-1", mode: "fallback", edition_id: hash([snapshot.id, "agro09-recipe"]),
    supersedes: null, revision: 1, date: briefing.edition_date, generated_at: snapshot.frozen_at,
    engine: ENGINE, prompt_version: prompt.version, config_version: CONFIG_VERSION,
    briefing, draft, illustrations: [], validation, status: validation.status, receipt: null,
    prompt_sha256: hash(prompt.instructions), parameters: { model: "recette-locale", max_output_tokens: 6000 },
  });
  const rounds = JSON.parse(JSON.stringify(edition));
  verifyArchive(rounds);
  const preview = join(directory, "editions");
  mkdirSync(preview, { recursive: true });
  writeFileSync(join(preview, edition.edition_id + ".json"), JSON.stringify(edition));
  const bundle = buildEditionMaps(edition, snapshot, inputs);
  const localStore = localJournalStore(join(directory, "projection"));
  process.chdir(resolve("apps/web"));
  const index = await publishJournal(edition, bundle, localStore);
  const reread = await readJournalPublication(edition.edition_id, localStore);
  assert.deepEqual(reread?.edition.briefing.agronomic_selection, agronomic_selection);
  for (const item of reread.thumbnails) {
    const image = await readJournalThumbnail(reread, item.map_id, item.sha256, localStore);
    assert.ok(image);
    assert.equal(Buffer.from(image).toString("ascii", 8, 12), "WEBP");
  }
  const config = operationalConfig("gpt-6.1-terra");
  const before = inputTokenBound(editorialPayload(baseline), config);
  const after = inputTokenBound(editorialPayload(briefing), config);
  const metrics = {
    snapshot_id: snapshot.id, input_bytes: compressed.length, edition_id: edition.edition_id, date: edition.date, validation,
    before_bytes: Buffer.byteLength(JSON.stringify(baseline)), after_bytes: Buffer.byteLength(JSON.stringify(briefing)),
    input_token_bound_before: before, input_token_bound_after: after,
    archive_bytes: Buffer.byteLength(JSON.stringify(edition)), index,
    openai_calls: 0, remote_writes: 0,
  };
  writeFileSync(join(directory, "recipe.json"), JSON.stringify(metrics, null, 2) + "\n");
  console.log(JSON.stringify(metrics));
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
