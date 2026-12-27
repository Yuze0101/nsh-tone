import type { APIRoute } from "astro";
import { markdownResponse } from "../../../lib/markdown";
import { CATALOG, type CatalogEntry } from "../../../lib/catalog";

export function getStaticPaths() {
  return CATALOG.map((entry) => ({ params: { id: entry.id }, props: { entry } }));
}

export const GET: APIRoute = ({ props }) => markdownResponse((props as { entry: CatalogEntry }).entry, "zh");
