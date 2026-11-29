import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { windows } from "../apps/web/features/seasonality/model";
import { fao56Documentary, seasonalPublication } from "../apps/web/features/seasonality/publication";
import { productions } from "../apps/web/features/seasonality/registry";
import candidates from "../docs/codex/AGRO-08/candidats.json";

const publication = new Map(seasonalPublication(false).map(item => [item.production.id, item]));
const fao = new Set(Object.values(candidates.methods[0].productionGroups).flat());
const lines = [
  "# Couverture par production",
  "",
  "Une référence documentaire peut se limiter à une échelle de stades ou à un domaine expérimental.",
  "Un repère ou une association admise conserve son périmètre. L’admission FAO est documentaire.",
  "",
  "| Production | Références AGRO-07 | RPG PRA | Calendrier admis | Historique admis | Sensibilités admises / candidates | FAO 56 |",
  "| --- | ---: | --- | --- | --- | --- | --- |",
  ...productions.map(production => {
    const entry = publication.get(production.id);
    const admitted = entry?.associations.length ?? 0;
    const count = windows.filter(window => window.productions.includes(production.id)).length;
    return `| ${production.label} | ${production.references.length} | ${production.presence?.scope ?? "—"} | ${entry?.calendar ? "Oui" : "—"} | ${entry?.historical ? "Oui" : "—"} | ${admitted} / ${count - admitted} | ${fao56Documentary.some(id => id === production.id) ? "Admise · documentation" : fao.has(production.id) ? "Candidate" : "—"} |`;
  }),
  "",
  "Les volumes figurent dans [COUTS.md](COUTS.md).",
];
const root = resolve(__dirname, "..");
if (process.argv.includes("--check")) {
  const actual = readFileSync(resolve(root, "docs/codex/AGRO-08/COUVERTURE.md"), "utf8");
  if (actual !== lines.join("\n") + "\n") throw Error("Matrice de couverture à régénérer.");
  const paths = ["model.ts", "registry.ts", "publication.ts", "history.json"]
    .map(file => "apps/web/features/seasonality/" + file);
  paths.push("docs/codex/AGRO-08/candidats.json");
  console.log(`${productions.length} productions, ${productions.filter(item => item.references.length).length} avec références AGRO-07, ${fao.size} correspondances FAO.`);
  console.log(`Patrimoine logique mesuré : ${paths.reduce((sum, file) => sum + statSync(resolve(root, file)).size, 0)} octets.`);
} else {
  console.log(lines.join("\n"));
}
