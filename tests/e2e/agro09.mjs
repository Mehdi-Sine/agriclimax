import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const origin = process.env.AGRO09_BROWSER_ORIGIN ?? "http://127.0.0.1:3019";
const output = process.env.AGRO09_BROWSER_OUTPUT ?? "work/agro09/browser";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  args: ["--no-sandbox"],
  executablePath: process.env.AGRO09_CHROMIUM,
});
try {
  for (const [name, width, height] of [["ordinateur", 1440, 1000], ["mobile", 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    const url = new URL("/journal/preview?date=2026-11-29", origin);
    if (process.env.AGRO09_RECIPE_EDITION_ID) url.searchParams.set("id", process.env.AGRO09_RECIPE_EDITION_ID);
    const response = await page.goto(url.href, { timeout: 90_000 });
    assert.equal(response?.status(), 200);
    const situations = page.locator("#filieres article").filter({ hasText: "Le stade et les effets au champ restent à confirmer." });
    await situations.first().waitFor();
    assert.equal(await situations.count(), 2);
    const maps = await situations.getByRole("link", { name: "Voir l’indicateur et la méthode" }).evaluateAll(links => links.map(link => link.href));
    assert.deepEqual(maps.map(value => {
      const url = new URL(value);
      return [url.pathname, url.searchParams.get("agro"), url.searchParams.get("agro_end"), url.searchParams.get("pra")];
    }), [
      ["/analyse", "wet_sequence1", "2026-11-22", "pra:01195"],
      ["/analyse", "field_frost", "2026-11-22", "pra:38217"],
    ]);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.locator("#filieres > .edition-field").first().screenshot({ path: join(output, name + ".png") });
    await page.close();
  }
} finally {
  await browser.close();
}
