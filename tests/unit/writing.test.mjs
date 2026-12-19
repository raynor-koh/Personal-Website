import { expect, test } from "bun:test";
import { recentPosts, related } from "../../src/lib/content";
import { readingMinutes, topicSlug } from "../../src/lib/writing";

test("topic paths normalize whitespace and preserve technical distinctions", () => {
  expect(topicSlug(" Web  Dev ")).toBe("web-dev");
  expect(new Set(["C", "C#", "C++"].map(topicSlug)).size).toBe(3);
  expect(topicSlug("I/O")).not.toContain("/");
});

test("reading estimates use a one-minute minimum", () => {
  expect(readingMinutes()).toBe(1);
  expect(readingMinutes("word ".repeat(201))).toBe(2);
});

test("drafts stay out of recent and related writing", () => {
  const posts = [1, 3, 2].map((day) => ({
    id: String(day),
    data: {
      publishedAt: new Date(2026, 0, day),
      tags: ["Web"],
      draft: day === 3,
    },
  }));
  expect(recentPosts(posts).map((post) => post.id)).toEqual(["2", "1"]);
  expect(related(posts[0], posts).map((post) => post.id)).toEqual(["2"]);
});
