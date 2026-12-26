/**
 * ToneGlassPill — Tone UI's floating glass capsule (catalog "Glass Pill"
 * 玻璃胶囊, registry item `glass`): a `ToneGlass` with `tier="floating"`,
 * `rounded="pill"` and optional `interactive` glint/press feedback wrapping a
 * horizontal row (8pt gap, 14×6pt padding) with an optional leading icon
 * slot, a single-line label and an optional trailing badge. String/number
 * badges render as a `tone-accent-soft` pill with `tone-accent-ink` text at
 * the 12pt `tone-text-xs` scale, medium weight, 6×2pt padding and pill
 * corners; custom nodes render as given. `selected` draws a 1pt `tone-accent`
 * ring around the surface (e.g. a switcher capsule active state). The root is
 * a focusable button when `onPress` or `as="button"` is supplied (glint on
 * keyboard Enter / Space as on `ToneGlass`).
 *
 * NSH deviations are documented in `docs-site/src/content/api/glass-pill.*.md`:
 * the pill renders a `View` root with a glint layer (`-glint`) instead of
 * `::after` + CSS custom properties; `class` / `className` / `testID` /
 * `style` / `onPress` / `accessibilityLabel` / `as` are NSH additions;
 * `tier` / `media` / `clarity` / `glintMode` pass through to the glass look.
 */
import { signal, Text, View, type JSX, type KeyEvent, type MouseEvent, type PressEvent, type ViewStyle } from "nsh";
import { focusRing } from "../looks";
import type { ToneGlassClarity } from "../finishes";
import {
  GLASS_GLINT_CENTER,
  GLASS_GLINT_HOVER_OPACITY,
  GLASS_GLINT_PRESS_OPACITY,
  glassGlintAllowsHover,
  glassGlintAllowsPress,
  glassPillLook,
  isGlassPillBadgeText,
  resolveGlassGlintPoint,
  type GlassPillLookOptions,
  type ToneGlassAs,
  type ToneGlassGlintMode,
  type ToneGlassTier,
} from "../looks";

export {
  GLASS_PILL_BADGE_FONT_SIZE,
  GLASS_PILL_BADGE_FONT_WEIGHT,
  GLASS_PILL_BADGE_PAD_X,
  GLASS_PILL_BADGE_PAD_Y,
  GLASS_PILL_BADGE_RADIUS,
  GLASS_PILL_GAP,
  GLASS_PILL_PAD_X,
  GLASS_PILL_PAD_Y,
  GLASS_PILL_RING_WIDTH,
  glassPillLook,
  glassPillRingShadow,
  isGlassPillBadgeText,
} from "../looks";
export type { GlassPillLookOptions } from "../looks";
export type { ToneGlassClarity } from "../finishes";

