---
title: Timeline
description: "ToneTimeline — Tone UI's chronological event stream (bucket B: View/Text + ToneIcon): accessible list landmark, 14pt-gap column, 32pt start-padded items, 24×24 round tone nodes (neutral 8pt ring, success check, info, warning triangle, destructive/danger circle-x, ai cpu, or custom icon), 1pt per-item connectors that meet the next node and stop before the last, wrapping baseline header with 14pt/500 ink title, badge, 13pt tabular muted time, 14pt muted detail at body leading, optional 13pt meta slot, reactive item updates, dark tokens and narrow wrapping."
order: 88
group: core
---

# Timeline

`ToneTimeline` is Tone's chronological event stream, composed on NSH from
**View/Text + ToneIcon**. The root is a `role="list"` column (optional
`accessibilityLabel` names the landmark) with 14pt gaps (`space-y-3.5`) and
no margins, padding or list markers.

**Items**: each event is a relative row with a 32pt start padding (`ps-8`,
`paddingStart: 32`). A 1pt `tone-border` connector is positioned at the node
centre (`left: 11.5`, i.e. start 12pt minus half a point) from 24pt down to
−14pt (`top: 24`, `bottom: -14`), so it starts at the node bottom, crosses the
14pt gap and meets the next node; the last item renders no connector. The
connector and node are hidden from readers (decorative).

**Nodes**: a 24×24 round box at the start/top (`borderRadius: 9999`), 1pt tone
edge, `tone-bg-surface` fill and a centred glyph. Tones (`tone`, default
`neutral`; `danger` aliases `destructive`):

| `tone` | node border | glyph ink | default glyph |
|---|---|---|---|
| `neutral` / unset | `tone-border` | `tone-ink-muted` | 8pt ring (hollow circle, 1.5pt stroke) |
| `success` | `tone-border` | `tone-ink-secondary` | 12pt `check` |
| `info` | `tone-border` | `tone-ink-secondary` | 12pt `info` |
| `warning` | `tone-border` | `tone-warning` | 12pt `triangle-alert` |
| `destructive` / `danger` | `tone-danger-border` | `tone-danger` | 12pt `circle-x` |
| `ai` | `tone-border` | `tone-ink-secondary` | 12pt `cpu` |

Glyphs are `ToneIcon`s at 12pt (`absoluteStrokeWidth`, 1.5 grid stroke) or an
8×8 ring for the neutral dot; a custom `icon` JSX replaces the default glyph
inside a centred box. Custom icons do not inherit the node ink — style them
yourself.

**Content** (inset 32pt from the start edge):

- **Header**: a wrapping baseline space-between row (gap 8). Left is a
  shrinkable, min-width-0 title group (`gap: 8`, row-centred): the title —
  14pt/500 (`caption`), line height `1.5 × caption` (21), ink, wrapping inside
  the available width — and an optional non-shrinking `badge` slot. Right is
  `time`: 13pt (`sm`), line height 19.5, tabular figures, muted,
  non-shrinking. When the title group is too wide for the row, `time` wraps
  to the next baseline line (header height grows by the 8pt gap).
- **Detail**: when `detail` is a non-empty string, a 14pt/400 muted line 2pt
  below the header at body leading (`caption × leadingBody` = 22.68).
- **Meta**: when `meta` is provided, a 13pt muted slot 6pt below the detail
  (`marginTop: 6`). Strings and numbers render as styled Text; JSX renders as
  given.

**Reactive items**: `items` is read inside the rendered child slot, so
appending or removing entries updates the list in place — connectors hand off
from the previous last item to the new last item automatically. `animateOnMount`
is accepted for API parity; NSH renders items statically (no stagger, layout
or exit motion).

```tsx
import { ToneTimeline } from "nsh-tone";

function History() {
  return (
    <ToneTimeline
      items={[
        { id: "1", title: "Sync service 3.4.2 live", time: "Today 09:14", detail: "7d3c9b4 · cn-northwest-1", tone: "success" },
        { id: "2", title: "46 workspaces verified", time: "Today 09:08", tone: "info" },
        { id: "3", title: "Legacy archive policy enabled", time: "Yesterday 16:42", tone: "neutral" },
      ]}
    />
  );
}
```

## Types

