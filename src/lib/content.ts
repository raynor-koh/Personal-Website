import type { CollectionEntry } from "astro:content";
type Project = CollectionEntry<"projects">;
type Post = CollectionEntry<"blog">;
type Entry = Project | Post;

export function published(entry: Entry) {
  return !entry.data.draft;
}

export function publishedProjects(projects: Project[]) {
  return projects
    .filter(published)
    .sort(
      (a, b) =>
        Number(b.data.featured) - Number(a.data.featured) ||
        a.data.order - b.data.order ||
        a.id.localeCompare(b.id),
    );
}

export function featuredProjects(projects: Project[]) {
  return publishedProjects(projects).filter((p) => p.data.featured);
}

function publicationDay(post: Post) {
  return Math.floor(post.data.publishedAt.getTime() / 86_400_000);
}

export function recentPosts(posts: Post[]) {
  return posts
    .filter(published)
    .sort(
      (a, b) =>
        publicationDay(b) - publicationDay(a) ||
        (b.data.order ?? -Infinity) - (a.data.order ?? -Infinity) ||
        a.id.localeCompare(b.id),
    );
}

export function featuredPosts(posts: Post[]) {
  return recentPosts(posts).filter((post) => post.data.featured);
}

function topics({ data }: Entry) {
  return "tags" in data ? data.tags : data.categories;
}

export function related<T extends Entry>(current: T, entries: T[], limit = 3) {
  const labels = new Set(topics(current));
  return entries
    .filter((entry) => published(entry) && entry.id !== current.id)
    .map((entry) => ({
      entry,
      score: topics(entry).filter((label) => labels.has(label)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id))
    .slice(0, limit)
    .map((item) => item.entry);
}
