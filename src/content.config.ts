import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const common = {
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
};
const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.mdx" }),
  schema: ({ image }) =>
    z.object({
      ...common,
      cover: image().optional(),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date().optional(),
      order: z.number().int().optional(),
      tags: z.array(z.string().trim().min(1)),
      project: reference("projects").optional(),
      showDescription: z.boolean().default(false),
    }),
});
const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.mdx" }),
  schema: ({ image }) =>
    z.object({
      ...common,
      cover: image().optional(),
      technologies: z.array(z.string()),
      socialImage: image().optional(),
      categories: z.array(z.string()),
      startedAt: z.coerce.date().optional(),
      completedAt: z.coerce.date().optional(),
      status: z.enum(["active", "completed", "archived"]),
      githubUrl: z.httpUrl().optional(),
      liveUrl: z.httpUrl().optional(),
      order: z.number().int(),
    }),
});
export const collections = { blog, projects };
