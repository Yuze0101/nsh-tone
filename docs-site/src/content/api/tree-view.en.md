---
title: Tree View
description: "ToneTreeView — Tone UI's tree view on nsh View/Scroll + ToneCheckbox + ToneBadge + looks/tree-view.ts: 10pt rounded rows, 14pt per-level indent with 1pt guides, 12pt turning chevrons, 14pt/400-500 labels, selected bg-selected vertical-nav surface, a files variant (mono labels and folder/file icons), optional multi-select checkboxes (bottom-up leaf truth, parent/child cascade, mixed state, disabled subtrees excluded), controlled selection/expansion/checks, keyboard (Up/Down/Home/End/Left/Right/Enter/Space/typeahead) and 45% disabled."
order: 51
group: core
---

# Tree View

`ToneTreeView` is Tone's tree view: a `role="tree"` container of
`role="treeitem"` rows by level (branch subtrees sit in `role="group"`).
Branch rows carry a 12pt `chevron-right` that turns 90° when open while
leaves reserve a 12pt spacer to align labels. Rows can show a custom icon,
`renderIcon`, default files-variant folder/file icons and a trailing neutral
badge, and can render multi-select checkboxes (`checkable`: bottom-up leaf
truth, parent/child cascade, mixed state). Visuals come from `treeViewLook`
in `looks/tree-view.ts`; checkboxes reuse `ToneCheckbox`, badges reuse
`ToneBadge`, and the scroll viewport uses NSH `Scroll`.

- **Row look**: full-width rows (`gap: 8`, centered, space-between) with
  **6pt** vertical padding, **10pt** trailing padding, `depth * 14 + 8`
  leading padding (14pt indent per level), `radii.md` **10pt** corners, a
  transparent background and a background transition. The selected row
  (`selectedId` match) uses the vertical-nav active surface: `tone-bg-selected`
  (light `#09090b0f`, dark `#ffffff1a`), label `tone-ink` (light `#09090bff`,
  dark `#fafafaff`) at **500**; other rows use `tone-ink-secondary` (light
  `#323236ff`, dark `#d4d4d8ff`) at **400**; labels are `tone-text-caption`
  **14pt**, single-line clipped. Hover `tone-bg-hover` (none on the selected
  row), pressed `tone-bg-active`, keyboard focus `focusRing()` double ring,
  disabled rows `opacity: 0.45` and refusing presses/focus while keyboard
  navigation and check cascades skip them.
- **Row structure**: an inner horizontal row (`gap: 6`, `flexGrow: 1`,
  `minWidth: 0`) holds, in order, the chevron or 12pt spacer, the optional
  checkbox (`ToneCheckbox`, accessible name = node `label`), an icon
  (`node.icon` first; else `renderIcon(node, { isBranch, isOpen })`; in files
  the default is `folder` / `file-text` at 14pt `tone-ink-muted`), then the
  14pt label; an optional trailing badge (`ToneBadge tone="neutral" size="sm"`,
  compact padding). Below an open branch a `role="group"` holds the children
  with a 1pt `tone-border-subtle` guide at `depth * 14 + 13` (`top: 2`,
  `bottom: 6`).
- **Chevron**: a branch shows a 12pt `chevron-right` tinted `tone-ink-faint`
  in a 12×12pt box, rotating to `rotate(90deg)` when open and `rotate(0deg)`
  when closed with a 200ms transform transition (honours the reduced/instant
  motion axes); leaves keep a 12×12pt spacer. A node is a branch when
  `kind === "folder"` or it has children.
- **Variants**: `variant="default"` has no default icons and sans labels;
  `variant="files"` uses mono labels (`ui-monospace, SFMono-Regular, Menlo,
  Consolas, monospace`) and folder/file icons. When `variant` is omitted, any
  node with a `kind` (`folder`/`file`) selects files automatically. The root
  accessible name defaults to `"File tree"` for files and `"Tree view"`
  otherwise (`accessibilityLabel` / `ariaLabel` override).
- **Selection and expansion**: `selectedId` is controlled (Tone behavior: the
  component keeps no internal selection). Pressing a row, Enter or Space
  selects it via `onSelect(id)`; a branch row also toggles expansion and
  calls `onExpandedChange(ids)` (controlled `expandedIds` wins, otherwise an
  internal `signal` starts from `defaultExpanded`); in controlled mode
  nothing changes until the parent updates the prop. Pressing a branch follows
  Tone's order: expand/collapse first, then report `onSelect`. Leaves only
  report selection.
