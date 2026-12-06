import "server-only";
import { readFileSync } from "node:fs";
import manifest from "../../../../climacta-editorial/manifest.json";
import type { EditorialBriefingBundle } from "../editorial/briefing";
import { rankEditorialEvents, type EditorialMemory } from "./editorial-line";

export const skillManifest = manifest;

const documents = new Map<string, string>();
function read(name: string) {
  const cached = documents.get(name);
  if (cached !== undefined) return cached;
  const text = readFileSync(new URL(`../../../../climacta-editorial/${name}.md`, import.meta.url), "utf8").trim();
  documents.set(name, text);
  return text;
}

export function skillInstructions() {
  return [read("SKILL"), read("DOCTRINE"), read("JOURNALISME").split("## Raconter le mécanisme")[0]].join("\n\n");
}

function sections(name: string) {
  return read(name).split(/^## /m).slice(1).map(section => {
    const [title, ...lines] = section.trim().split("\n");
    return {title, text: lines.join("\n").trim()};
  });
}

export function selectSkillKnowledge(b: EditorialBriefingBundle, memory: EditorialMemory[]) {
  const ranked = rankEditorialEvents(b, memory).slice(0, 6);
  const signals = new Set(b.candidates.map(candidate => candidate.phenomenon));
  const regions = new Set(ranked.flatMap(row => row.candidate.regions));
  const subject = [
    ...b.seasonal.windows.flatMap(window => [window.title, ...window.productions]),
    ...b.contributions.map(row => row.production),
    ...(b.agronomic_selection?.situations.map(row => row.cropScope) ?? []),
  ].join(" ").toLocaleLowerCase("fr");
  const winter = [11, 12, 1, 2].includes(Number(b.edition_date.slice(5, 7)));
  const livestock = /ovin|bovin|caprin|prairie|fourrag|élevage|volaille|porc|laiti|allait/.test(subject);
  const perennial = /vign|verger|arbor|fruiti|pommier|poirier/.test(subject);
  const priorities: Record<string, number> = {
    "Sol, pluies et accès aux parcelles": signals.has("rain") ? 6 : /portance|ressuyage/.test(subject) ? 3 : 0,
    "Céréales, gel et chaleur": Number(signals.has("frost") || signals.has("heat")) * 5,
    "Colza, maïs et tournesol": Number(/colza|maïs|tournesol/.test(subject) || (!winter && signals.has("dry"))) * 3,
    "Betterave, pomme de terre et légumes": Number(/betterave|pomme de terre|légum|maraîch|horticol/.test(subject)) * 7,
    "Vigne et arboriculture": Number(perennial) * 9,
    "Herbe, fourrages et élevage": Number(livestock) * 8,
    "Grandes cultures et cultures industrielles": Number(["Grand Est", "Hauts-de-France", "Centre-Val de Loire"].some(r => regions.has(r))),
    "Ouest laitier et élevage allaitant": Number(["Bretagne", "Normandie", "Pays de la Loire", "Nouvelle-Aquitaine", "Auvergne-Rhône-Alpes"].some(r => regions.has(r))) * 2,
    "Vignes, vergers et légumes": perennial ? 3 : Number(regions.has("Occitanie")) * 2,
  };
  const relevant = (name: string) => sections(name)
    .filter(row => priorities[row.title] > 0)
    .sort((a, z) => priorities[z.title] - priorities[a.title]);
  return {agronomy: relevant("AGRONOMIE"), territory: relevant("TERRITOIRES")};
}
