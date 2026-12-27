import type { APIRoute } from "astro";
import { buildLlmsIndex } from "../lib/llms";

export const GET: APIRoute = async () =>
  new Response(buildLlmsIndex("en"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
