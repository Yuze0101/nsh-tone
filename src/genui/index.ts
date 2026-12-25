/**
 * `nsh-tone/genui` — NSH Tone GenUI engine ported from Tone's
 * `@tone-ui/json-render` (MIT).
 *
 * Current W-14 slices: the framework-agnostic core runtime (spec engine,
 * whitelisted functions, streaming parser/repair, validation, renderer runtime
 * and event bus), the zero-Zod Tone UI catalog (59 components, 8 actions,
 * strict prop/param/spec validation, prompt builders, JSON Schema / A2UI
 * catalog export and immutable `extend`), and the NSH spec renderer +
 * component registry (26 core components mapped to NSH Tone components).
 *
 * Extended registry coverage (59 components via `toneRegistry`) and the 8
 * channel compilers (Feishu / DingTalk / WeCom / Slack / Discord / Teams /
 * Telegram / Email plus the stateless update engine) are included; protocol
 * adapters follow in the remaining W-14 steps.
 */
export * from "./core/index.ts";
export * from "./catalog.ts";
export * from "./registry.tsx";
export * from "./renderer.tsx";
export * from "./channels/index.ts";
export * from "./a2ui/index.ts";
export * from "./ag-ui/index.ts";
export * from "./openui/index.ts";
export {
  Schema,
  z,
  schemaShape,
  schemaKindOf,
  schemaIsOptional,
  schemaToJsonSchema,
  type SchemaInit,
  type SchemaIssue,
  type SchemaKind,
  type SafeParseResult,
  type ZodObject,
  type ZodRawShape,
  type ZodType,
} from "./schema.ts";
