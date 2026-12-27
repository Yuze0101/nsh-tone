---
title: GenUI
description: "The json-render GenUI engine ported for NSH: spec/catalog/validation/streaming/renderer, 8 channel compilers and A2UI, AG-UI and OpenUI adapters."
order: 10
lang: en
---

# GenUI

`nsh-tone/genui` is NSH Tone's port of Tone's `@tone-ui/json-render` (MIT), built as a standalone TypeScript layer: spec → validation → runtime → rendering and channels. The engine is the same on every NSH target; no React and no Zod run inside it (NSH TSX runs on the NSH runtime, and a small zero-dependency schema builder replaces Zod).

## Entry and exports

`nsh-tone/genui` (`packages/tone/src/genui/index.ts`) re-exports:

| Module | Files | Contents |
|---|---|---|
| Core runtime | `core/index.ts` | Spec engine (RFC 6901 pointer, RFC 6902 patch, dynamic expressions `$state` / `$bindState` / `$event` / `$template` / `$cond` / `$item` / `$index` / `$fn`), whitelisted pure functions, validation (forbidden props, safe URL protocols, form field rules), event bus with ring history, streaming parser and stream repair, renderer runtime with actions, approval gating and dirty-path protection |
| Tone catalog | `catalog.ts`, `catalog-extended.ts`, `schema.ts` | 59 components in 8 groups (layout, feedback, input, navigation, data, charts, overlay, ai), 8 actions (`setState`, `toggleState`, `resetState`, `submitForm`, `notify`, `trackChange`, `navigate`, `deleteResource`), 7 design-constitution rules, `defineToneCatalog`, `validateProps`, `validateSpec`, `toJsonSchema`, `toA2UICatalog`, `prompt`, and immutable `extend` |
| NSH renderer | `renderer.tsx`, `registry.tsx`, `registry-extended.tsx` | `ToneSpecRenderer` and `toneRegistry` with implementations for all 59 catalog components built from NSH Tone components (26 core adapters plus 33 extended adapters) |
| Channel compilers | `channels/` | Feishu, DingTalk, WeCom, Slack, Discord, Teams, Telegram and Email compilers, plus the Anti-LCD interaction engine, storage and debounce loop |
| Protocol adapters | `a2ui/`, `ag-ui/`, `openui/` | A2UI 1.0 bidirectional adapter, AG-UI SSE parser and runtime adapter, OpenUI library adapter and compatibility bridge |

## Security model

- Component props are validated against the catalog schema (unknown keys, missing required props, wrong types or enums are rejected by default).
- Inline `on*` handlers, `dangerouslySetInnerHTML` / `innerHTML` / `srcDoc` and other forbidden props are rejected anywhere in the tree.
- URL-bearing props allow only `https:`, `http:`, `mailto:`, `tel:` and relative paths (`/`, `#`, `./`, `../`).
- Destructive actions require approval through the configured approval handler (fail-closed when none is configured).
- Spec depth, node count, repeat length and watcher cascade depth are bounded.

## Differences from Tone

- React hooks, `React.memo` and error boundaries are replaced by `<Each>` row retention keyed on instance ids and synchronous `try/catch` reporting through `render:error`.
- The render context exposes reactive accessors (`node()`, `props()`, `bindings()`, `state()`, `fieldError()`) instead of a fresh props object per render.
- `testID` values are stable and derived from element keys (`genui-<elementKey>`).
- The streaming, repair, channel and protocol layers are pure TypeScript and are tested directly with Node (`tests/genui-*.test.ts`).
