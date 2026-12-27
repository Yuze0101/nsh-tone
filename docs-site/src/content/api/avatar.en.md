---
title: Avatar
description: "ToneAvatar / ToneAvatarGroup — Tone UI's identity and presence avatars adapted to NSH: a deterministic FNV-1a orb fallback (eight orb palettes — Graphite Stone / Cobalt Studio / Glacier Pine / Indigo Ink / Vermilion Accent / Warm Ochre / Claret Dust / Slate Mist) tints the subtle surface and border toward the orb hue by 16%, and initials (CJK last character or last two; Latin first+last word initials, camel-case capitals or first two letters, uppercased) mix 42% of the orb hue over ink; with no initials or `showInitials={false}` the fallback paints two radial-gradient discs plus a 1pt 38/64 hairline ring and a 4.4/64 highlight dot; five sizes xs 24 / sm 28 / md 32 (default) / lg 40 / xl 48pt with 12 / 12 / 13 / 14 / 15pt semibold-style 500 initials and circle or squircle corners (scoped radius axis sm → md → md → lg → xl, 1pt border); photos use NSH `Image` over the fallback, which stays visible while loading and when loading fails; presence dots online success / busy danger / away warning / offline faint are 6 / 8 / 8 / 10 / 12pt with a 1.5pt surface ring and hang 2pt outside squircles, with localized labels across ten locales (en / zh / ja / zh-tw / ko / fr / de / es / pt / ar) and an override; the root is `role=\"image\"` with a combined name-plus-status label; `ToneAvatarGroup` defaults to sm, overlaps 6pt, shows up to 4 avatars with 2pt surface rings, hover lift 2pt (disabled under reduced motion) and a tabular `+N` overflow pill; every colour comes from theme tokens and look helpers (zero colour literals)."
order: 117
group: core
---

# Avatar

`ToneAvatar` is Tone's **identity and presence avatar**: it shows a photo, or a deterministic orb/initials fallback, with an optional presence dot in the bottom-end corner. `ToneAvatarGroup` overlaps avatars by 6pt and collapses members past `max` (default 4) into a `+N` overflow pill.

Tone builds on `@base-ui/react/avatar` (`Avatar.Root` / `Image` / `Fallback`) and paints the no-initials orb with inline SVG `radialGradient` plus Tailwind utilities. NSH has no DOM `Avatar` or SVG, so this implementation composes `View` + `Text` + `Image` (bucket B), draws the orb with CSS `radial-gradient(...)` in `backgroundImage`, tracks photo state through `Image` `onLoad` / `onError`, and computes every size, colour and corner radius in `looks/avatar.ts`.

## Sizes and layout geometry

| Element | Value |
|---|---|
| root (`role="image"`) | `relative`, `box × box`, `flexShrink 0`, `alignSelf: flex-start`, centered, `userSelect: none`; extra `style` merges last |
| size `box` | `xs` 24, `sm` 28, `md` 32 (default), `lg` 40, `xl` 48pt; unknown values fall back to `md` |
| initials type | `xs` 12, `sm` 12, `md` 13, `lg` 14, `xl` 15pt (from scoped `text` metrics, floor 12) |
| initials weight / leading | `fontWeight: 500`, line height equal to font size, centered; colour = `tone-ink` mixed 42% toward the orb hue |
| frame (`-box`) | `box × box`; `borderRadius`: circle uses `box / 2`; squircle uses the scoped radius `sm` 6 / `md` 10 / `lg` 16 / `xl` 22 (mapping `xs→sm, sm→md, md→md, lg→lg, xl→xl`); `borderWidth 1`, border = `tone-border` mixed 16% toward the orb hue; background = `tone-bg-subtle` mixed 8% (with initials) or 10% (without) toward the orb hue; `overflow: hidden` |
| initials (`-initials`) | rendered centered in the frame when initials exist; omitted when `showInitials={false}` or extraction returns empty |
| orb layer (`-ambient`) | fills `box × box` when there are no initials, `position: absolute` inset 0, `pointerEvents: none`; `backgroundImage` holds two radial gradients: `radial-gradient(circle at cx1% cy1%, accent@42% 0%, hue@14% 62%, transparent 100%)` and `radial-gradient(circle at cx2% cy2%, hue@34% 0%, transparent 68%)` |
| orb hairline ring (`-ambient-ring`) | `box × 38/64` side (xs 14.25 … xl 28.5pt), absolutely centered, circular, 1pt border at hue@22% |
| orb highlight dot (`-ambient-dot`) | diameter `box × 4.4/64`, centered at `(cx1% × 0.64, cy1% × 0.64)` of the frame, circular, hue@55% |
| photo (`-image`) | mounted while `src` exists and has not failed: fills the frame, `objectFit: cover`, 1pt `tone-border`, clipped by shape; starts at `opacity 0`, transitions to 1 after `onLoad` (micro ≈ 110ms, honouring scoped motion); `onError` unmounts the photo and keeps the fallback |
| status dot (`-status`) | mounted only for a valid `status`; diameter `xs` 6 / `sm` 8 / `md` 8 / `lg` 10 / `xl` 12pt, circular, `position: absolute`; circles sit at `end/bottom` (`xs/sm/md` 0, `lg` 1pt, `xl` 2pt), squircles hang out by `-2pt`; `boxShadow: 0 0 0 1.5px surface` forms the ring; colours in the status table |

