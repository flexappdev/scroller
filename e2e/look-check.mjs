// Opens the built site at phone, iPad, desktop and TV sizes. Checks alignment, loaders,
// words, totals and picture weight, and leaves pictures in shots/.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.argv[2] || "http://localhost:25000";
mkdirSync("shots", { recursive: true });
let failed = 0;
const ok = (name, pass, info = "") => { if (!pass) failed += 1; console.log(`${pass ? "ok  " : "FAIL"} ${name} ${info === "" ? "" : JSON.stringify(info)}`); };
const browser = await chromium.launch();
const sizes = [["phone", 390, 780, 2], ["ipad", 820, 1180, 1], ["laptop", 1366, 768, 1], ["tv", 1920, 1080, 1]];

const inspect = () => {
  const box = (e) => e.getBoundingClientRect(), mid = (e) => { const b = box(e); return b.top + b.height / 2; };
  const header = document.querySelector("header"), seen = [...header.querySelectorAll(":scope > a, :scope > span, :scope > div > a, :scope > div > button")].filter((e) => box(e).width);
  const mids = seen.map(mid), spread = Math.max(...mids) - Math.min(...mids);
  const logo = header.querySelector("a > span"), word = header.querySelector("[data-testid=wordmark]");
  return {
    spread: +spread.toFixed(1),
    word: word && box(word).width ? +(mid(word) - mid(logo)).toFixed(1) : 0,
    inside: seen.every((e) => box(e).left >= 0 && box(e).right <= innerWidth + 0.5),
    apart: seen.every((e, i) => !i || box(e).left >= box(seen[i - 1]).right - 0.5),
    wide: document.documentElement.scrollWidth <= innerWidth,
    font: getComputedStyle(document.body).fontFamily.slice(0, 9),
  };
};

for (const [name, width, height, scale] of sizes) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: width < 900 });
  const page = await context.newPage(); const errors = []; let bytes = 0, pictures = 0;
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("response", async (r) => { if (r.request().resourceType() === "image") { pictures += 1; bytes += (await r.body().catch(() => "")).length; } });
  const start = Date.now(); const response = await page.goto(BASE + "/", { waitUntil: "domcontentloaded" }); const html = (await response.body()).length;
  await page.waitForFunction(() => { const i = document.querySelector("[data-card-index='0'] img"); return !i || (i.complete && i.naturalWidth); }, null, { timeout: 20000 }).catch(() => ok(`${name} first picture`, false));
  const firstPicture = Date.now() - start;
  await page.waitForFunction(() => /assets/.test(document.querySelector("[data-card-index='0']")?.textContent || "") && !document.querySelector("[data-card-index='0'] .wikai-skeleton"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const v = await page.evaluate(inspect);
  ok(`${name} header on one line`, v.spread <= 1 && Math.abs(v.word) <= 1, v); ok(`${name} header fits`, v.inside && v.apart && v.wide); ok(`${name} AIOS font`, /Segoe UI/.test(v.font), v.font);
  ok(`${name} light`, bytes < 1_500_000 && html < 450_000, { html, pictures, bytes, firstPicture });
  await page.screenshot({ path: `shots/${name}-home.png` });
  await page.evaluate(() => { const f = document.querySelector("[data-testid=mediai-feed] .snap-y"); f.scrollTo({ top: innerHeight * 3, behavior: "instant" }); });
  await page.waitForTimeout(1500);
  ok(`${name} cards fill in as you scroll`, await page.evaluate(() => !!document.querySelector("[data-card-index='3'] h1") && !document.querySelector("[data-card-index='0'] h1")));
  // pick a topic Wikipedia certainly has, if the feed holds one
  const topic = await page.evaluate(async () => { for (const s of [...document.querySelectorAll("[data-card-index]")].slice(0, 25)) { const t = s.getAttribute("aria-label"); const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(t.replaceAll(" ", "_"))).then((x) => x.ok && x.json()).catch(() => null); if (r?.type === "standard" && r.description && r.extract) { s.scrollIntoView({ behavior: "instant" }); return t; } } return null; });
  if (topic) {
    await page.waitForTimeout(1800);
    const words = page.locator(`section[aria-label=${JSON.stringify(topic)}] [data-testid=card-words] p`);
    ok(`${name} tagline and description`, (await words.count()) === 2, topic);
    await page.screenshot({ path: `shots/${name}-card.png` });
    await page.getByRole("button", { name: `Open details for ${topic}`, exact: true }).click({ position: { x: 60, y: Math.round(height * 0.35) } });
    await page.waitForTimeout(1500);
    ok(`${name} words in the details panel`, (await page.locator("[data-testid=sheet-words] p").count()) === 2);
    if (width >= 1280) ok(`${name} total follows the pick`, (await page.getByTestId("asset-total").textContent()).includes(topic));
    await page.screenshot({ path: `shots/${name}-details.png` });
    await page.getByRole("button", { name: "Close", exact: true }).click();
  } else console.log("note no Wikipedia topic found in the first 25 cards");
  await page.getByRole("button", { name: "Shuffle to a random card" }).click(); ok(`${name} dice says so`, await page.getByText("Rolling the dice").isVisible());
  await page.route(/version/, async (r) => { await new Promise((d) => setTimeout(d, 900)); await r.continue(); });
  await page.evaluate(() => { const a = document.querySelector('nav a[href="/explore"]'); a.click(); });
  ok(`${name} says what is opening`, await page.getByTestId("opening").isVisible().catch(() => false));
  for (const path of ["version", "explore", "wiki", "saved", "about"]) {
    await page.goto(`${BASE}/${path}`, { waitUntil: "load" }); await page.waitForTimeout(500); const w = await page.evaluate(inspect);
    ok(`${name} /${path}`, w.spread <= 1 && w.inside && w.apart && w.wide, w); if (["version", "wiki", "explore"].includes(path)) await page.screenshot({ path: `shots/${name}-${path}.png` });
  }
  ok(`${name} no page errors`, !errors.length, errors); await context.close();
}
await browser.close(); console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
