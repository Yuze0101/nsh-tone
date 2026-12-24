# theme/ — Tone token schema → NSH theme

- `schema/` — Tone UI v1.3.0 token schema migrated from `realchendahuang/tonenote@95cdb924`
  `packages/tokens/src/schema/` (MIT, see `LICENSE-tone`), plus `semantic.ts`
  (non-schema literals from Tone's `scripts/build-tokens.ts`) and
  `tone-token-names.json` (all 362 `--tone-*` names for coverage checks).
- `scripts/build-theme.ts` — generates:
  - `packages/tone/theme/tone.theme.json` — shadcn `cssVars` (`theme` numbers/fonts, `light`/`dark` colours)
  - `packages/tone/theme/tailwind.json` — `nsh.json` `"tailwind"` extension (radius, fontSize, fontWeight, fontFamily, tracking, leading, ease, blur, breakpoints, container)
  - `packages/tone/theme/contrast-report.{json,md}` — schema validation, WCAG/APCA checks, token coverage and explicit exclusions

## Token naming

- NSH built-ins keep shadcn names and alias the raw Tone tokens via `var(--tone-*)`:
  `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`,
  `accent`, `destructive`, `border`, `input`, `ring`, `chart-1..5`, `sidebar-*`, `radius`.
- Every Tone token stays 1:1 under `tone-*`: `--tone-bg` → `tone-bg`,
  `--tone-radius-md` → `tone-radius-md`, `--tone-control-h-md` → `tone-control-h-md`
  (classes: `bg-tone-bg`, `rounded-(--tone-radius-md)`, `h-(--tone-control-h-md)`).
- Tone `--tone-font-*` map to NSH `font-*` (`font-sans`, `font-mono`, `font-display`, `font-kbd`)
  because NSH recognises font tokens only under `font-*`.
- NSH radius steps `radius`, `radius-sm/md/lg/xl/pill` are emitted so `rounded-md` etc. use Tone's ladder.
- Lengths are `px` (NSH `px` = pt); unitless values are JSON numbers. Durations are numbers in ms.
- Shadows, glass fills, gradients, `corner-shape` and responsive `clamp()`/`env()` values are not NSH theme
  token types; they are classified per token in `contrast-report.json` (`excluded`) with destinations
  (`finishes.ts`, `motion.ts`, looks, fork W-08).

## Commands

```sh
node scripts/build-theme.ts            # write artifacts
node scripts/build-theme.ts --check    # fail if stale or invalid
node --test tests/theme.test.ts        # logic + guard tests
(cd tests/theme-check && nsh check && nsh test)   # NSH resolves every class/token
```