- **Multi-select (`checkable`)**: `checkedIds` controlled or internal
  `defaultCheckedIds`. State derives strictly from **enabled leaves**: all
  checked → branch `checked`, some → `indeterminate` (accessible checked
  `"mixed"`), none → `unchecked`. Checking a branch cascades to all its
  enabled leaves; unchecking clears them; branch ids are then reconciled
  bottom-up (`reconcileCheckedIds`). Disabled nodes and their subtrees are
  excluded (a parent counts only enabled leaves); a disabled branch with no
  enabled leaves toggles its own id. Seeding only a branch id expands it to
  its enabled leaves on the first toggle (`expandCheckedLeaves`).
  `onCheckedChange(ids)` reports the reconciled id list.
- **Scrolling**: when more than **120** rows are visible by default, or
  `virtualize` is true, rows sit in an NSH `Scroll` viewport capped at
  `maxHeight` (**360pt** default); small trees render inline.
- **Differences from Tone**: instead of the base `Tree`, this is built on NSH
  `View`/`Scroll` so Tone's check cascade, Space-to-check, row press and
  custom row content match exactly; therefore there is no row-windowing
  virtualization (above the threshold only a `maxHeight` scroll viewport
  applies; all visible rows stay in the tree); NSH `View` does not expose
  ARIA `aria-posinset` / `aria-setsize` (exposed: `role="treeitem"`,
  `accessibilityLevel`, `accessibilityState` expanded/selected/checked/
  disabled and `role="group"`); every visible enabled row is a Tab focus stop
  (no single roving tabindex with `-1` rows; per-row `focusable`); subtrees
  appear/disappear immediately (no Tone collapse/presence animation); the
  files variant has generic folder/file icons only (no per-extension colored
  file icons or filled open folder); there is no `locale` prop (English
  defaults); `maxHeight` is a number; `ref`/`className` are not exposed (use
  `class`). Extra props: `accessibilityLabel`, `ariaLabel`, `testID`,
  `style`, `class`.
- **Focus retention**: state changes rebuild the reactive row tree, so the
  component restores keyboard focus to the current row in a microtask after
  expand/select/check (measured: after clicking a row, Arrow/Enter continue
  immediately).

## Usage

```tsx
import { signal } from "nsh";
import { ToneTreeView, type ToneTreeNode } from "nsh-tone";

const selected = signal("button.tsx");
const expanded = signal<string[]>(["src", "ui"]);
const files: ToneTreeNode[] = [
  {
    id: "src",
    label: "src",
    kind: "folder",
    children: [
      { id: "main.tsx", label: "main.tsx", kind: "file" },
      {
        id: "ui",
        label: "ui",
        kind: "folder",
        children: [{ id: "button.tsx", label: "button.tsx", kind: "file", badge: "Tone" }],
      },
    ],
  },
  { id: "README.md", label: "README.md", kind: "file" },
];

<ToneTreeView
  testID="files"
  nodes={files}
  accessibilityLabel="Project files"
  selectedId={selected()}
  expandedIds={expanded()}
  onSelect={(id) => selected.set(id)}
  onExpandedChange={(ids) => expanded.set(ids)}
/>;

// Checkable permissions tree: controlled checks, two levels open, disabled Admin excluded
const checked = signal<string[]>(["docs"]);
<ToneTreeView
  nodes={permissions}
  checkable
  checkedIds={checked()}
  defaultExpanded={["workspace", "read"]}
  onCheckedChange={(ids) => checked.set(ids)}
/>;

// Custom icons, renderIcon, badges and a 360pt scroll viewport for large trees
<ToneTreeView
  nodes={nodes}
  renderIcon={(node, { isBranch, isOpen }) => <Text>{isBranch ? (isOpen ? "▼" : "▶") : "•"}</Text>}
  virtualize
  maxHeight={360}
  onSelect={(id) => console.log(id)}
/>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `ReadonlyArray<ToneTreeNode>` | — | Top-level nodes: `id`, `label`, optional `kind` (`"folder" \| "file"`), `icon`, `badge`, `disabled`, `children`. |
| `selectedId` | `string` | — | Selected node id (controlled); update it from `onSelect`. |
| `onSelect` | `(id: string) => void` | — | A row was activated by press, Enter or Space (branch rows also toggle open). |
| `variant` | `"default" \| "files"` | auto | Default sans tree; files uses mono labels + folder/file icons; auto files when any node has a `kind`. |
| `expandedIds` | `ReadonlyArray<string>` | — | Controlled expanded ids. |
| `defaultExpanded` | `ReadonlyArray<string>` | `[]` | Initial expanded ids when uncontrolled. |
| `onExpandedChange` | `(ids: string[]) => void` | — | Expanded ids changed (press, Enter/Space, Right/Left). |
| `checkable` | `boolean` | `false` | Render multi-select checkboxes with leaf truth, cascade and mixed state. |
| `checkedIds` | `ReadonlyArray<string>` | — | Controlled checked ids (branches reconciled from enabled leaves). |
| `defaultCheckedIds` | `ReadonlyArray<string>` | `[]` | Initial checked ids when uncontrolled. |
| `onCheckedChange` | `(ids: string[]) => void` | — | Checked ids changed (checkbox, row Space, cascade). |
| `renderIcon` | `(node, { isBranch, isOpen }) => JSX.Element` | — | Custom icon rendering when `node.icon` is absent. |
| `virtualize` | `boolean` | when >120 visible | Whether to use the `maxHeight` scroll viewport. |
| `maxHeight` | `number` | `360` | Scroll viewport max height. |
| `accessibilityLabel` | `string \| null` | see above | Accessible name of the tree. |
| `ariaLabel` | `string \| null` | — | Tone-compatible alias for `accessibilityLabel` (lower priority). |
| `testID` | `string` | — | Root id; row `${testID}-row-${id}`, checkbox `${testID}-check-${id}`, label `${testID}-label-${id}`, badge `${testID}-badge-${id}`, chevron `${testID}-chevron-${id}`, icon `${testID}-icon-${id}`, group `${testID}-group-${id}`, scroll `${testID}-scroll`. |
| `style` | `Live<ViewStyle>` | — | Extra root style. |
| `class` | `string` | — | Root class. |

Exports: `ToneTreeView` (also default), `ToneTreeViewProps`, `ToneTreeNode`,
`TreeViewVariant`. Look: `treeViewLook({ variant })` in
`looks/tree-view.ts` returns `rootStyle`, `scrollStyle(maxHeight)`,
`rowStyle(depth, selected)`, `rowHoverStyle(selected)`, `rowActiveStyle`,
`rowFocusVisibleStyle`, `rowDisabledStyle`, `rowClass`, `innerStyle`,
`chevronStyle(open)`, `leafSpacerStyle`, `iconWrapStyle`,
`labelStyle(selected)`, `badgeStyle`, `groupStyle`, `groupLineStyle(depth)`;
all exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Selected row background | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| Selected label | `tone-ink` `#09090bff`, 14pt/500 | `#fafafaff` |
| Other labels | `tone-ink-secondary` `#323236ff`, 14pt/400 | `#d4d4d8ff` |
| Row hover / pressed / focus | `tone-bg-hover` / `tone-bg-active` / `focusRing()` double ring | same tokens' dark values |
| Disabled row / checkbox | `opacity: 0.45` | same |
| Chevron | `tone-ink-faint`, 12pt | same token's dark value |
| Icon (files variant) | `tone-ink-muted`, 14pt | same token's dark value |
| Group guide | `tone-border-subtle` 1pt | same token's dark value |
| Badge | `ToneBadge neutral sm` | same token's dark value |