export interface ToneGlassPillProps {
  /** Enable the press glint and 0.98 press scale (full motion only); default false. */
  interactive?: boolean;
  /** Leading icon slot (glyph, status dot or custom node). */
  icon?: JSX.Element | JSX.Element[];
  /** Trailing badge or shortcut: strings/numbers become an accent-soft pill chip; other nodes render as given. */
  badge?: string | number | JSX.Element | JSX.Element[];
  /** Label content. */
  children?: JSX.Element | JSX.Element[] | string;
  /** Selected capsule: adds a 1pt `tone-accent` ring around the surface (e.g. a switcher's active pill). */
  selected?: boolean;
  /** Overlay tier passed to the glass surface (default `floating`). */
  tier?: ToneGlassTier;
  /** Opt in to media frosted glass when the pill sits over photography. */
  media?: boolean;
  /** Clarity preset for media glass. */
  clarity?: ToneGlassClarity;
  /** Glint mode passed to the glass surface (`press` default). */
  glintMode?: ToneGlassGlintMode;
  /** Semantic host mapping (default `div`; `button` makes the root a button). */
  as?: ToneGlassAs;
  /** Press callback; makes the root a focusable button. */
  onPress?: () => void;
  /** Accessible name (recommended when pressable; otherwise label + badge text are read in order). */
  accessibilityLabel?: string | null;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; the glint layer adds `-glint`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneGlassPill: floating glass capsule with leading icon, label and
 * trailing badge chip; interactive glint/press feedback; optional selected ring.
 */
export function ToneGlassPill(props: ToneGlassPillProps): JSX.Element {
  const look = glassPillLook({
    interactive: () => props.interactive,
    selected: () => props.selected,
    tier: () => props.tier,
    media: () => props.media,
    clarity: () => props.clarity,
    glintMode: () => props.glintMode,
    style: () => props.style,
  });
  const hovered = signal(false);
  const pressed = signal(false);
  const point = signal({ x: GLASS_GLINT_CENTER, y: GLASS_GLINT_CENTER });
  const size = signal({ width: 0, height: 0 });

  const interactive = (): boolean => !!props.interactive;
  const isButton = (): boolean => props.as === "button" || props.onPress !== undefined;
  const glintMode = (): ToneGlassGlintMode => props.glintMode ?? "press";
  const hoverAllowed = (): boolean => interactive() && glassGlintAllowsHover(glintMode()) && look.glass.motionActive;
  const pressAllowed = (): boolean => interactive() && glassGlintAllowsPress(glintMode()) && look.glass.motionActive;

  const updatePoint = (position: { x: number; y: number } | null | undefined) => {
    const next = resolveGlassGlintPoint(position, size().width, size().height);
    if (next.x !== point().x || next.y !== point().y) point.set(next);
  };
  const press = () => pressed() && pressAllowed();
  const hover = () => !press() && hovered() && hoverAllowed();
  const glint = () => ({
    x: point().x,
    y: point().y,
    opacity: press() ? GLASS_GLINT_PRESS_OPACITY : hover() ? GLASS_GLINT_HOVER_OPACITY : 0,
    press: press(),
  });

  const handleKeyDown = (e: KeyEvent) => {
    if (!pressAllowed() || e.repeat) return;
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Space" && e.key !== "Spacebar") return;
    point.set({ x: GLASS_GLINT_CENTER, y: GLASS_GLINT_CENTER });
    pressed.set(true);
  };
  const handleKeyUp = (e: KeyEvent) => {
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Space" && e.key !== "Spacebar") return;
    if (pressed()) pressed.set(false);
  };
  const clearGlint = () => {
    if (hovered()) hovered.set(false);
    if (pressed()) pressed.set(false);
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle(press())}
      role={isButton() ? "button" : undefined}
      focusable={isButton() || interactive()}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      focusVisibleStyle={{ boxShadow: focusRing() }}
      onLayout={(e) => {
        const w = e.bounds.size.width;
        const h = e.bounds.size.height;
        if (w !== size().width || h !== size().height) size.set({ width: w, height: h });
      }}
      onMouseEnter={(e: MouseEvent) => {
        if (hoverAllowed() && e.pointerType === "mouse") {
          updatePoint(e.position);
          if (!pressed()) hovered.set(true);
        }
      }}
      onMouseMove={(e: MouseEvent) => {
        if (hoverAllowed() && e.pointerType === "mouse") {
          updatePoint(e.position);
          if (!pressed() && !hovered()) hovered.set(true);
        }
      }}
      onMouseLeave={() => {
        if (hovered()) hovered.set(false);
        if (pressed()) pressed.set(false);
      }}
      onPressDown={(e: PressEvent) => {
        if (!pressAllowed()) return;
        updatePoint(e.position);
        pressed.set(true);
      }}
      onPressUp={() => {
        if (pressed()) pressed.set(false);
      }}
      onPress={props.onPress || isButton() ? () => props.onPress?.() : undefined}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={clearGlint}
    >
      {interactive() ? (
        <View
          testID={props.testID ? `${props.testID}-glint` : undefined}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.glass.glintStyle(glint())}
        />
      ) : null}
      {props.icon !== undefined && props.icon !== null ? (
        <View testID={props.testID ? `${props.testID}-icon` : undefined} style={look.iconSlotStyle()} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {props.icon}
        </View>
      ) : null}
      {props.children !== undefined && props.children !== null ? (
        typeof props.children === "string" ? (
          <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle()}>
            {props.children}
          </Text>
        ) : (
          <View testID={props.testID ? `${props.testID}-label` : undefined} style={{ flexShrink: 1 }}>
            {props.children}
          </View>
        )
      ) : null}
      {props.badge !== undefined && props.badge !== null ? (
        isGlassPillBadgeText(props.badge) ? (
          <View testID={props.testID ? `${props.testID}-badge` : undefined} style={look.badgeStyle()}>
            <Text testID={props.testID ? `${props.testID}-badge-text` : undefined} style={look.badgeTextStyle()}>
              {String(props.badge)}
            </Text>
          </View>
        ) : (
          <View testID={props.testID ? `${props.testID}-badge` : undefined} style={look.badgeSlotStyle()}>
            {props.badge}
          </View>
        )
      ) : null}
    </View>
  );
}

export const GlassPill = ToneGlassPill;
export type GlassPillProps = ToneGlassPillProps;
export default ToneGlassPill;
