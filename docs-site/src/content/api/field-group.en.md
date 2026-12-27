---
title: Field Group
description: "ToneFieldGroup — Tone UI's grouped form fields on NSH `View`, `Text` and `ToneFieldsetContext` (bucket B composite, catalog \"Field Group\" 表单项分组): a borderless `role=\"group\"` fieldset that is full width with no border or padding; an optional ruled header (2pt gap, 15pt/600 `tone-ink` legend over 14pt `muted` description, 10pt bottom padding and a 1pt `tone-border` bottom rule) drawn only when `legend` or `description` is given (string or JSX); a body that is a 16pt-gap column for `columns={1}` or a responsive two-column `minmax(0, 1fr)` grid from the 640pt `sm` window width for `columns={2}`; `disabled` dims to 45% and disables nested `ToneField` / `ToneInput` / `ToneButton` controls through `ToneFieldsetContext`."
order: 161
group: form
---

# Field Group

`ToneFieldGroup` is Tone's **field group** (catalog "Field Group" 表单项分组, export `ToneFieldGroup`, registry item `pattern`, source module `patterns.tsx`): a borderless fieldset that groups related form fields under an optional ruled heading and lays them out in one column or a responsive two-column grid. In Tone it is `<fieldset className="min-w-0 space-y-4 border-0 p-0">` with a `<legend>`/`<p>` header block (`space-y-0.5 border-b border-[var(--tone-border)] pb-2.5`) and a body that is `space-y-4` for one column or `grid grid-cols-1 gap-4 sm:grid-cols-2` for two. On NSH, `looks/field-group.ts` holds the constants, the responsive column resolver and `fieldGroupLook`; `ui/field-group.tsx` composes `View`, `Text`, `ToneFieldsetContext` and signals.

