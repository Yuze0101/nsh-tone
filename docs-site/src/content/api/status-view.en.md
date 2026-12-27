---
title: Status View
description: "ToneStatusView — Tone UI's borderless status / empty well (bucket B: View/Text + Button): six presets (empty/404/403/500/offline/rate-limited) with 96×64 Canvas illustrations on theme tokens, compact 36×36 glyph mode, localized preset copy (zh/en), mono code, 15pt/600 title, 14pt/400 muted description, copyable trace-ID chip (clipboard + 1.5s check), secondary/primary actions, alert/region/status roles, dark tokens and narrow wrapping."
order: 84
group: core
---

# Status View

`ToneStatusView` is Tone's borderless status / empty well (the
`.tone-status-view` / `.tone-empty-well` card), composed on NSH from
**View/Text + Canvas + ToneButton**. The root is a full-width centred column
on `tone-bg-subtle` paper with 16pt continuous corners (`radii.lg`), no
border, and 24pt horizontal / 40pt vertical padding (16/24 when `compact`).
Children stack without a gap and carry Tone's spacing margins.

**Illustration**: by default a 96×64 architectural line drawing is rendered
on an NSH `Canvas` (12pt below), chosen by preset: `empty` → stacked cards,
`404` → overlapping sheets with a question mark, `403` → card with a lock and
danger dot, `500` → broken connection with a danger cross, `offline` →
crossed-out signal with a warning dot, `rate-limited` → dashed frame with a
warning clock. Every stroke and fill is read from theme tokens at draw time,
so light/dark and theme switches redraw automatically. `illustration` picks
another variant (for example `illustration="offline"` on a 404), while
`illustration={false}` or `compact` swaps the drawing for a 36×36 centred box
holding a 22pt secondary-ink glyph (10pt below): `empty` → `file-text`, `404`
→ `search`, `403` → `lock`, `500` → `triangle-alert`, `offline` → `plug`,
`rate-limited` → `clock` (from the bundled Lucide subset; Tone uses
`Inbox`/`FileQuestion`/`ShieldAlert`/`AlertTriangle`/`WifiOff`/`Clock`).

**Code, title and description**:

- **Code**: mono 13pt/500 muted (`tone-ink-muted`), tabular figures,
  4pt below. Defaults: `404`, `403`, `500`, `OFFLINE`, `429`; `empty` omits
  the code unless `code` is supplied; `code=""` hides it.
- **Title**: 15pt/600 (`text-base`), line height `1.5 × base` (default 22.5),
  heading tracking `−0.015em` (default −0.225), ink.
