import { describe, expect, it } from "vitest";
import { ANALYSIS_RULES } from "../agroclimatic/analysis-catalogue";
import rpg from "../../data/agriculture/rpg-manifest.json";
import { seasonalContext, windows } from "./model";
import { seasonalPublication } from "./publication";
import history from "./history.json";
import { productions, sources } from "./registry";

describe("référentiel saisonnier", () => {
  it("garde des identifiants uniques et des liens vers le catalogue existant", () => {
    expect(new Set(productions.map(production => production.id)).size).toBe(productions.length);
    for (const production of productions) {
      for (const ref of production.references) expect(sources[ref].url).toMatch(/^https:\/\//);
      const presence = production.presence;
      if (presence) expect(rpg.indicators.some(item => item.production === presence.indicator && item.scale === "pra")).toBe(true);
      if (production.maturity === "A") expect(production.periods?.length).toBeGreaterThan(0);
    }
    for (const window of windows) {
      expect(ANALYSIS_RULES.some(rule => rule.id === window.indicator && rule.production === window.view)).toBe(true);
      expect(window.productions.every(id => productions.some(production => production.id === id))).toBe(true);
      expect(sources[window.reference].url).toMatch(/^https:\/\//);
    }
  });

  it("garde le support du corpus historique et ses lacunes", () => {
    expect(history.wheat.map(series => [series.zone, series.entries.length])).toEqual([
      ["Lusignan", 11], ["Versailles", 17],
    ]);
    expect(history.wheat.flatMap(series => series.entries).map(entry => entry.display)).not.toContain("2010-10-25");
    const bergheimPinot = history["vine-observed"].find(series =>
      series.zone === "Bergheim" && series.label === "Mi-floraison · BBCH 65 · Pinot noir"
    );
    expect(bergheimPinot?.entries.map(entry => entry.year)).toEqual([2000, 2001, 2003, 2004]);
    expect(history.vine.find(series => series.zone === "Alsace")?.entries.map(entry => entry.year)).toEqual([
      2002, 2003, 2004, 2005,
    ]);
    expect(history.vine.find(series => series.zone === "Bordeaux")?.entries.find(entry => entry.year === 2005)?.display).toBe("-4.9");
  });

  it("traite les bornes des fenêtres et le passage d’année", () => {
    const vine = productions.find(production => production.id === "vine")!;
    for (const month of [12, 1, 2, 3]) {
      expect(seasonalContext(vine, month)).toMatchObject({
        level: 1, periods: [{ label: "Taille et entretien hivernal" }],
      });
    }
    expect(seasonalContext(vine, 5)).toMatchObject({ level: 1, periods: [{ label: "Floraison" }] });
    for (const month of [0, 4, 7, 11, 13, NaN]) expect(seasonalContext(vine, month).level).toBe(4);
  });

  it("limite l’affichage public aux identifiants admis par le propriétaire", () => {
    const admitted = seasonalPublication(false);
    expect(admitted.filter(item => item.calendar).map(item => item.production.id).sort()).toEqual([
      "potato", "sugar-beet", "vine",
    ]);
    expect(admitted.filter(item => item.historical).map(item => item.production.id).sort()).toEqual([
      "grain-maize", "oilseed-rape", "sunflower", "vine", "wheat", "winter-barley",
    ]);
    expect([...new Set(admitted.flatMap(item => item.associations.map(rule => rule.id)))].sort()).toEqual([
      "cereal-frost", "cereal-wet-sowing", "rape-dry-establishment", "vine-frost-budburst", "wheat-hot-grainfill",
    ]);
    expect(admitted.map(item => item.production.id).sort()).toEqual([
      "grain-maize", "oilseed-rape", "potato", "sugar-beet", "sunflower", "vine", "wheat", "winter-barley",
    ]);
  });
});
