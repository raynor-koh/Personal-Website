import { expect, test } from "bun:test";
import { featuredPosts, recentPosts, related } from "../../src/lib/content";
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

test("posts sort by date, then explicit order, then ID", () => {
  const post = (id, day, order, hour = 0) => ({
    id,
    data: { publishedAt: new Date(Date.UTC(2026, 0, day, hour)), order, draft: false },
  });
  const posts = [
    post("unranked-old", 1),
    post("ranked-later", 3, 2),
    post("b", 2, 1, 23),
    post("higher", 2, 2, 1),
    post("no-order", 2),
    post("unranked-new", 4),
    post("a", 2, 1),
  ];
  expect(recentPosts(posts).map((entry) => entry.id)).toEqual([
    "unranked-new", "ranked-later", "higher", "a", "b", "no-order", "unranked-old",
  ]);
});

test("featured posts exclude drafts and retain the normal post order", () => {
  const posts = [
    { id: "older", data: { publishedAt: new Date("2026-01-01"), featured: true, draft: false } },
    { id: "other", data: { publishedAt: new Date("2026-01-04"), featured: false, draft: false } },
    { id: "draft", data: { publishedAt: new Date("2026-01-03"), featured: true, draft: true } },
    { id: "newer", data: { publishedAt: new Date("2026-01-02"), featured: true, draft: false } },
  ];
  expect(featuredPosts(posts).map((post) => post.id)).toEqual(["newer", "older"]);
});
