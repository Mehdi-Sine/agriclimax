import { describe, expect, it, vi } from "vitest";
import example from "../../../../docs/codex/task33/evidence/briefing-example.json";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import { selectSkillKnowledge, skillManifest } from "./editorial-skill";
import { EDITION_CAP_EUR } from "./editorial-line";
import { operationalConfig, operationalPayload } from "./generate-operational";
import { inputTokenBound, requestBody } from "./provider";
import { cost } from "./config";

vi.mock("server-only", () => ({}));

const b = example as unknown as EditorialBriefingBundle;
const config = operationalConfig("gpt-6.1-terra");

describe("EDIT-12", () => {
  it("adds a bounded dossier without changing the existing response schema", () => {
    const old = operationalPayload(b, config, undefined, []);
    const next = operationalPayload(b, config, undefined, [], true);
    expect(old.skill).toBeUndefined();
    expect(next.skill?.version).toBe(skillManifest.version);
    const wire = requestBody(next.payload!, config);
    expect(wire.instructions).toMatch(/conférence de rédaction/);
    expect(wire.instructions).toContain("sans nommer les régions absentes de ces preuves");
    expect(wire.input[0].role).toBe("user");
    expect(wire.store).toBe(false);
    expect(wire.text).toEqual(requestBody(old.payload!, config).text);
    expect(cost(inputTokenBound(next.payload!, config), config.max_output_tokens, config.pricing)).toBeLessThanOrEqual(EDITION_CAP_EUR);
  });

  it("keeps the existing model, memory and refusal under tight budgets", () => {
    const tight = {...config, max_edition_eur: .000001};
    expect(operationalPayload(b, tight, undefined, [], true).payload).toBeNull();
    expect(operationalPayload(b, config, undefined, undefined, true)).toEqual(operationalPayload(b, config));
  });

  it.each([
    ["maraîchage", "Betterave, pomme de terre et légumes"],
    ["vigne", "Vigne et arboriculture"],
    ["pommier", "Vigne et arboriculture"],
    ["prairies", "Herbe, fourrages et élevage"],
    ["bovins allaitants", "Herbe, fourrages et élevage"],
  ])("includes the %s knowledge in the actual wire request", (production, title) => {
    const briefing = {
      ...b, candidates: b.candidates.map(candidate => ({...candidate, phenomenon: "frost"})),
      seasonal: {...b.seasonal, windows: [{...b.seasonal.windows[0], title: production, productions: [production]}]},
    };
    const assembled = operationalPayload(briefing, config, undefined, [], true);
    expect(assembled.skill?.agronomy[0]?.title).toBe(title);
    expect(requestBody(assembled.payload!, config).input[0].content[0].text).toContain(title);
  });

  it("recovers the unchanged EDIT-11 request when enrichment exceeds the cap", () => {
    const baseline = operationalPayload(b, config, undefined, []);
    const limit = cost(inputTokenBound(baseline.payload!, config), config.max_output_tokens, config.pricing);
    const fallback = operationalPayload(b, {...config, max_edition_eur: limit}, undefined, [], true);
    expect(fallback).toEqual(baseline);
  });

  it("lets a seasonal agricultural subject contribute even with no ranked weather candidates", () => {
    const seasonal = {
      ...b, candidates: [], contributions: [],
      seasonal: {...b.seasonal, windows: [{...b.seasonal.windows[0], title: "Légumes de plein hiver", productions: ["légumes"]}]},
    };
    expect(selectSkillKnowledge(seasonal, []).agronomy[0]?.title).toBe("Betterave, pomme de terre et légumes");
    expect(selectSkillKnowledge(seasonal, [])).toEqual(selectSkillKnowledge(seasonal, []));
  });
});
