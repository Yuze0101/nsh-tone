import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const schema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  order: z.number().optional(),
  group: z.string().optional(),
});

const api = (suffix: string) =>
  defineCollection({
    loader: glob({
      pattern: `*.${suffix}.md`,
      base: "./src/content/api",
      generateId: ({ entry }) => entry.replace(new RegExp(`\\.${suffix}\\.md$`), ""),
    }),
    schema,
  });

export const collections = {
  "api-en": api("en"),
  "api-zh": api("zh"),
  "pages-zh": defineCollection({
    loader: glob({ pattern: "*.zh.md", base: "./src/content/pages", generateId: ({ entry }) => entry.replace(/\.zh\.md$/, "") }),
    schema,
  }),
  "pages-en": defineCollection({
    loader: glob({ pattern: "*.en.md", base: "./src/content/pages", generateId: ({ entry }) => entry.replace(/\.en\.md$/, "") }),
    schema,
  }),
};
