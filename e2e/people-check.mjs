// No real people and no explicit topics in the Mediai feed: node e2e/people-check.mjs http://localhost:25000
// Works against a local build, a preview or the live site.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:25000";
const checked = new Set(JSON.parse(readFileSync("data/mediai/checked-topics.json", "utf8")));
const explicit = JSON.parse(readFileSync("data/mediai/explicit-topics.json", "utf8"));
const other = JSON.parse(readFileSync("data/mediai/other-hidden-topics.json", "utf8"));
const people = ["Robbie Williams", "Barack Obama", "Kylie Minogue", "Susan Sarandon", "BB-032 — Bad Bunny Marine Biologist", "Murder of James Bulger", "Marsha P. Johnson", "Liam Millar", "Mauro Icardi", "Stephen Wilson Jr."];
for (const name of people) assert.ok(!checked.has(name), `${name} must not be on the checked list`);

const seen = new Set();
let pages = 0;
for (let offset = 0; offset !== null; pages += 1) {
  const res = await fetch(`${base}/api/mediai?offset=${offset}&limit=800`);
  assert.equal(res.status, 200);
  const page = await res.json();
  for (const item of page.items) seen.add(item.topic);
  offset = page.nextOffset;
}
assert.deepEqual([...seen].filter((topic) => !checked.has(topic)), [], "only checked topics are served");
assert.deepEqual(explicit.filter((topic) => seen.has(topic)), [], "no explicit topic is served");
assert.deepEqual([...other.harm, ...other.internal].filter((topic) => seen.has(topic)), [], "no harmful or internal topic is served");
assert.ok(seen.size > 1000, `the feed still has plenty to show, got ${seen.size}`);

for (const path of ["/", "/browse", "/explore", "/mediai-videos", "/mediai-audio"]) {
  const res = await fetch(base + path);
  assert.equal(res.status, 200, path);
  const html = await res.text();
  for (const name of people) assert.ok(!html.includes(name), `${name} on ${path}`);
}
console.log(`ok: ${seen.size} topics over ${pages} pages, no unchecked, explicit, harmful or internal topic`);
