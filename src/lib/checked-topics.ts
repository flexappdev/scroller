import checkedTopics from "../../data/mediai/checked-topics.json";
import explicitTopics from "../../data/mediai/explicit-topics.json";
import otherHidden from "../../data/mediai/other-hidden-topics.json";

// Mediai pictures are AI-made and photorealistic, so a card for a real person is a fake picture of
// them. Only topics checked not to be about a real person are shown. Anything not on the list stays
// hidden, which covers topics Mediai adds later. Nothing is deleted: add a topic to show it.
const CHECKED = new Set<string>(checkedTopics);

// Sexually explicit topics are hidden too. Take a topic off that list to show it again.
const EXPLICIT = new Set<string>(explicitTopics);
// So are ways to harm people, groups that abuse children, and internal page and tool names.
const OTHER = new Set<string>([...otherHidden.harm, ...otherHidden.internal]);

export function isCheckedTopic(topic: string): boolean {
  return CHECKED.has(topic) && !EXPLICIT.has(topic) && !OTHER.has(topic);
}

/** Mediai's own folders in the bucket. /images lists raw files, with no topic to check. */
export function isMediaiKey(key: string): boolean {
  return /^media(-baseline)?\//.test(key);
}
