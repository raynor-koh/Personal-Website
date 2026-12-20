export const postDate = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function readingMinutes(body = "") {
  const text = body
    .replace(/^import .*$/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\]\([^)]+\)/g, "]");
  return Math.max(1, Math.ceil((text.match(/\S+/g)?.length ?? 0) / 200));
}
