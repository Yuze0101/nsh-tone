---
title: Motion Root
description: "ToneMotionRoot — Tone UI's three-tier motion boundary on NSH ToneThemeScope context and motion runtime: full / reduced / instant tier resolution against system reduced motion, transparent zero-layout wrapper, live motion prop override, nested overrides, nearest ToneThemeScope inheritance, 220ms full vs 120ms ease-out faded reduced vs 0ms linear instant transition styles for every look reading useLookAxis().motion."
order: 63
group: core
---

# Motion Root

`ToneMotionRoot` is Tone's motion boundary: a subtree-level configuration
that maps the three motion tiers (`normal` / `reduced` / `instant`) onto
every animated descendant. Tone implements it with Framer Motion's
`MotionConfig` (`reducedMotion="always"` plus a 0ms instant transition or a
120ms ease-out reduced transition, and `reducedMotion="user"` for normal).
NSH has no Framer Motion; motion is already resolved through NSH's reactive
`reduceMotion()` and the `ToneThemeScope` motion axis. The NSH
`ToneMotionRoot` therefore resolves the requested tier with
`resolveMotion()` against the system preference, re-provides the effective
tier to the subtree through `ToneThemeScope`, and renders **no view** — it
is a pure context boundary, so layout is unchanged. Every look reading
`useLookAxis().motion` (press transitions, hover timing, spring fades) and
every consumer of `useToneMotion()`, `resolveTransition()` or
`toneTransitionStyle()` degrades together.

```tsx
import { signal } from "nsh";
import { ToneMotionRoot, type ToneMotionMode } from "nsh-tone";

function AppShell(props: { children: JSX.Element }) {
  const mode = signal<ToneMotionMode>("full");
  return (
    <ToneMotionRoot motion={mode()}>
      {props.children}
    </ToneMotionRoot>
  );
}
```

## API

`ToneMotionRoot` (aliases `MotionRoot`, `ToneMotionRootProps` /
`MotionRootProps`; also the default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | Subtree governed by the resolved motion tier. One or multiple children pass straight through (the provider adds no layout box) |
| `motion` | `Live<"full" \| "reduced" \| "instant" \| undefined>` | inherited | NSH extension: request a motion tier for this boundary; a reactive getter (e.g. `motion={mode()}`) updates the subtree live. When omitted, the nearest `ToneThemeScope`'s motion axis (or the global `toneThemeConfig().motion`) is inherited |

Related motion exports (from the root `nsh-tone` entry):

- `ToneMotionMode` — `"full" | "reduced" | "instant"`; `TONE_MOTION_MODES`.
- `resolveMotion(mode)` → `{ mode, requested, reduced, instant, systemReduce }`:
  `full` with NSH `reduceMotion()` true narrows to `reduced`; `reduced`
  stays reduced; `instant` stays instant (even under system reduced motion).
- `resolveTransition(mode, spec)` / `toneTransitionStyle(property, mode, spec)`:
  `instant` → `durationMs: 0`, `linear`; `reduced` → `durationMs: 120`,
  `cubic-bezier(0.23, 1, 0.32, 1)` (`out`); `full` → the requested
  `durationMs` (default control 160ms) and easing or spring preset.
- `useToneMotion()` → `{ mode, state, transition, style }` bound to the
  nearest scope; `useLookAxis().motion` is the same resolver used by looks.

## Behaviour and measurements

- **Transparent boundary**: inside a row with `gap: 10`, three texts
  `Before` (47pt wide), `Inside` (47pt) and `After` (39pt) lay out at
  `x = 20`, `77` (`20 + 47 + 10`) and `134` (`77 + 47 + 10`) at the same
  `y = 51`. The provider adds no wrapper width or height. Multiple children
  under one root (`plain child`, `second child`) both render in order.
- **Tier resolution**:
  - `motion="reduced"` → `mode=reduced state=reduced reduced=true
    instant=false`; `motion.transition({ durationMs: 200, easing: "out" })`
    clamps to `durationMs: 120` and `ease=cubic-bezier(0.23, 1, 0.32, 1)`;
    `motion.style("opacity")` reports `transitionDuration: 120`.
  - `motion="full"` (no system reduce) → `mode=full state=full
    reduced=false instant=false`; the requested 200ms is kept and
    `motion.style("opacity")` returns the default control duration `160`.
  - `motion="instant"` → `mode=instant state=instant reduced=true
    instant=true`; transition `durationMs: 0`, `ease=linear`; style
    duration `0`.
- **Live updates**: pressing the tier buttons rewrites the boundary's
  `motion` getter; the probe switches full → reduced → instant → full
  (`requested=...` readout follows, durations 200 → 120 → 0 → 200 and style
  160 → 120 → 0 → 160).
- **Nesting**: an outer `motion="reduced"` boundary with an inner
  `motion="full"` root restores `mode=full` (200ms) inside; an inner
  `motion="instant"` root forces 0ms linear; a root without a `motion` prop
  inside `<ToneThemeScope motion="instant">` inherits
  `mode=instant` from the surrounding scope.
- **System reduced motion**: with NSH `reducedMotion: true`, `full` and
  inherited roots resolve to `mode=reduced state=reduced reduced=true
  sys=true dur=120 style=120`; an explicit `motion="instant"` root still
  resolves to `mode=instant ... sys=true dur=0 ease=linear style=0`, so a
  deliberate instant cut survives the OS preference.

## Differences from Tone

- **No Framer Motion `MotionConfig`**: Tone swaps a `MotionConfig`
  transition (`TONE_INSTANT_TRANSITION` 0ms / `TONE_REDUCED_TRANSITION`
  120ms ease-out) and `reducedMotion="always" | "user"`. NSH re-provides
  the resolved tier through `ToneThemeScope`; looks consume it via
  `useLookAxis().motion` and `resolveTransition()` / `toneTransitionStyle()`
  instead of Framer's transition objects.
- **Tier naming**: Tone's `normal` tier is `full` in NSH Tone
  (`ToneMotionMode = "full" | "reduced" | "instant"`), matching the theme
  controller and motion schema.
- **Normal + OS reduced motion**: Tone's `normal` path keeps the component's
  normal transition and lets Framer's `reducedMotion="user"` suppress
  transform/layout motion. NSH narrows `full` to its `reduced` tier
  (`mode=reduced`, 120ms ease-out) whenever `reduceMotion()` is true, so
  every `resolveTransition()` consumer sees the calm tier; `instant` always
  wins with 0ms.
- **Optional local `motion` prop**: Tone reads the global motion mode
  (`data-tone-motion` plus OS preference) and `ToneMotionRoot` only takes
  `children`. The NSH component also accepts a live `motion` prop so a
  boundary can set a local tier; omitting it keeps Tone's inheritance
  behaviour from the nearest `ToneThemeScope` / global config.
- **No DOM node**: Tone renders only the (non-DOM) `MotionConfig` provider;
  NSH likewise renders no view and sets no `data-tone-motion` attribute —
  the tier lives in TSX context, so nested `ToneThemeScope` values are
  visible to descendants without DOM attributes.
- **Native keyframe animations**: NSH classes such as `animate-spin`,
  `animate-ping` and `animate-pulse` honor `reduceMotion()` themselves
  (via `reduceMotion()` checks or `motion-reduce:*`); this boundary governs
  the Tone motion runtime (`axis.motion`, `useToneMotion`,
  `resolveTransition`) rather than rewriting native keyframe classes.