- **Description**: 14pt/400 muted (`tone-ink-muted`), line height
  `caption × leadingBody` (default 22.68, Tone's `leading-relaxed`), 6pt
  above, centred, `maxWidth: 384` with `width: "100%"` so it shrinks to the
  well's content width on narrow screens. `description=""` hides it.

**Preset copy** (`locale` defaults to NSH `locale()`; `zh*` → Chinese):

| `status` | Code | Illustration | English title / description | 中文标题 / 描述 | Compact glyph |
|---|---|---|---|---|---|
| `empty` | — | `empty` | No records yet · Create your first item or adjust filters to see results. | 暂无记录 · 创建第一条条目或调整筛选条件以查看内容。 | `file-text` |
| `404` | `404` | `not-found` | Resource not found · Verify the path or return to your workspace overview. | 页面不存在或已被移除 · 请核对访问路径，或返回工作区首页继续。 | `search` |
| `403` | `403` | `forbidden` | Access restricted · Your role does not include access to this resource. | 无权访问该资源 · 当前账号缺少所需工作区权限，请联系管理员授权。 | `lock` |
| `500` | `500` | `error` | Internal service error · Something went wrong on our side. Retry or share the Trace ID. | 服务响应异常 · 请求未能正常完成，可携带 Trace ID 重试或排查日志。 | `triangle-alert` |
| `offline` | `OFFLINE` | `offline` | You are offline · Check your connection. Local edits will sync once back online. | 网络连接已断开 · 检查本地网络或代理配置，连接恢复后将自动同步。 | `plug` |
| `rate-limited` | `429` | `rate-limited` | Rate limit exceeded · Wait a moment before retrying or review your workspace quota. | 请求频率已达上限 · 请稍候数秒后重试，或升级工作区并发配额。 | `clock` |

**Trace ID**: when `traceId` is present, a secondary `ToneButton` `size="xs"`
sits 12pt below in a slot capped at `min(100%, 320px)` (full-width up to
320pt, centred). Its content is a 6pt-gap row: `trace:` in muted mono 12pt, the
value in ink mono 12pt/500 with tabular figures and single-line ellipsis
truncation, and a 12pt `copy` glyph (muted) that flips to `check` (ink) for
1500ms after a successful `Clipboard.writeText`; the reader name changes from
`Copy trace ID: <id>` to `Trace ID copied: <id>` (Chinese: `复制 Trace ID：<id>` /
`已复制 Trace ID：<id>`) and resets with the timer. Pressing again restarts
the 1.5s window; failed writes leave the chip idle; the timer is cleared on
unmount.

**Actions**: when `primaryAction` or `secondaryAction` is present, a 16pt-top,
wrapping, centred row with an 8pt gap renders the secondary action first
(`ToneButton` secondary `sm`) and the primary action last (`ToneButton`
primary `sm`). `primaryAction.icon` may be a bundled Lucide name (rendered
14pt in the primary on-colour before the label) or JSX; without an icon the
plain `label` is used. Action descriptors use `{ label, onClick, icon? }`
(Tone's shape).

**Roles and accessibility**: default role is `alert` for `500`, `403`,
`offline` and `rate-limited`; `region` for `404` (named by the title via
`accessibilityLabel`, overridable); and `status` for `empty`.
`role="alert" | "region" | "status" | "none"` overrides it. The illustration
and compact glyph boxes are hidden from screen readers; the accessible name
composes the visible code/title/description/trace/actions, unless
`accessibilityLabel` replaces it.

```tsx
import { ToneStatusView } from "nsh-tone";

function ErrorPage() {
  return (
    <ToneStatusView
      status="500"
      traceId="req_94f2a8c"
      primaryAction={{ label: "Retry", icon: "refresh-cw", onClick: () => location.reload() }}
      secondaryAction={{ label: "Back home", onClick: () => navigate("/") }}
    />
  );
}
```

## Types

```ts
export type ToneStatusKind = "empty" | "404" | "403" | "500" | "offline" | "rate-limited";
export type ToneStatusRole = "alert" | "region" | "status" | "none";
export type ToneStatusIllustration =
  | "empty"
  | "not-found"
  | "forbidden"
  | "error"
  | "offline"
  | "rate-limited";

export interface ToneStatusAction {
  label: string;
  onClick: () => void;
  icon?: ToneIconName | JSX.Element;
}
```

## API — ToneStatusView

`ToneStatusView` (aliases `StatusView`, `StatusViewProps`, `StatusKind`,
`ToneStatusKind`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` | `ToneStatusKind` | required | Built-in status preset |
| `title` | `string` | preset | Override the localized preset title |
| `description` | `string` | preset | Override the description; `""` hides it |
| `code` | `string` | preset | Override the code badge (empty omits it); `""` hides it |
| `traceId` | `string` | — | Render the copyable mono trace chip |
| `illustration` | `ToneStatusIllustration \| false` | preset (null when compact) | Override the drawing, or `false` for the compact glyph |
| `primaryAction` | `ToneStatusAction` | — | Filled primary action (after the secondary) |
| `secondaryAction` | `ToneStatusAction` | — | Raised secondary action (`icon` ignored) |
| `compact` | `boolean` | `false` | 16/24 padding and glyph box instead of an illustration |
| `role` | `ToneStatusRole` | by status | Override the accessibility role |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy locale for preset copy and trace names (`zh*`) |
| `accessibilityLabel` | `string \| null` | title for `region` | Accessible name override |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root well style |
| `class` / `className` | `string` | — | Extra classes on the root |
| `testID` | `string` | — | Root `testID`; illustration `-illustration` (`-illustration-wrap`), compact glyph `-icon`, code `-code`, title `-title`, description `-description`, trace slot `-trace-wrap`, button `-trace` (`-trace-label`, `-trace-value`, `-trace-icon`), actions `-actions`, `-primary`, `-secondary` |

## Look exports (`looks/status-view.ts`, `looks/status-illustration.ts`)

- `StatusViewLookOptions { compact?, style? }`; `statusViewLook(options)`
  returns: `compact`; `rootStyle` (full width, centred column, 16/24 or 24/40
  padding, no border, `radii.lg` continuous corners, `tone-bg-subtle`, merged
  `style`); `illustrationWrapStyle` (12pt bottom margin, centred);
  `illustrationStyle` (96×64); `iconWrapStyle` (36×36 centred, 10pt bottom
  margin); `iconSize` (22); `iconTint` (`tone-ink-secondary`); `codeStyle`
  (mono 13/500, line height 19.5, tabular, muted, 4pt bottom margin);
  `titleStyle` (15/600, line height 22.5, tracking −0.225, ink, centred);
  `descriptionStyle` (14/400, line height `caption×leadingBody`, muted, 6pt
  top margin, `maxWidth: 384`, width 100%, centred); `traceWrapStyle` (12pt
  top margin, width 100%, max 320, centred); `traceButtonStyle` (`maxWidth:
  100%`); `traceRowStyle` (row, gap 6, shrinkable, `minWidth: 0`);
  `traceLabelStyle` (mono 12, muted); `traceValueStyle` (mono 12/500,
  tabular, ink, single-line ellipsis, shrinkable); `traceIconSize` (12);
  `traceIconTint(copied)` (muted / ink); `actionsStyle` (wrapping centred row,
  16pt top margin, gap 8); `primaryRowStyle`, `primaryGlyphSize` (14),
  `primaryGlyphTint`, `primaryLabelStyle` (button label for `sm` primary).
- `looks/status-illustration.ts` (internal, not re-exported): `drawStatusIllustration(cx,
  variant)` draws the six architectural line drawings in a 96×64 coordinate
  space using `Path2D` and theme tokens; exports `StatusIllustrationVariant`
  and the 96×64 size constants.

## Behavior and accessibility

- **Theme-reactive drawings**: `Canvas` `draw` reads `toneColor(...)`, so a
  theme switch reruns both the status illustration and every canvas glyph.
- **Trace copy**: uses `Clipboard.writeText`; a resolved `"failed"` or a
  rejection leaves the chip unchanged. The timer resets on a second press and
  is cleared on unmount (`cleanup`).
- **Empty/hidden blocks**: `description=""` drops the paragraph; `code=""` or
  `status="empty"` without `code` drops the badge; both reflow the well height.
- **Roles**: `500`/`403`/`offline`/`rate-limited` → `alert`; `404` → `region`
  named by the title; `empty` → `status`; `role="none"` yields no role. An
  explicit `accessibilityLabel` wins.
- **Narrow screens**: the 358pt well keeps 24pt side padding (310pt content),
  the description spans the content width (384pt cap only on wide cards), and
  the trace chip fills the 310pt slot with the value truncated by ellipsis.
- **Actions wrapping**: the action row centres and wraps (`flexWrap: "wrap"`,
  8pt gap) when both buttons exceed the width.
- **Keyboard and focus**: both action buttons and the trace chip are
  `ToneButton`s (Tab, Enter/Space, focus ring, 44pt touch hit slop via
  ToneButton).

## Measurements (900pt desktop, linux platform, light; narrow 390×700)

- Preset wells at 560pt wide: `empty` height 274 (no code), `404` 297,
  `403` 298, `500` 337 (trace + Retry), `offline` 297, `rate-limited` 298;
  root fill `#fafafaff`, corner radii `[16,16,16,16]`, no border widths.
- 404 geometry: illustration 96×64 at x=252, y=434; code 22×19 at x=289,
  y=510; title 149×23 at x=226, y=533; description 384×45 at x=108, y=562;
  actions 161×28 at x=220, y=623 (secondary 91 wide, primary 62 wide).
- Typography: code mono 13pt/500, line height 19.5, `#505056ff`; title
  15pt/600, line height 22.5, tracking −0.225, `#09090bff`; description
  14pt/400, line height 22.68, `#505056ff`.
- Roles/names: empty `status` named `No records yet Create your first item or
  adjust filters to see results. Retry`; 404 `region` label `Resource not
  found`; 403/500/offline/rate-limited `alert`; names compose code + title +
  description (+ `trace: <id>` + button labels).
- Trace: slot 320×28 at x=140; button 163×28, label 40×14, value 73×14, icon
  12×12; pressing writes `req_94f2a8c` to the clipboard, the reader label
  flips to `Trace ID copied: req_94f2a8c` and returns to `Copy trace ID:
  req_94f2a8c` after 1.5s. Chinese: `复制 Trace ID：trace_zh_123` →
  `已复制 Trace ID：trace_zh_123`.
- Custom content: `sv-custom` height 314, code `HTTP 404`, title `Page moved`,
  region label `Page moved`, primary with `refresh-cw` 82×28; primary with
  `plus` on empty 125×28; pressing each logs `action <name>`.
- Compact/overrides: `sv-compact` height 191 with 36×36 glyph box (no
  illustration) and code `403`; `illustration={false}` keeps md padding (height
  200) with the 36×36 box; custom `illustration="offline"` renders 96×64
  (height 253); `description=""` height 202; `code=""` height 207; explicit
  `code="CUSTOM"` on empty 43×20; `role="status"` overrides 500; `role="none"`
  yields no role; `accessibilityLabel="Library empty"` names it.
- Dark: root fill `#121213ff`, title `#fafafaff`, description and code
  `#b4b4baff`; switching back restores `#fafafaff` / `#09090bff` / `#505056ff`.
- Narrow (390pt): well x=16, width 358, height 337; illustration at x=147,
  y=56; code at x=184, y=132; title 182×22 at x=104, y=156; description
  310×45 at x=40, y=184; trace slot 310×28 at x=40, y=241 with button 310×28,
  label 40×15 at x=53, value 220×15 at x=99 (truncated), icon 12×12 at x=325;
  actions 238×28 at x=76, y=285 (secondary 91, primary 139). Chinese 404 well
  358×315 with trace 156×28 at x=117; compact offline well 358×191.

## Differences from Tone

- **Illustrations on Canvas**: Tone renders inline `<svg>` with `var(--tone-*)`
  fills/strokes; NSH Tone draws the same 96×64 geometry with Canvas 2D +
  `Path2D` reading theme tokens at draw time (no SVG DOM).
- **Compact glyph subset**: the bundled Lucide subset lacks `Inbox`,
  `FileQuestion`, `ShieldAlert` and `WifiOff`; compact mode uses `file-text`,
  `search`, `lock`, `triangle-alert`, `plug` and `clock` instead.
- **Typography**: Tone inherits global line heights; NSH Tone writes measured
  values (code `sm×1.5`, title `base×1.5` with `−0.015em` tracking,
  description `caption×leadingBody`).
- **Copy locale**: `zh*` prefix detection matches the rest of NSH Tone.
- **Trace state naming**: the trace chip's reader name flips to `Trace ID
  copied: …` / `已复制 Trace ID：…` while copied (Tone keeps a static `title`).
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); explicit `accessibilityLabel`, `style` (Live), `class`/`className`,
  `testID` derivation; no `fontFamily` inline (mono via the mono stack, sans
  from NSH); no `key` prop; `primaryAction.icon` takes `ToneIconName | JSX`
  (string names render 14pt on-colour).
