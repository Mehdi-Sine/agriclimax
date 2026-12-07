import {afterEach, describe, expect, it, vi} from "vitest";
import simulated from "../../../../docs/codex/task35/evidence/simulated-edition.json";
import {sealArchive} from "./archive";
import type {Archive} from "./model";
import {editorialRPC, SupabaseEditorialStore} from "./supabase-store";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const timeout = () => new DOMException("timeout", "TimeoutError");

function transport() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "synthetic");
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}

describe("editorial store timeouts", () => {
  it("retries the frozen snapshot read once on a timeout", async () => {
    const fetcher = transport().mockRejectedValueOnce(timeout()).mockResolvedValueOnce(Response.json('{"id":"frozen"}'));
    await expect(editorialRPC("snapshot_read", {edition_date:"2026-12-07"})).resolves.toEqual({id:"frozen"});
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("retries editorial memory once after a database statement timeout", async () => {
    const fetcher = transport().mockResolvedValueOnce(Response.json({code:"57014"}, {status:500}))
      .mockResolvedValueOnce(Response.json([]));
    await expect(editorialRPC("recent", {edition_date:"2026-12-07"})).resolves.toEqual([]);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("never resends an attempt mutation after a timeout", async () => {
    const fetcher = transport().mockRejectedValue(timeout());
    await expect(editorialRPC("attempt_claim")).rejects.toThrow("timeout");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("checks a timed-out archive write by reading the exact committed archive", async () => {
    const {checksum, ...body} = simulated as unknown as Archive;
    expect(checksum).toMatch(/^[a-f0-9]{64}$/);
    const archive = sealArchive(body);
    const fetcher = transport().mockRejectedValueOnce(timeout()).mockResolvedValueOnce(Response.json(JSON.stringify(archive)));
    await expect(new SupabaseEditorialStore("").save(archive)).resolves.toBeUndefined();
    expect(fetcher.mock.calls.map(([,init]) => JSON.parse(init.body).p_action)).toEqual(["archive_save","archive_read"]);
  });
});
