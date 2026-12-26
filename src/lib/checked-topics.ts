import checkedTopics from "../../data/mediai/checked-topics.json";

// Mediai pictures are AI-made and photorealistic, so a card for a real person is a fake picture of
// them. Only topics checked not to be about a real person are shown. Anything not on the list stays
// hidden, which covers topics Mediai adds later. Nothing is deleted: add a topic to show it.
const CHECKED = new Set<string>(checkedTopics);

export function isCheckedTopic(topic: string): boolean {
  return CHECKED.has(topic);
}

/** Mediai's own folders in the bucket. /images lists raw files, with no topic to check. */
export function isMediaiKey(key: string): boolean {
  return /^media(-baseline)?\//.test(key);
}
