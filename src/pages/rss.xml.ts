import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { profile } from "../data/profile";
import { recentPosts } from "../lib/content";
export const GET: APIRoute = async ({ site }) =>
  rss({
    site: site!,
    title: `${profile.name} – Writing`,
    description: profile.intro,
    items: recentPosts(await getCollection("blog")).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.publishedAt,
      categories: data.tags,
      link: `/blog/${id}/`,
    })),
  });
