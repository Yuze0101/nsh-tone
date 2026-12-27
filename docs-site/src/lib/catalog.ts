import { CATALOG, CATALOG_BY_ID, type CatalogEntry } from "../generated/catalog";

export { CATALOG, CATALOG_BY_ID, type CatalogEntry };

export type Lang = "en" | "zh";

export interface Localized {
  entry: CatalogEntry;
  lang: Lang;
  id: string;
  title: string;
  description: string;
  name: string;
}

export function localize(entry: CatalogEntry, lang: Lang): Localized {
  return {
    entry,
    lang,
    id: entry.id,
    title: lang === "zh" ? entry.titleZh : entry.titleEn,
    description: lang === "zh" ? entry.descriptionZh : entry.descriptionEn,
    name: lang === "zh" ? entry.nameZh : entry.name,
  };
}

export function entryFor(id: string): CatalogEntry | undefined {
  return CATALOG_BY_ID.get(id);
}

export function orderedFor(lang: Lang): Localized[] {
  return CATALOG.map((e) => localize(e, lang));
}

export function neighbors(id: string, lang: Lang): { prev?: Localized; next?: Localized } {
  const list = orderedFor(lang);
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) return {};
  return { prev: list[i - 1], next: list[i + 1] };
}

/** Stable heading slug from heading text (ASCII and CJK kept, punctuation dropped). */
export function slugify(text: string): string {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "section";
}
