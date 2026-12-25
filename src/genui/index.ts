/**
 * `nsh-tone/genui` — NSH Tone GenUI engine ported from Tone's
 * `@tone-ui/json-render` (MIT).
 *
 * Current W-14 slice: the framework-agnostic core runtime (zero React / zero
 * Zod): spec engine (`$state`, `$bindState`, `$event`, `$template`, `$cond`,
 * `$item`, `$index`, `$fn`, RFC 6901 pointers & RFC 6902 patches), whitelisted
 * pure functions, streaming parser & self-healing repair, security whitelist
 * validation, renderer runtime (repeat expansion, forms, watchers, action
 * queue, destructive approval gate) and observability event bus.
 *
 * Catalog, NSH renderer, channel compilers and protocol adapters follow in the
 * remaining W-14 steps.
 */
export * from "./core/index.ts";
