import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { editorialRPC, SupabaseEditorialStore } from "../apps/web/features/editorial-ai/supabase-store";
import { sealArchive, verifyArchive } from "../apps/web/features/editorial-ai/archive";
import { validateDraft } from "../apps/web/features/editorial-ai/validate";
import type { Archive, Block } from "../apps/web/features/editorial-ai/model";
import { hash } from "../apps/web/features/editorial/temporal";

async function main() {
  const stage = process.argv.includes("--stage-reviewed");
  const [, , date, id, checksum, directory, localFile, ...extra] =
    process.argv.filter(argument => argument !== "--stage-reviewed");
  if (!/^2026-12-0[2-6]$/.test(date ?? "") || !/^[a-f0-9]{64}$/.test(id ?? "") ||
      !/^[a-f0-9]{64}$/.test(checksum ?? "") || !directory || extra.length) {
    throw Error("Usage: edit11_recovery.ts DATE ID CHECKSUM LOCAL_OUTPUT_DIRECTORY [LOCAL_ARCHIVE] [--stage-reviewed]");
  }
  if (date === "2026-12-06" && stage) throw Error("EDIT11_RECOVERY_DATE_NOT_STAGEABLE");
  const original = localFile ? JSON.parse(readFileSync(localFile, "utf8")) as Archive : await new SupabaseEditorialStore("").read(id);
  if (original) verifyArchive(original, false);
  if (!original || original.date !== date || original.checksum !== checksum ||
      original.mode !== "live" || original.status !== "rejected" || !original.receipt) {
    throw Error("EDIT11_REJECTED_ARCHIVE_REQUIRED");
  }
  const { draft, briefing, illustrations } = original;
  const errors = new Map<Block, string[]>();
  const input = validateDraft(draft, briefing, illustrations, errors);
  const localIds = new Set(briefing.agronomic_selection?.situations.map(row => row.weatherFactId));
  const removed: { path: string; block: Block; errors: string[] }[] = [];
  const keep = (block: Block, path: string) => {
    const rules = errors.get(block);
    if (!rules?.includes("AGRONOMIC_QUESTION_SCOPE") ||
        !block.evidence_ids.length || !block.evidence_ids.every(id => localIds.has(id))) return true;
    removed.push({ path, block, errors: rules });
    return false;
  };
  const allowedProductions = new Set(briefing.contributions.map(row => row.production));
  const leadSuffix = " Ces prévisions décrivent un seuil météorologique, pas un dommage agricole.";
  const cleanLead = date === "2026-12-04" && draft.lead.text.endsWith(leadSuffix) &&
    errors.get(draft.lead)?.join() === "UNPROVEN_AGRONOMY";
  const candidate = {
    ...draft,
    lead: cleanLead ? { ...draft.lead, text: draft.lead.text.slice(0, -leadSuffix.length) } : draft.lead,
    article: draft.article.filter((block, i) => keep(block, `article/${i}`)),
    limitations: draft.limitations.filter((block, i) => keep(block, `limitations/${i}`)),
    regions: draft.regions.map((region, i) => ({
      ...region, blocks: region.blocks.filter((block, j) => keep(block, `regions/${i}/blocks/${j}`)),
    })).filter(region => region.blocks.length),
    productions: draft.productions.map((production, i) => ({
      ...production, blocks: production.blocks.filter((block, j) => {
        const path = `productions/${i}/blocks/${j}`;
        if (!allowedProductions.has(production.production_id) && block.evidence_ids.length &&
            block.evidence_ids.every(id => localIds.has(id))) {
          removed.push({ path, block, errors: ["PRODUCTION_REFERENCE", ...(errors.get(block) ?? [])] });
          return false;
        }
        return keep(block, path);
      }),
    })).filter(production => production.blocks.length),
  };
  const validation = validateDraft(candidate, briefing, illustrations);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const errorsByBlock = [...errors].map(([block, errors]) => ({ block, errors }));
  writeFileSync(join(directory, "changes.json"),
    JSON.stringify({ source_id: id, source_checksum: checksum, input, validation, removed, cleanLead, errorsByBlock, paid_calls: 0 }, null, 2),
    { mode: 0o600 });
  if (validation.status === "rejected") {
    console.log(JSON.stringify({ date, ready: false, errors: validation.errors, paid_calls: 0 }));
    process.exitCode = 2;
    return;
  }
  const { checksum: originalChecksum, ...body } = original;
  const revised = sealArchive({
    ...body, draft: candidate, validation, status: validation.status, revision: original.revision + 1,
    supersedes: id, edition_id: hash([originalChecksum, "edit11-local-deletion-1", candidate]),
  });
  verifyArchive(revised);
  writeFileSync(join(directory, "candidate.json"), JSON.stringify(revised), { mode: 0o600 });
  if (stage) {
    await editorialRPC("edit11_stage", {
      edition_date: date, source_id: id, source_checksum: checksum,
      paths: removed.map(row => row.path), archive: revised, archive_json: JSON.stringify(revised),
    });
    if ((await new SupabaseEditorialStore("").read(revised.edition_id))?.checksum !== revised.checksum) {
      throw Error("EDIT11_RECOVERY_READBACK_FAILED");
    }
  }
  console.log(JSON.stringify({ date, ready: true, staged: stage, candidate_id: revised.edition_id, removed: removed.length, paid_calls: 0 }));
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "EDIT11_RECOVERY_FAILED");
  process.exitCode = 1;
});