`looks/field-group.ts` exports the types, helpers and `fieldGroupLook`; `ui/field-group.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root (`testID`) | `View` (`role="group"`, `accessibilityState.disabled`): column, `alignItems: "stretch"`, 16pt gap between header and body, `width: "100%"`, `minWidth: 0`, zero margin / padding / border width, no background; `opacity: 0.45` when `disabled`; `style` merged last |
| Header (`-header`) | Shown only when `legend` or `description` is renderable (not `undefined` / `null` / `""`): column, 2pt gap (`space-y-0.5`), 10pt bottom padding (`pb-2.5`), 1pt `tone-border` bottom rule |
| Legend (`-legend`) | 15pt/600 `tone-ink` (`text-base` semibold), line height `15 × leadingBody` (≈ 24.3pt); a string renders as a `Text`, JSX renders inside a `View` as given |
| Description (`-description`) | 14pt/400 `tone-ink-muted` (`text-caption`), line height `14 × leadingBody` (≈ 22.68pt); a string renders as a `Text`, JSX renders inside a `View` as given |
| Body (`-body`) | `columns = 1`: column, `alignItems: "stretch"`, 16pt gap. `columns = 2` at ≥ 640pt: CSS grid (`display: "grid"`), `gridTemplateColumns: "repeat(2, minmax(0, 1fr))"`, 16pt column gap and 16pt row gap; below 640pt it falls back to the column |

## Logic and behaviour

- **Constants**: `FIELD_GROUP_SM_BREAKPOINT = 640` (Tailwind `sm`), `FIELD_GROUP_GAP = 16` (root gap and grid gap), `FIELD_GROUP_HEADER_GAP = 2` (legend-to-description gap), `FIELD_GROUP_HEADER_PAD_BOTTOM = 10` (padding above the rule).
- **Responsive columns**: `resolveFieldGroupColumns(columns, windowWidth)` returns `1` unless `columns === 2` and `windowWidth` is a finite number ≥ 640. The window width is `viewportWidth` when given, else `windowSize().width` (reactive, so resizing the window re-flows the grid across the 640pt boundary).
- **Header**: the header block and its bottom rule exist only when `legend` or `description` is renderable; a bare group renders just the body (16pt gap is then moot). A description-only group draws the header rule with no legend. JSX legend/description nodes are placed inside their `-legend` / `-description` wrapper `View` untouched (they bring their own styling).
- **Naming**: the group's reader name is `accessibleLabel ?? accessibilityLabel ?? "aria-label"`, falling back to the `legend` string; a JSX legend provides no default name.
- **Disabled context**: `ToneFieldGroup` provides a `ToneFieldsetContext` to its children with `disabled: () => ownDisabled || inheritedDisabled`, so nested `ToneField`, `ToneInput`, `ToneTextarea`, `ToneButton` and other context-aware controls become disabled (and refuse presses with `ERR_NSH_TEST_DISABLED`). The group's own root dims to 45% opacity and reports `disabled` in accessibility state only for its own `disabled` prop. The group writes its own context, so a `disabled` group inside an enabled `ToneFieldset` enables when toggled, and a group inside a disabled `ToneFieldset` inherits that fieldset's lock (the fieldset itself dims the whole subtree).
- **JSX props**: `columns`, `disabled` and `style` accept plain values or reactive thunks (`Live<T>`), read through NSH signals when re-evaluating.
- **NSH deviations**: the `sm:` breakpoint reads `windowSize().width` (or the `viewportWidth` prop, an NSH addition) instead of a CSS media query; `role="group"` plus `accessibilityLabel` stands in for HTML `<fieldset>` / `<legend>` (NSH has no fieldset role or legend association); `disabled`, `accessibleLabel` / `accessibilityLabel` / `aria-label`, `viewportWidth`, `class` / `className`, `testID` and `style` are NSH additions (Tone has no `disabled` prop); the two-column grid uses NSH `display: "grid"` tracks instead of Tailwind `grid-cols-2`; `ToneFieldGroup` in Tone renders `legend`/`description` with fixed classes, here a string gets those token styles while JSX is rendered as given.

## Accessibility

- The root is a `role="group"` named by `accessibleLabel` (or alias) when given, else by a string `legend`; `accessibilityState.disabled` mirrors the group's own `disabled` prop.
- Inside a disabled group the nested controls carry `disabled` in their own accessibility state (through `ToneFieldsetContext`), so readers announce them as unavailable and test presses refuse.
- A JSX `legend` is not auto-used as the group name; pass `accessibleLabel` alongside it when a reader name is needed.

## API — `ToneFieldGroup`

| Prop | Type | Notes |
|---|---|---|
| `legend` | `string \| JSX.Element` | Group heading rendered as a styled 15pt/600 legend (string) or as given (JSX) |
| `description` | `string \| JSX.Element` | Supporting copy under the legend (14pt muted when a string) |
| `columns` | `Live<1 \| 2> = 1` | `2` lays out a responsive two-column grid from 640pt up, one column below |
| `disabled` | `Live<boolean> = false` | Dims the group to 45%, sets accessibility `disabled` and disables nested controls through `ToneFieldsetContext` (NSH addition) |
| `accessibleLabel` / `accessibilityLabel` / `"aria-label"` | `string \| null` | Reader name for the group, overriding a string `legend` (NSH additions) |
| `viewportWidth` | `number` | Window width used for the 640pt breakpoint instead of `windowSize().width` (NSH addition; deterministic in tests and embedded layouts) |
| `class` / `className` | `string` | Extra classes on the root |
| `testID` | `string` | Prefix; suffixes below |
| `style` | `Live<ViewStyle>` | Extra root style merged last |
| `children` | `JSX.Element \| JSX.Element[]` | Fields / controls laid out by the body |

### testID suffixes

- `-header` (only when `legend` or `description` is given) with `-legend` (when a legend is given) and `-description` (when a description is given);
- `-body` wrapping the children in the column or grid layout.

## Look exports and pure helpers

`packages/tone/src/looks/field-group.ts`:

- Types: `ToneFieldGroupColumns`, `FieldGroupLookOptions`, `FieldGroupLook`.
- Constants: `FIELD_GROUP_SM_BREAKPOINT`, `FIELD_GROUP_GAP`, `FIELD_GROUP_HEADER_GAP`, `FIELD_GROUP_HEADER_PAD_BOTTOM`.
- Functions: `resolveFieldGroupColumns(columns, windowWidth)`, `fieldGroupLook(options)`.
- Look options: `columns`, `viewportWidth`, `disabled`, `style` (all reactive `Live`).
- Look members: reactive `columns` (requested), `columnCount` (effective for the current width), `rootStyle`, `headerStyle`, `legendStyle`, `descriptionStyle`, `bodyStyle`.
- `packages/tone/src/ui/field-group.tsx` additionally exports `ToneFieldGroup`, `ToneFieldGroupProps`, `ToneFieldGroupContent`, aliases `FieldGroup` / `FieldGroupProps` / `FieldGroupColumns` / `FieldGroupContent` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/field-group.test.tsx` (4 NSH tests): foundation (constants, `resolveFieldGroupColumns` at 900 / 640 / 500 / missing widths, default styles — root without border or background, header with 2pt gap / 10pt bottom padding / 1pt `tone-border` rule, legend 15/600 ink at body leading, description 14/400 muted, one-column body — two-column grid at 900 / 640 and fallback at 500, custom style merge, disabled opacity 0.45); ruled header and geometry (640-wide root, group role + name, legend/description tokens, header rule colours, 2pt legend→description gap, 11pt description→header-bottom (10 padding + 1 border), 16pt header→body gap, two-column grid equal tracks with a 16pt gap summing to the root width, one-column stack, bare group with no header, description-only header with rule, JSX legend and description, string-less JSX name, `viewportWidth={500}` forcing one column, disabled toggle dims to 45% and disables nested input/button with `ERR_NSH_TEST_DISABLED`, a disabled `ToneFieldset` locking the inner group through the inherited context, columns toggle restacking); window width responsiveness at the 640pt breakpoint via `setViewport(500)` and back; dark tokens (legend, description, header rule, transparent root and JSX content tokens).
- Screenshots: `docs/screenshots/field-group/light.png`, `dark.png` (800×760).
- Demo: `gallery/src/demos/field-group.tsx` (two-column "Billing profile" with a ruled header, single-column "Shipping address", lockable "Archived contact" group, column `ToneToggleGroup` 2 / 1 and lock `ToneSwitch`, live status and action log; prefix `demo-fg-`), gallery card in `gallery/App.tsx`; two focused tests (light interaction and dark tokens) in `gallery/App.test.tsx`; full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×41500).
- Docs: `docs-site/src/content/api/field-group.{zh,en}.md`.