## Seed, palettes and orb geometry

- Seed: `resolveAvatarSeed(seed, name) = (seed ?? name).trim().toLowerCase()`; an empty string falls back to `"tone"` inside `resolveToneAvatarOrb`.
- Hash: 32-bit FNV-1a (offset `2166136261`, prime `16777619`).
- Orb index: `hash % 8`; centre jitter: `mix = imul(h ^ (h >>> 16), 2246822507) >>> 0`:
  - `cx1 = 22 + (mix % 18)`, `cy1 = 20 + ((mix >>> 5) % 18)`
  - `cx2 = 68 + ((mix >>> 10) % 16)`, `cy2 = 66 + ((mix >>> 15) % 18)`
- Eight orb palettes (by index):

| Index | Name | hue token | accent token |
|---|---|---|---|
| 0 | Graphite Stone | `tone-ink-secondary` | `tone-ink-faint` |
| 1 | Cobalt Studio | `tone-info` | `tone-info-border` |
| 2 | Glacier Pine | `tone-success` | `tone-success-border` |
| 3 | Indigo Ink | `tone-ai` | `tone-ai-border` |
| 4 | Vermilion Accent | `tone-accent` | `tone-accent-border` |
| 5 | Warm Ochre | `tone-warning-ink` | `tone-warning` |
| 6 | Claret Dust | `tone-danger` | `tone-danger-border` |
| 7 | Slate Mist | `tone-chart-2` | `tone-chart-3` |

Palette tokens, gradient centres and initial extraction are deterministic, so the same name (or explicit seed) looks identical on every platform; an explicit `seed` overrides `name` and is trimmed and lowercased.

## Initials rules

`extractToneAvatarInitials(name, compact)`:

1. Trim the name; an empty name returns `""`.
2. If it contains CJK unified ideographs (`[\u4e00-\u9fff]`): remove inner whitespace; `compact` takes the last character, otherwise take the last two when length ≥ 3 and all characters when length is 1–2.
3. Latin names split on `[\s._-]+`: `compact` takes the first word's first letter uppercased; multiple words take the first letter of the first and last words uppercased; a single word with at least two uppercase letters (camel case) takes the first two uppercase letters, otherwise the first two characters uppercased.
4. `compactInitials` defaults to `true` exactly when `size` is `xs` or `sm`; explicitly overridable.

Examples: `Alex Chen` → `AC` (compact `A`); `沈清音` → `清音` (compact `音`); `huacnlee` → `HU`; `ToneUI` → `TU`; `mary-jane_watson` → `MW`.

## Status and localization

| `status` | token | Default label (en) |
|---|---|---|
| `online` | `tone-success` | Online |
| `busy` | `tone-danger` | Busy |
| `away` | `tone-warning` | Away |
| `offline` | `tone-ink-faint` | Offline |

- Unknown statuses are ignored (no status dot and no appended label).
- Label resolution: a non-empty `statusLabel` wins; otherwise normalize `locale` (default NSH `locale()`, fallback `en`) to lowercase with `_` → `-`, look up the exact locale, then its `-` prefix (`zh-CN` → `zh`, `zh_TW` → `zh-tw`), and finally fall back to English.
- Ten locale tables:

