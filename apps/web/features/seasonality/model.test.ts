import { describe, expect, it } from "vitest";
import { ANALYSIS_RULES } from "../agroclimatic/analysis-catalogue";
import rpg from "../../data/agriculture/rpg-manifest.json";
import { seasonalContext, windows } from "./model";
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
    for (const month of [12, 1, 2]) {
      expect(seasonalContext(vine, month)).toMatchObject({ level: 1, periods: [{ label: "Repos hivernal et taille" }] });
    }
    expect(seasonalContext(vine, 3)).toMatchObject({ level: 1, periods: [{ label: expect.stringMatching(/printemps/) }] });
    expect(seasonalContext(vine, 5)).toMatchObject({ level: 1, periods: [{ label: expect.stringMatching(/printemps/) }, { label: "Floraison" }] });
    for (const month of [0, 7, 11, 13, NaN]) expect(seasonalContext(vine, month).level).toBe(4);
  });

  it("s’abstient sans calendrier applicable ou avec une fenêtre expérimentale", () => {
    const beet = productions.find(production => production.id === "sugar-beet")!;
    const wheat = productions.find(production => production.id === "wheat")!;
    expect(seasonalContext(beet, 1).level).toBe(4);
    expect(seasonalContext(beet, 3).level).toBe(1);
    expect(seasonalContext(wheat, 10).level).toBe(1);
    expect(seasonalContext(wheat, 11).level).toBe(1);
    expect(seasonalContext(wheat, 12).level).toBe(4);
  });
});
