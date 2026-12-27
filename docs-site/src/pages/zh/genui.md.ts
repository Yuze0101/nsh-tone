import type { APIRoute } from "astro";
import { plainPageMarkdown } from "../../lib/markdown";

export const GET: APIRoute = async () =>
  new Response(plainPageMarkdown("genui", "zh") + "\n", { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
