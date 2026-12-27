import { CATALOG, localize, type Lang } from "./catalog";
import { plainPageMarkdown, plainMarkdown } from "./markdown";
import { SITE_DESCRIPTION, SITE_TITLE, componentRoute, abs, GROUP_LABELS } from "./site";

const HEADER =
  `# ${SITE_TITLE}\n\n> ${SITE_DESCRIPTION}\n\n` +
  `Every page below is also served as Markdown at its URL plus \`.md\` (for example /components/button.md). ` +
  `Live demos run in \`play/index.html#<id>\`; the Playground compiles TSX in the browser.\n`;

function entryLinks(lang: Lang): string {
  const lines: string[] = [];
  for (const group of ["core", "form", "feedback"] as const) {
    const items = CATALOG.filter((e) => e.group === group);
    if (items.length === 0) continue;
    lines.push(`### ${GROUP_LABELS[group][lang]}\n`);
    for (const e of items) {
      const loc = localize(e, lang);
      lines.push(`- [${loc.title}](${abs(componentRoute(e.id, lang))}.md): ${loc.description.replace(/\s+/g, " ")}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/** `llms.txt`: the index grouped by language and component group, linking Markdown. */
export function buildLlmsIndex(lang: Lang): string {
  const guideTitle = lang === "zh" ? "指南" : "Guide";
  const genuiTitle = "GenUI";
  return (
    `${HEADER}\n## ${lang === "zh" ? "文档站（中文）" : "Site (English)"}\n\n` +
    `- [${guideTitle}](${abs(lang === "zh" ? "zh/guide" : "guide")}.md)\n` +
    `- [${genuiTitle}](${abs(lang === "zh" ? "zh/genui" : "genui")}.md)\n\n` +
    `${lang === "zh" ? "## 组件（中文）" : "## Components (English)"}\n\n` +
    entryLinks(lang) +
    `\n## ${lang === "zh" ? "其他语言" : "Other languages"}\n\n` +
    `- [${lang === "zh" ? "English" : "中文"}](${abs(lang === "zh" ? "llms.txt" : "zh/llms.txt")})\n`
  );
}

/** `llms-full.txt`: every English component page and the guide / genui pages in full. */
export function buildLlmsFull(): string {
  const parts: string[] = [];
  for (const e of CATALOG) {
    parts.push(
      `---\n\nurl: ${abs(componentRoute(e.id, "en"))}\nlang: en\n\n${plainMarkdown(e, "en")}\n\nSource: ${abs(componentRoute(e.id, "en"))}`
    );
  }
  parts.push(`---\n\nurl: ${abs("guide")}\nlang: en\n\n${plainPageMarkdown("guide", "en")}\n\nSource: ${abs("guide")}`);
  parts.push(`---\n\nurl: ${abs("genui")}\nlang: en\n\n${plainPageMarkdown("genui", "en")}\n\nSource: ${abs("genui")}`);
  return `${HEADER}\n---\n\n${parts.join("\n\n")}\n`;
}
