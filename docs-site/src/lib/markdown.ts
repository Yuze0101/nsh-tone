import { readFileSync } from "node:fs";
import { join } from "node:path";
import { localize, type CatalogEntry, type Lang } from "./catalog";
import { abs, componentRoute, url } from "./site";

const ROOT = process.cwd();

export function bodyWithoutFrontmatter(content: string): string {
  return content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

/** Rewrite relative and absolute site links to absolute `.md` URLs. */
function rewriteLinks(body: string, pageRoute: string): string {
  return body.replace(/\]\(([^)\s]+?)(#[^)]*)?\)/g, (whole, link: string, hash = "") => {
    if (/^[a-z][a-z\d+.-]*:/i.test(link) || link.startsWith("#") || link.startsWith("//")) return whole;
    if (link.startsWith("/")) {
      const route = link.replace(/\.md$/, "").replace(/^\/(zh\/)?api\/([^/]+)$/, (_m, zh, id) => `/${zh ?? ""}components/${id}`);
      return `](${abs(route)}${link.endsWith(".md") ? "" : ""}.md${hash})`;
    }
    // relative ./foo.md or ../foo.md inside the content directory
    const resolved = new URL(link, `https://x/${pageRoute}`).pathname;
    return `](${abs(resolved.replace(/\.md$/, ""))}.md${hash})`;
  });
}

/** The page as clean Markdown for LLM / `.md` consumers: one `# Title` then the body. */
export function plainMarkdown(entry: CatalogEntry, lang: Lang): string {
  const loc = localize(entry, lang);
  const file = join(ROOT, "src/content/api", `${entry.id}.${lang}.md`);
  let body = bodyWithoutFrontmatter(readFileSync(file, "utf8"));
  body = body.replace(/^#\s+.+\r?\n+/, "");
  body = rewriteLinks(body, componentRoute(entry.id, lang));
  return `# ${loc.title}\n\n${body}`;
}

export function markdownResponse(entry: CatalogEntry, lang: Lang): Response {
  const loc = localize(entry, lang);
  const front = [
    `url: ${abs(componentRoute(entry.id, lang))}`,
    `description: ${JSON.stringify(loc.description)}`,
    `export: ${entry.export}`,
    `category: ${entry.category}`,
    `group: ${entry.group}`,
    `lang: ${lang}`,
  ];
  const text = `---\n${front.join("\n")}\n---\n\n${plainMarkdown(entry, lang)}\n`;
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}

/** A content-page markdown body (guide / genui). */
export function plainPageMarkdown(name: string, lang: Lang): string {
  const file = join(ROOT, "src/content/pages", `${name}.${lang}.md`);
  const raw = readFileSync(file, "utf8");
  const title = /^title:\s*(.+)$/m.exec(raw)?.[1]?.replace(/^"|"$/g, "") ?? name;
  return `# ${title}\n\n${bodyWithoutFrontmatter(raw)}`;
}

export { url };
