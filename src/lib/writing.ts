export function topicSlug(label: string) {
  return label
    .trim()
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(
      /[^a-z0-9-]/gu,
      (char) => "_" + char.codePointAt(0)!.toString(16) + "_",
    );
}

export const postDate = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function readingMinutes(body = "") {
  const text = body
    .replace(/^import .*$/gm, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\]\([^)]+\)/g, "]");
  return Math.max(1, Math.ceil((text.match(/\S+/g)?.length ?? 0) / 200));
}
