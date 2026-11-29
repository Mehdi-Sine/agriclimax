import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const origin = process.env.AGRO08_BROWSER_ORIGIN ?? "http://127.0.0.1:3018";
const output = process.env.AGRO08_BROWSER_OUTPUT ?? "work/agro08/browser";
const fixture = process.env.AGRO08_WEATHER_FIXTURE;
const contrastFixture = process.env.AGRO08_CONTRAST_FIXTURE;
const contrast = contrastFixture ? await readFile(contrastFixture, "utf8") : undefined;
const weather = fixture ? await readFile(fixture, "utf8") : undefined;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 } });
    const page = await context.newPage();
    const agriculturalReads = [];
    page.on("request", request => {
      if (request.url().includes("/api/agriculture?action=dataset")) agriculturalReads.push(request.url());
    });
    if (weather) await page.route("**/api/agroclimatic?**", route =>
      route.fulfill({ contentType: "application/json", body:
        contrast && new URL(route.request().url()).searchParams.get("start") === "2026-10-02" ? contrast : weather,
      }));
    await page.goto(origin + "/analyse?production=field&agro=wet_sequence1&agro_start=2026-11-15&agro_end=2026-11-21",
      { waitUntil: "domcontentloaded", timeout: 120_000 });
    const section = page.locator("details.unified-method").filter({
      has: page.getByText("Situations agroclimatiques conditionnelles", { exact: true }),
    });
    const header = section.locator("summary").first();
    await header.waitFor({ timeout: 75_000 });
    assert.equal(agriculturalReads.length, 0);
    await header.click();
    await section.getByText("rapprochements conditionnels sur 713 PRA", { exact: false }).waitFor();
    await section.getByLabel("Production", { exact: true }).selectOption("winter-barley");
    await section.getByText("rapprochements conditionnels sur 713 PRA", { exact: false }).waitFor();
    const region = section.locator("details").filter({ has: page.locator("summary").filter({ hasText: /^Auvergne-Rhône-Alpes ·/ }) });
    await region.locator("summary").click();
    const pra = region.getByLabel("Fiche PRA");
    await pra.selectOption("pra:01195");
    await region.getByText("Impact inconnu.", { exact: false }).waitFor();
    await region.getByRole("link", { name: /ARVALIS/ }).waitFor();
    await region.getByText("Le RPG couvre le groupe de cultures.", { exact: false }).waitFor();
    await section.scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: join(output, `analyse-${width}.png`) });
    await region.getByRole("button", { name: "Localiser sur la carte météo" }).click();
    await page.waitForURL(url => url.searchParams.get("pra") === "pra:01195");
    if (width === 1440 && contrast) {
      await page.goto(origin + "/analyse?production=field&agro=wet_sequence1&agro_start=2026-10-02&agro_end=2026-10-02");
      await header.click();
      await section.getByText("579 sans signal météo", { exact: false }).waitFor();
      await section.getByText("68 avec météo insuffisamment qualifiée", { exact: false }).waitFor();
      await page.route("**/api/agriculture?action=dataset**", route => route.fulfill({ status: 503 }));
      await section.getByLabel("Production", { exact: true }).selectOption("winter-barley");
      await section.getByRole("alert").getByText("Surfaces déclarées RPG indisponibles.").waitFor();
    }
    await context.close();
    console.log(`Analyse ${width}px · chargement différé, production, région et PRA vérifiés.`);
  }
} finally {
  await browser.close();
}