| locale | online | busy | away | offline |
|---|---|---|---|---|
| en | Online | Busy | Away | Offline |
| zh | 在线 | 忙碌 | 离开 | 离线 |
| ja | オンライン | 取り込み中 | 離席中 | オフライン |
| zh-tw | 線上 | 忙碌 | 離開 | 離線 |
| ko | 온라인 | 바쁨 | 자리 비움 | 오프라인 |
| fr | En ligne | Occupé | Absent | Hors ligne |
| de | Online | Beschäftigt | Abwesend | Offline |
| es | En línea | Ocupado | Ausente | Desconectado |
| pt | Online | Ocupado | Ausente | Desconectado |
| ar | متصل | مشغول | غير متواجد | غير متصل |

## Photos and fallback

- No `src`: no `Image`; the initials fallback or orb renders directly; photo state starts as `"error"`.
- With `src`: photo state starts as `"loading"`; `Image` overlays the fallback at `opacity 0` while initials / orb stay visible; `onLoad` sets `"loaded"` and fades opacity to 1; `onError` sets `"error"` and unmounts the `Image` while the fallback remains.
- When `src` changes (by reference) the state resets to `"loading"` or `"error"` (`effect` + `untracked`).
- Headless tests never fire `onLoad` (as documented in NSH testing), so tests assert the transparent loading overlay and the fallback kept after `app.failImages`; local asset photos render in web screenshots.

## Avatar groups

`ToneAvatarGroup`:

- Size defaults to `sm` (28pt) and accepts `xs` / `sm` / `md` / `lg` (no `xl`; unknown or missing falls back to `sm`).
- Renders only the first `max` items (`max` defaults to 4; non-finite or negative counts as 0, fractions floor), then a `+N` overflow pill for the rest.
- Group root: `flexDirection: row`, `alignItems: center`, `alignSelf: flex-start`.
- Each avatar wrapper (`-item-<i>`): `box × box`, `marginStart: index === 0 ? 0 : -6` (6pt overlap), shape-matching corner radius, `boxShadow: 0 0 0 2px surface` ring, `transform` transition (micro ≈ 110ms).
- Hover (`hoverStyle`): under non-reduced motion, `zIndex: 10` and `transform: translateY(-2px)`; reduced/instant motion gets an empty object.
- Avatars always use `compactInitials`; a member's `showInitials` overrides the group's `showInitials`.
- Overflow pill (`-overflow`): same size as avatars, `-6pt` overlap, same corner radius and 2pt surface ring, 1pt `tone-border`, `tone-bg-muted` background, centered; text weight 500, line height equal to font size, `tone-ink-secondary` colour, `fontVariant: ["tabular-nums"]`, font size from the same size table (floor 12).
- Group avatars never paint presence dots.

## Accessibility

- `ToneAvatar` root sets `accessible={true}` and `role="image"`; label precedence: non-empty `accessibilityLabel` / `ariaLabel` / `"aria-label"` > `${name}, ${statusText}` when a status exists > `name`.
- Inner frame, initials, orb layer, ring/dot, photo and status dot are all `accessible={false}` so nothing is announced twice.
- Localized status text participates in the combined label (e.g. `"沈清音, 在线"`).
- `ToneAvatarGroup` only sets `role="group"`, `accessible={true}` and the label when `accessibilityLabel` / `ariaLabel` / `"aria-label"` is provided; otherwise no role is set and each child avatar remains an independent `role="image"` node.
- Avatars are not focusable and handle no key or press input.

## Motion

| Phase | Behavior |
|---|---|
| photo fade-in | `Image` `opacity` transitions 0 → 1 through `transitionStyle(axis, "opacity", { durationMs: TONE_DURATIONS.micro })`; reduced/instant motion is downgraded by the scope |
| photo fade-out / unmount | `onError` immediately unmounts the `Image`, no extra animation |
| group motion | wrapper `transform` transition (micro); the hover lift `translateY(-2px)` only exists when motion is not reduced; reduced/instant motion stays still |

