import "server-only";
import { verifyArchive, type GenerationStore, type Run } from "./archive";
import type { Archive } from "./model";
import type { EditorialMemory } from "./editorial-line";
import { hash } from "../editorial/temporal";
/** Server-only, bounded RPC. Modern secret keys belong in apikey, never in a bearer JWT. */
export async function editorialRPC<T>(action: string, payload: unknown = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw Error("EDITORIAL_STORE_NOT_CONFIGURED");
  const url = new URL(base);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash)
    throw Error("EDITORIAL_STORE_ORIGIN");
  const rpc = action === "edit11_stage" ? "agriclimax_edit11_recover" :
    action === "recent" ? "agriclimax_editorial_memory" : action.startsWith("admin_report:") ? "agriclimax_admin_report" :
    ["edition_context","fallback_save"].includes(action) ? "agriclimax_editorial_ops08b" :
    ["attempt_claim","attempt_write"].includes(action) ? "agriclimax_editorial_attempt" : "agriclimax_editorial";
  url.pathname = "/rest/v1/rpc/"+rpc;
  const retryableRead = ["snapshot_read", "archive_read", "recent"].includes(action);
  const request = async () => {
    const response = await fetch(url, { method: "POST", redirect: "error", cache: "no-store",
      signal: AbortSignal.timeout(12000), headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_action: action.replace(/^admin_report:/,""), p_payload: payload }) });
    if (!response.ok) {
      if (retryableRead && response.status === 500) {
        const error: {code?: string} | null = await response.json().catch(() => null);
        if (error?.code === "57014") throw new DOMException("EDITORIAL_RPC_STATEMENT_TIMEOUT", "TimeoutError");
      }
      throw Error("EDITORIAL_RPC_FAILED");
    }
    return response.text();
  };
  let raw: string;
  try {
    raw = await request();
  } catch (error) {
    // These reads are side-effect free even when the previous response was lost.
    if (!retryableRead || !isStoreTimeout(error)) throw error;
    raw = await request();
  }
  if (Buffer.byteLength(raw) > 16 * 1024 ** 2) throw Error("EDITORIAL_RESPONSE_BUDGET");
  const value:unknown=JSON.parse(raw);
  // JSONB changes object key order. Immutable documents are transported as exact JSON text.
  if(["snapshot_read","freeze","archive_read","archive_save"].includes(action))
    return (typeof value==="string"?JSON.parse(value):value) as T;
  if(["published","private_editions"].includes(action) && Array.isArray(value))
    return value.map(v=>typeof v==="string"?JSON.parse(v):v) as T;
  return value as T;
}
function isStoreTimeout(error: unknown) {
  return error instanceof Error && error.name === "TimeoutError";
}
export class SupabaseEditorialStore implements GenerationStore {
  constructor(readonly snapshotId: string, readonly editionDate?: string) {}
  // The reservation RPC is the lock authority. No SQL transaction survives its response.
  lock() { return () => {}; }
  async readRun(id: string) { return editorialRPC<Run | null>("run_read", { id }); }
  async runs() { return editorialRPC<Run[]>("runs"); }
  async claimAttempt(run:Run,manualRetry:boolean) {return editorialRPC<Run>("attempt_claim",{edition_date:run.edition_date,snapshot_id:this.snapshotId,run,manual_retry:manualRetry});}
  async finishAttempt(run:Run) {await editorialRPC("attempt_write",{run});}
  async reserveAtomic(run: Run) {
    await editorialRPC("reserve", { id: run.id, edition_date: run.edition_date, snapshot_id: this.snapshotId, run });
  }
  async writeRun(run: Run) { await editorialRPC("run_write", { id: run.id, run }); }
  async diagnostic(id: string, value: unknown) {
    await editorialRPC("diagnostic", { id: hash([id, value]), edition_date:this.editionDate, body: value });
  }
  async save(archive: Archive) {
    verifyArchive(archive);
    try {
      await editorialRPC("archive_save", { id: archive.edition_id, archive, archive_json:JSON.stringify(archive) });
    } catch (error) {
      // The write may already have committed. Confirm it without resending the mutation.
      if (!isStoreTimeout(error) || (await this.read(archive.edition_id))?.checksum !== archive.checksum) throw error;
      return;
    }
    const restored = await this.read(archive.edition_id);
    if (!restored || restored.checksum !== archive.checksum) throw Error("ARCHIVE_READBACK_FAILED");
  }
  async saveStandaloneFallback(archive:Archive,reason:string) {
    verifyArchive(archive);
    await editorialRPC("fallback_save",{edition_date:archive.date,snapshot_id:this.snapshotId,id:archive.edition_id,
      archive,archive_json:JSON.stringify(archive),reason});
    if((await this.read(archive.edition_id))?.checksum!==archive.checksum)throw Error("ARCHIVE_READBACK_FAILED");
  }
  async read(id: string) {
    const a = await editorialRPC<Archive | null>("archive_read", { id });
    if (a) verifyArchive(a,false);
    return a;
  }
}
export async function publishedEditions(): Promise<Archive[]> {
  const editions = await editorialRPC<Archive[]>("published");
  editions.forEach(a=>verifyArchive(a,false));
  return editions;
}
export async function promoteEdition(id: string) {
  const a = await new SupabaseEditorialStore("").read(id);
  if (!a || a.mode !== "live" || !["validated_automatically","needs_editorial_review"].includes(a.status)) throw Error("PUBLICATION_REJECTED");
  if (a.illustrations.some(i => !a.briefing.national.facts.some(f => i.evidence_ids.includes(f.id)) ||
    !a.briefing.national.facts.filter(f => i.evidence_ids.includes(f.id)).every(f => f.period[0] >= i.period[0] && f.period[1] <= i.period[1])))
    throw Error("PUBLICATION_MAP_BINDING");
  return editorialRPC("promote", { id, checksum: a.checksum });
}

export function configuredEditorialMemory(date: string) {
  return process.env.AGRICLIMAX_EDIT11_ENABLED !== "false"
    ? editorialRPC<EditorialMemory[]>("recent", { edition_date: date })
    : undefined;
}
