import { expect, test } from "bun:test";
import { recentPosts, related } from "../../src/lib/content";
import { readingMinutes } from "../../src/lib/writing";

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