## API — ToneAvatar

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | required | Name: initials fallback, default seed and screen-reader base |
| `src` | `string \| ImageAsset` | — | Photo source; the fallback stays while loading and on failure |
| `seed` | `string` | `name` | Explicit deterministic seed (overrides the name) |
| `size` | `ToneAvatarSize` (`xs \| sm \| md \| lg \| xl`) | `"md"` | Five sizes (24 / 28 / 32 / 40 / 48pt) |
| `shape` | `ToneAvatarShape` (`circle \| squircle`) | `"circle"` | Circle or squircle corners (scoped radius axis) |
| `status` | `ToneAvatarStatus` (`online \| busy \| away \| offline`) | — | Presence dot and screen-reader label |
| `statusLabel` | `string` | localized label | Overrides the status screen-reader text |
| `locale` | `string` | NSH `locale()` | Label language |
| `showInitials` | `boolean` | `true` | `false` forces the orb disc |
| `compactInitials` | `boolean` | `true` for `xs`/`sm` | Single-letter / last-character mode |
| `className` / `class` | `string` | — | Extra root class (`className` wins when both given) |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra root style merged last |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | Screen-reader label override (non-empty wins) |
| `testID` | `string` | — | Root testID; derived suffixes below |

## API — ToneAvatarGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `readonly ToneAvatarGroupItem[]` | required | Members; `ToneAvatarGroupItem = { name, src?, seed?, showInitials? }` |
| `max` | `number` | `4` | Maximum avatars shown; the rest become `+N` (non-finite/negative count as 0, fractions floor) |
| `size` | `ToneAvatarGroupSize` (`xs \| sm \| md \| lg`) | `"sm"` | Group size |
| `shape` | `ToneAvatarShape` | `"circle"` | Circle or squircle corners |
| `showInitials` | `boolean` | `true` | Initials for every member unless overridden on the item |
| `locale` | `string` | NSH `locale()` | Passed through to member avatars |
| `className` / `class` | `string` | — | Extra root class |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra root style |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string \| null` | — | When given the root is exposed as `role="group"` |
| `testID` | `string` | — | Root testID; derived suffixes below |

## testID

| Component | Suffix (prefixed with the component's `testID`) | Element |
|---|---|---|
| `ToneAvatar` | (`testID` itself) | Root view (`role="image"`) |
| | `-box` | Rounded frame |
| | `-initials` | Initials `Text` (when present) |
| | `-ambient` | Orb layer (when there are no initials) |
| | `-ambient-ring` | Orb hairline ring |
| | `-ambient-dot` | Orb highlight dot |
| | `-image` | Photo `Image` (`src` present and not failed) |
| | `-status` | Status dot (valid `status`) |
| `ToneAvatarGroup` | (`testID` itself) | Group root view |
| | `-item-<i>` | Wrapper of member `i` (hover style and 2pt ring) |
| | `-avatar-<i>` | testID prefix of member `i`'s avatar (which derives `-box` etc.) |
| | `-overflow` | `+N` overflow pill (when `extra > 0`) |

## Look exports and pure helpers

`packages/tone/src/looks/avatar.ts`, exported through `looks/index.ts` and re-exported from the `nsh-tone` root entry:

- Types: `ToneAvatarSize`, `ToneAvatarGroupSize`, `ToneAvatarShape`, `ToneAvatarStatus`, `ToneAvatarOrbToken`, `ToneAvatarSizeSpec`, `ToneAvatarOrbResolution`, `AvatarLookOptions`, `AvatarGroupLookOptions`.
- Constants: `TONE_AVATAR_ORBS` (8 entries), `TONE_AVATAR_METRICS` (five size specs), `TONE_AVATAR_GROUP_OVERLAP = 6`, `TONE_AVATAR_GROUP_RING = 2`, `TONE_AVATAR_STATUS_RING = 1.5`, `TONE_AVATAR_ORBIT_RING_RATIO = 38 / 64`, `TONE_AVATAR_ORBIT_DOT_RATIO = 4.4 / 64`, `TONE_AVATAR_ORBIT_DOT_SCALE = 0.64`, `TONE_AVATAR_STATUS_TOKENS`, `TONE_AVATAR_STATUSES`.
- Pure helpers: `resolveAvatarSize`, `avatarSizeSpec`, `resolveAvatarGroupSize`, `resolveAvatarShape`, `resolveAvatarStatus`, `resolveAvatarSeed`, `hashToneAvatarSeed`, `resolveToneAvatarOrb`, `extractToneAvatarInitials`, `resolveAvatarStatusLabel`, `resolveAvatarGroupOverflow`, `mixToneColor`.
- `avatarLook(options)` returns `size`, `spec`, `shape`, `status`, `seedText`, `orb`, `hue`, `accent`, `compact`, `initials`, `radius`, `statusText`, `statusColor`, plus style getters: `rootStyle`, `boxStyle`, `initialsStyle`, `ambientStyle`, `ambientRingStyle`, `ambientDotStyle`, `photoStyle`, `statusDotStyle`.
- `avatarGroupLook(options?)` returns `size`, `spec`, `shape`, `radius`, `rootStyle`, `itemStyle(index)`, `itemHoverStyle`, `overflowStyle`, `overflowTextStyle`.

## Measurements and verification

- `tests/components/avatar.test.tsx` **4/4** passing: pure helpers (sizes/specs/radii/statuses/seed trimming and FNV-1a, all eight orb entries and centre ranges, CJK/Latin/camel/single-letter/whitespace initials, ten-locale labels and overrides, group overflow edges including NaN/negatives/fractions, colour mixing alpha and invalid-input passthrough); rendering (five sizes 24/28/32/40/48pt, 12/12/13/14/15pt 500 initials, circle vs squircle corners, all orb tokens resolve in the active theme, explicit seed overrides name, orb layer/ring/dot and colours, `role="image"` and label overrides); status and groups (dot sizes 6/8/8/10/12 and four colours, combined localized labels, transparent loading photo overlay + `failImages` fallback, 6pt overlap coordinates, 2pt surface ring, `+N` overflow, default `sm` group size, labelled `role="group"`, squircle group corners); reactive and scheme (name/status/size updates, `showInitials` toggle, light/dark recompute frame, initials, status dot and group ring).
- Screenshots: `docs/screenshots/avatar/{light,dark}.png` (760×548 on the web target with GPU rasterisation disabled) display sizes and initials, the photo, eight orbit palettes, presence dots, two overlapping groups and overflow; a new Avatar card in the gallery (`gallery/src/demos/avatar.tsx`) and refreshed `docs/screenshots/gallery/{light,dark}.png` (1100×21930); a new `gallery/App.test.tsx` interaction test cycles person/status/shape/initials, grows the group into overflow and resets.
- Audit and gates: `node scripts/tone.mjs audit` 510 files, 0 MUST / 0 SHOULD; `tests/look-guard.test.ts` 3/3; `node scripts/progress.mjs --check --strict` PASS (130/222); full `node scripts/run-tests.ts` PASS (21/21).

## Differences from Tone

- **Primitive**: Tone uses `@base-ui/react/avatar` (`Avatar.Root` / `Image` / `Fallback`); NSH composes `View` + `Text` + `Image`, tracks photo state from `onLoad` / `onError` in a local signal and exposes no DOM `data-*` attributes or `ref` forwarding.
- **Orb painting**: Tone uses inline SVG `radialGradient`; NSH paints CSS `radial-gradient(...)` layers in `backgroundImage` on a `View` (NSH renders CSS gradients natively; no SVG `Path2D`), keeping the same centres, colours and alpha ratios.
- **Accessibility**: Tone emits `Fallback role="img"` plus an `sr-only` status text; NSH merges the avatar into one `role="image"` root whose label combines name and status, and hides every inner node from assistive technology.
- **Hover lift**: Tone uses `motion-safe:hover:-translate-y-0.5`; NSH decides `hoverStyle` from `useLookAxis().motion.state().reduced`, so no transform is applied under reduced or instant motion.
- **Initials type**: Tone sets `fontFamily: var(--tone-font-sans)` inline; NSH inherits the container font and scoped type metrics (font size table aligned with Tone, 12pt floor) at fixed 500 weight.
- **Defaults**: `ToneAvatarGroup` defaults to `size="sm"` like upstream; `xl` is not a group size; `max` defensively clamps non-finite and negative values.
- **Compatibility props**: only `className` / `class` / `style` / `testID` and the NSH accessibility aliases are accepted; arbitrary HTML attributes are not forwarded.
