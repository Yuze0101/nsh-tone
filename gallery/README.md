# gallery/ — NSH Tone Gallery (acceptance app)

Run the gallery in a development host:

```sh
cd gallery
nsh run          # native host for this OS (GTK on Linux, AppKit on macOS)
nsh run --target web   # browser preview served by nsh dev
```

`nsh.json` points `"theme"` at `../packages/tone/theme/tone.theme.json`, embeds the
generated `tailwind` extension (kept in sync by `tests/gallery.test.ts`), and
depends on `nsh-tone` via `--path ../packages/tone` (see `nsh.lock`).

Current W-09 skeleton: a two-column gallery of the look layer over `nsh/base`
components (Buttons, Fields, Selection, Tabs & Progress, Disclosure, Overlays &
Menus, Surfaces & Scope, Status & Icons) plus a live theme toolbar (scheme,
canvas, accent, density, font size, radius, weight, motion, reset) and a
`ToneThemeScope` compact demo. Component demos for the P0-26 atoms will live in
`src/demos/<id>.tsx` and be listed by `App.tsx` as each component lands (P0-8).

Screenshots: `node scripts/screenshot.ts [--target web|macos|...]` runs
`.shots/Screenshots.test.tsx` on a real NSH target and writes
`docs/screenshots/gallery/{light,dark}.png`. The hidden `.shots/` directory is
skipped by normal `nsh test` discovery.