Measured (900×2000 desktop Linux, 320pt-wide tree): the root sits at
`(20, 49)`, 320pt wide and 208pt tall (the 3-level org tree shows 6 of 7 rows
when expanded); the Engineering row at `(20, 49)` is 320×**30pt** (with an
18pt badge), Platform at `(20, 79)` 320×29pt and Runtime at `(20, 108)`
320×28pt. Corners are `[10,10,10,10]`; selected Runtime has background
`#09090b0f` and label `#09090bff`/500, Engineering label `#323236ff`/400.
Label left edges: Engineering `(46, 55)` → Platform `(60, 85)` → Runtime
`(74, 114)`, 14pt per level; the chevron at `(28, 58)` is 12×12pt (8pt start
inset) and the label starts at root x + 8 + 12 + 6; the badge at `(303, 55)`
is 27×18pt (10pt trailing inset); the nested group at `(20, 79)` is
320×115pt. In files: the folder icon at `(46, 276)` is 14×14pt, the `src`
label `(66, 275)`, the child `main.tsx` label `(80, 304)` (+14pt indent).
A checkable row at `(20, 462)` is 320×32pt with its checkbox at `(74, 468)`
26×20pt. A tree above 120 rows gets a scroll viewport at `(20, 883)`
320×**360pt** with 30pt first rows; the wheel scrolls it. After a dark toggle
the selected background is `#ffffff1a`, selected label `#fafafaff` and other
labels `#d4d4d8ff`; light restores on switching back.

## Accessibility & keyboard

- The root is a `role="tree"` named `"File tree"` (files) or `"Tree view"` by
  default (`accessibilityLabel`/`ariaLabel` override; measured
  `role:tree[Organisation]` and `role:tree[File tree]`). Rows are
  `role="treeitem"` with `accessibilityLevel` = `depth + 1` and
  `accessibilityState` exposing `expanded` (branches only), `selected`,
  `disabled` and `checked` (when `checkable`: `true`/`false`/`"mixed"`); a
  branch subtree stays a `role="group"`. The row's accessible name defaults
  to the node `label`; the checkbox name is also the node `label`
  (`role="checkbox"`).
