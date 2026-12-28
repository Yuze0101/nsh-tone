import { defineConfig } from "astro/config";

// NSH Tone docs site: static Astro output. Markdown sources live in
// `src/content/api/<id>.{en,zh}.md`; pages, every page's `.md` twin,
// `llms.txt` and `llms-full.txt` are generated from `src/generated/catalog.ts`.
const configuredBase = process.env.PUBLIC_SITE_BASE || "/";
const BASE = configuredBase === "/" ? "/" : `/${configuredBase.replace(/^\/+|\/+$/g, "")}/`;

export default defineConfig({
  site: "https://yuze0101.github.io",
  base: BASE,
  outDir: process.env.SITE_OUT_DIR || "./dist",
  output: "static",
  trailingSlash: "never",
  build: {
    format: "directory",
  },
  vite: {
    build: { chunkSizeWarningLimit: 900 },
  },
});