```ts
export type ToneTimelineTone = "neutral" | "success" | "info" | "warning" | "destructive" | "danger" | "ai";
export type ToneTimelineResolvedTone = "neutral" | "success" | "info" | "warning" | "destructive" | "ai";

export interface ToneTimelineItem {
  id: string;
  title: string;
  time: string;
  detail?: string;
  icon?: JSX.Element;
  badge?: JSX.Element;
  meta?: string | number | JSX.Element;
  tone?: ToneTimelineTone;
}
```

## API — ToneTimeline

`ToneTimeline` (default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTimelineItem>` | required | Events in chronological order (read reactively) |
| `animateOnMount` | `boolean` | `false` | Accepted for parity; NSH renders statically |
| `accessibilityLabel` | `string \| null` | — | Accessible name of the list landmark |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the root style |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-item-${id}` with `-connector`, `-node` (`-node-icon`,
`-node-ring`, `-node-custom`), `-header` (`-title-group`, `-title`, `-badge`),
`-time`, `-detail`, `-meta` (`-meta-text` for string/number meta).

## Look exports (`looks/timeline.ts`)

- Types: `ToneTimelineTone`, `ToneTimelineResolvedTone`,
  `TimelineLookOptions { style? }`.
- Pure helpers: `resolveTimelineTone(tone?)` (`danger` → `destructive`,
  unset → `neutral`), `timelineNodeBorder(tone?)` (`tone-danger-border` for
  destructive, else `tone-border`), `timelineNodeInk(tone?)` (destructive →
  `tone-danger`, warning → `tone-warning`, neutral → muted, else secondary),
  `timelineNodeIcon(tone?)` → bundled `ToneIconName` or `null` for the neutral
  ring, `timelineNodeIconSize(tone?)` → 8 (neutral) or 12.
- `timelineLook(options)` returns: `rootStyle` (14pt-gap column, zero
  margins/padding + merged style); `itemStyle` (`position: "relative"`,
  `paddingStart: 32`, `minWidth: 0`); `connectorStyle` (absolute 1pt
  `tone-border` at `left: 11.5`, `top: 24`, `bottom: -14`); `nodeStyle(tone)`
  (24×24 round, 1pt tone border, `tone-bg-surface`, centred, `zIndex: 10`);
  `nodeRingStyle(tone)` (8×8 1.5pt ring in the node ink); `nodeCustomStyle`;
  `headerStyle`; `titleGroupStyle`; `titleStyle` (14/500, line height 21,
  ink, shrinkable, `minWidth: 0`); `badgeWrapStyle`; `timeStyle` (13pt
  tabular muted, line height 19.5, shrink 0); `detailStyle` (14pt muted,
  `marginTop: 2`, line height 22.68); `metaStyle` (`marginTop: 6`);
  `metaTextStyle` (13pt muted, line height 19.5).

## Behavior and accessibility

- **List semantics**: the root is a `role="list"` View; the composed
  accessible name includes every event's title, badge, time, detail and meta
  in order, or `accessibilityLabel` replaces it. Items are plain Views whose
  text composes their own reader names. Nodes and connectors are hidden from
  assistive tech.
- **Connector handoff**: because the connector is derived from `index ===
  items.length - 1`, adding/removing reactive items moves the trailing break
  without any manual bookkeeping.
- **Wrapping**: long titles shrink and wrap inside the title group while the
  badge stays inline and the time drops to its own baseline line if needed;
  details and meta wrap within the content width.
- **Theme**: connector, node surface/edge/glyph ink, title, time, detail and
  meta all read theme tokens reactively and follow light/dark.

## Measurements (900pt desktop, linux platform, light; narrow 390×900)

- Main list (420pt wide): x=20, y=116, 420×449 for 9 items. First item
  420×72 at y=116; node 24×24 at x=20, y=116; 12pt check icon at x=26, y=122;
  header 388×22 at x=52, y=116; title group 251×22; title 185×21 at x=52,
  y=117; badge 58×22 at x=245, y=116; time 79×19 at x=361, y=118; detail
  388×23 at x=52, y=140; meta 388×19 at x=52, y=169; connector 1×62 at x=32,
  y=140. Typography: title 14pt/500, line height 21, `#09090bff`; time
  13pt/400, line height 19.5, `#505056ff`; detail 14pt/400, line height
  22.68, `#505056ff`; meta Text 13pt/400, line height 19.5.
- Second item 420×69 at y=202 (header 388×21 at y=202, time 79×19 at x=361,
  y=204, detail 388×23 at y=225, JSX meta 388×17 at y=254, connector 1×59 at
  x=32, y=226). Neutral item 420×21 at y=285 (8×8 ring at x=28, y=293 edge
  `#505056ff`, time 108×20 at x=332, y=286, connector 1×11 at x=32, y=309).
- Warning item 420×45 at y=320 (12pt icon at x=26, y=326, edge
  `#e8e8ebff`, detail 388×22 at y=343, connector 1×35 at y=344). Destructive
  item 420×46 at y=379 (12pt icon at x=26, y=385, edge `#f4d1d2ff`, detail
  388×23 at y=402, connector 1×36 at y=403). Danger alias item 420×21 at
  y=439 (12pt icon at x=26, y=445, edge `#f4d1d2ff`). AI item 420×21 at y=474
  (12pt icon at x=26, y=480). Custom icon item 420×21 at y=509 (custom box
  7×14 at x=29, y=514, no default glyph, time 86×20 at x=354, y=510). Empty
  item 420×21 at y=544 (ring at x=28, y=552, no detail/meta slots, no
  connector).
- Wrapping list: 420×105 at x=20, y=577. Long item 420×70 at y=577; header
  388×70; title group 388×42; title 348×42 at x=52, y=577 (two lines);
  badge 32×22 at x=408, y=587; time 79×20 at x=52, y=627 (second line);
  connector 1×60 at x=32, y=601; last item has no connector. Name:
  `Workspace sync verification completed across all edge regions 46 Today
  09:08`. Label override: `Release history`.
- Composed main list name: `ToneNote sync 3.4.2 live v3.4.2 Today 09:14
  7d3c9b4 · cn-northwest-1 Deployed by release-bot 46 workspaces verified
  Today 09:08 1,482 docs · 37 ms P95 meta slot jsx Legacy archive policy
  enabled Yesterday 16:42 Rate limit approaching Yesterday 15:10 Workspace at
  82% of hourly quota Sync job failed Yesterday 11:02 HTTP 500 from edge
  origin Webhook rejected Yesterday 10:58 AI summary generated Yesterday
  09:40 Manual rollback Monday 18:20 No detail or meta Monday 09:00`.
- Reactive: 9 → 10 items grows the main list to 420×484 and moves the
  following list from y=577 to y=612 (height stays 105); the previous last
  item gains a connector and the appended `Extra event` has none; removing
  restores 420×449 and the second list at y=577.
- Dark: node fill `#171719ff`, edge `#262629ff`, destructive edge
  `#e5484d57`, connector `#262629ff`, title `#fafafaff`, time `#b4b4baff`,
  detail `#b4b4baff`; switching back restores `#ffffffff` / `#e8e8ebff` /
  `#09090bff`.
- Narrow (390pt): list 358×218 at x=16, y=45. Long item 358×183 at y=45; node
  24×24 at x=16, y=45; connector 1×173 at x=28, y=69; header 326×90 at x=48,
  y=45; title group 326×63; title 260×63 at x=48, y=45 (three lines); badge
  58×22 at x=316, y=65 (right edge 374 = column right edge); time 79×19 at
  x=48, y=116; detail 326×46 at y=137 (two lines); meta 326×39 at y=189 (two
  lines). Second item 358×21 at y=242 (header 326×21, title 170×21 at x=48,
  y=242, time 79×20 at x=295, y=243, no connector).

## Differences from Tone

- **List markup**: Tone renders `<ol>/<li>`; NSH has `role="list"` but no
  list-item role, so the root is a `role="list"` View and items are plain
  Views with composed reader names.
- **Motion**: Tone animates mount stagger (`animateOnMount`, ≤150ms), list
  layout and exit transition with Motion; NSH renders items statically and
  accepts `animateOnMount` only for API parity.
- **Neutral dot glyph**: Tone uses Lucide `Circle` at 8pt; the bundled icon
  subset has no plain circle, so NSH draws an 8×8 View ring in the node ink
  (1.5pt stroke in style; NSH reports snaps to 1pt).
- **Custom icons**: Tone's inline SVG inherits the node ink through CSS
  `currentColor`; NSH renders custom JSX as given, so it should style its
  own tint (e.g. `ToneIcon tint` or Text color).
- **RTL**: the connector uses a fixed `left: 11.5` and the item uses
  `paddingStart: 32`, so layout padding mirrors under RTL while the connector
  stays on the left; Tone flips it with `rtl:` classes.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style`, `class`/`className`,
  `testID` derivation; no `key` prop; no duplicate aliases (`Timeline`).