- Disabled rows report `disabled=true`, `focusable=false` and 45% opacity,
  refuse presses (`ERR_NSH_TEST_DISABLED`) and leave selection/logs unchanged.
- Keyboard: Tab stops at each visible enabled row (all enabled rows are
  `focusable`); on a row `ArrowDown`/`ArrowUp` move focus between visible rows
  skipping disabled ones (without wrapping), `Home`/`End` go to the first/last
  enabled row, `ArrowRight` expands a collapsed branch (or focuses its first
  enabled child when open), `ArrowLeft` collapses an open branch (or focuses
  its parent), `Enter`/`Space` expand or collapse a branch and select, and on
  a leaf select it; in a `checkable` tree `Space` toggles that row's checkbox
  without selecting the row (the keydown records the key and the following
  press branches on it); letters/digits run a 500ms-buffered typeahead (a
  single character starts at the next row and wraps; longer text continues
  matching the prefix; disabled rows are skipped). Measured: pressing Design
  then ArrowUp+Enter selects Product; ArrowLeft+Enter selects and collapses
  Engineering; ArrowRight expands and a second ArrowRight+Enter selects
  Platform; Home + `d` + Enter selects Design; `End` stops on the last
  enabled row Design (skipping disabled Operations).
- Pointer/touch: pressing a row selects it and toggles branches; pressing a
  checkbox only toggles its check (it does not bubble to the row), and mixed
  and cascade states repaint immediately; checkboxes are keyboard-operable
  too. The gallery and screenshots cover hover/selected surfaces and the dark
  toggle.
- Focus retention: after selection/expansion/checking rebuilds the row tree,
  the component restores the current row's focus in a microtask so keyboard
  use continues.

## Audit & verification

- Component tests: `tests/components/tree-view.test.tsx` **5/5** (fixture
  `tests/components/entries/tree-view.tsx`, light/dark 900×2000 desktop
  Linux):
  1. Org tree roles/levels/expanded/selected/disabled, selected background
     and corners, 14pt/500 and 400 labels, 320 row width, 12×12 chevron, 14pt
     indent per level, badge texts, disabled 45%; pressing a leaf selects,
     pressing a branch collapses and selects (`Expanded: eng`,
     `Log: select platform`) and expands again; disabled rows refuse presses
     with logs/selection unchanged.
  2. Keyboard: press Design then ArrowUp+Enter selects Product;
     ArrowLeft+Enter selects and collapses Engineering; ArrowRight expands
     and another ArrowRight+Enter selects Platform; Home + `d` + Enter
     selects Design; End stops at Design (skipping disabled Ops); Space
     activates a row.
  3. Files variant auto-detection and accessible name, mono label,
     folder/file icons; pressing a folder selects and collapses/expands;
     custom `node.icon` (◆), `renderIcon` (●) and badge; the 130-row tree gets
     a 360pt scroll viewport and scrolls with the wheel.
  4. `checkable`: disabled Admin checkbox/row; checking Docs makes
     Read/Permissions mixed; checking Read cascades docs+source and
     reconciles Read=true; checking Write completes Permissions=true
     (excluding disabled Admin); unchecking Permissions clears the enabled
     leaves; Space on the focused Write row toggles only its check
     (`checked write`); uncontrolled `defaultCheckedIds=["docs"]` starts
     Read/Permissions mixed and pressing Read / Permissions cascades and
     reconciles.
  5. Dark toggle: selected background/label and other labels change tokens and
     restore.
- Gallery: `gallery/src/demos/tree-view.tsx` lives in the **Navigation
  card** (after PaginationDemo and a divider): a preview card with status
  line `demo-tree-status` (`Selected: button.tsx · 2 open`), a file tree
  `demo-tree` (src/ui open, button.tsx selected with a Tone badge) and a
  checkable permissions tree `demo-tree-check` (status line
  `demo-tree-check-status`, initial checked `docs`); `gallery/App.test.tsx`
  **3/3** passes (touch: select main.tsx → status updates; press src to
  collapse it and select src → `Selected: src · 1 open`; press the Read
  checkbox → `Checked: docs,source,read`). Gallery headless height
  7100→**7500**, web screenshot 1100×6780→**1100×7050** (footer checked
  visible).
- Screenshots: `docs/screenshots/tree-view/{light,dark}.png` (760×700): the
  file tree with 12pt chevrons, indent guides, folder/file icons, mono labels,
  the selected button.tsx row and Tone badge; the permissions tree with mixed
  Workspace/Read checkboxes, disabled Admin and Notifications; both schemes
  reviewed by eye, and `docs/screenshots/gallery/{light,dark}.png` recaptured
  with the footer checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **203 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
