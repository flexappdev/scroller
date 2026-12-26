// Browser check for /vidai against a running build: node e2e/vidai-check.mjs http://localhost:25000
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:25000";
const feed = JSON.parse(readFileSync("data/vidai/feed.json", "utf8"));
const newest = [...feed.items].sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
const wide = newest.find((i) => i.aspect === "16:9");
mkdirSync("vidai-shots", { recursive: true });

const browser = await chromium.launch();
for (const [name, viewport] of Object.entries({ phone: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, ipadpro: { width: 1024, height: 1366 }, laptop: { width: 1280, height: 720 }, desktop: { width: 1440, height: 900 } })) {
  for (const theme of ["dark", "light"]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript((t) => localStorage.setItem("scroller-theme", t), theme);
    await page.goto(`${base}/vidai`, { waitUntil: "load" });

    const cards = page.locator("article[data-video]");
    assert.equal(await cards.count(), feed.items.length, "every video is listed");
    assert.equal(await cards.first().getAttribute("data-video"), newest[0].youtube_id, "newest first");
    assert.equal(await page.locator("iframe").count(), 0, "no player before a tap");
    await page.waitForFunction(() => document.querySelector("article img")?.naturalWidth > 0);
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]);
    assert.ok(size[0] <= size[1], `no sideways scroll: ${size}`);
    assert.ok(size[2] <= size[3] + 1, `only the feed scrolls: ${size}`);
    const cut = await page.evaluate(() => [...document.querySelectorAll("article")].filter((card) => {
      const box = card.getBoundingClientRect();
      return [...card.children].some((el) => { const r = el.getBoundingClientRect(); return r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom + 1; });
    }).map((card) => card.dataset.video));
    assert.deepEqual(cut, [], "every video and its text fit inside the card");
    await page.waitForTimeout(1000); // let the first paint land, or the shot is black
    await page.screenshot({ path: `vidai-shots/${name}-${theme}.png` });

    await cards.first().getByRole("button", { name: /^Play/ }).click();
    const src = await page.locator("iframe").getAttribute("src");
    assert.ok(src.startsWith(`https://www.youtube-nocookie.com/embed/${newest[0].youtube_id}?`), src);
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `vidai-shots/${name}-${theme}-playing.png` });
    await cards.nth(3).scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelectorAll("iframe").length === 0);

    for (const [key, label] of Object.entries(feed.channels)) {
      const expected = feed.items.filter((i) => i.channel === key).length;
      if (!expected) continue;
      await page.getByRole("button", { name: `${label} ${expected}`, exact: true }).click();
      assert.equal(await cards.count(), expected, `${label} filter`);
      assert.ok(page.url().endsWith(`?channel=${key}`), page.url());
    }
    await page.goto(`${base}/vidai?channel=${wide.channel}`, { waitUntil: "load" });
    const wideCard = page.locator(`[data-video="${wide.youtube_id}"]`);
    await wideCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `vidai-shots/${name}-${theme}-wide.png` });
    assert.deepEqual(errors, [], "no page errors");
    await page.close();
    console.log(`ok ${name} ${theme}`);
  }
}
await browser.close();
