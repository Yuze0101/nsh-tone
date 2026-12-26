/**
 * ToneGlass — Tone UI's solid-first overlay glass surface on NSH Views,
 * optional `backdrop-filter` media glass, rounded ladder, and the interactive
 * cursor glint + press feedback (bucket B: View).
 *
 * `tier="bar"` renders the crisp solid chrome bar paper (`tone-bg` + 1pt
 * `tone-rail` edge + bar hairline shadow); `tier="floating"` (default) the
 * solid popover paper (`popover` fill, 1pt `tone-border`, popover shadow).
 * The opt-in `media` mode frosts the surface directly over photography with
 * `blur(16pt) saturate(145%)` and the `clear` / `frosted` / `tinted` clarity
 * presets; where no backdrop draws (Linux, terminals, GPUI) it falls back to
 * the opaque popover paper. `rounded` picks none / md / lg / xl (default) /
 * pill continuous corners. `interactive` adds the neutral cursor glint (a
 * radial `tone-glass-glint` glow at the pointer while hovering where the mode
 * allows, `tone-glass-press-glow` while pressed; 50% / 50% for keyboard
 * Enter / Space) and a 0.98 press scale using Tone's press-in / press-release
 * curves; reduced and instant motion disable both.
 *
 * NSH deviations are documented in `docs-site/src/content/api/glass.*.md`:
 * the glint is a gradient layer View inside the surface rather than a
 * `::after` pseudo-element with CSS custom properties; the `as` host element
 * maps to a View with the matching accessibility role (`header`, `navigation`,
 * `region`, `button`); `clarity` is an explicit prop instead of an ancestor
 * `data-tone-glass-clarity` attribute; `ToneGlassSurfaceProvider` /
 * `ToneGlassTierContext` / `ToneGlassSwap` and `data-tone-glass-*` /
 * `data-tone-surface="solid"` attributes are not built; `className` / `class`
 * / `testID` / `style` / `onPress` / `accessibilityLabel` are NSH additions.
 */
import {
  signal,
  View,
  type JSX,
  type KeyEvent,
  type MouseEvent,
  type PressEvent,
  type ViewStyle,
} from "nsh";
import type { ToneGlassClarity } from "../finishes";
import {
  GLASS_GLINT_CENTER,
  GLASS_GLINT_HOVER_OPACITY,
  GLASS_GLINT_PRESS_OPACITY,
  glassGlintAllowsHover,
  glassGlintAllowsPress,
  focusRing,
  glassLook,
  resolveGlassGlintPoint,
  resolveGlassRole,
  type GlassGlintState,
  type ToneGlassAs,
  type ToneGlassGlintMode,
  type ToneGlassRadius,
  type ToneGlassTier,
} from "../looks";

export {
  GLASS_BACKDROP_PROBE_BLUR,
  GLASS_GLINT_CENTER,
  GLASS_GLINT_HOVER_FADE,
  GLASS_GLINT_HOVER_OPACITY,
  GLASS_GLINT_HOVER_RADIUS,
  GLASS_GLINT_MODES,
  GLASS_GLINT_PRESS_FADE,
  GLASS_GLINT_PRESS_OPACITY,
  GLASS_GLINT_PRESS_RADIUS,
  GLASS_MEDIA_BLUR_PX,
  GLASS_MEDIA_SATURATE,
  GLASS_MEDIA_STOPS,
  GLASS_MEDIA_STOP_BLUR,
  GLASS_PRESS_SCALE,
  GLASS_RADII,
  GLASS_TIERS,
  TONE_GLASS_CLARITY_STOPS,
  glassBackdropSupported,
  glassGlintAllowsHover,
  glassGlintAllowsPress,
  glassGlintBackground,
  glassLook,
  resolveGlassGlintPoint,
  resolveGlassMediaOptics,
  resolveGlassRadius,
  resolveGlassRole,
  resolveGlassTier,
  resolveToneGlassOptics,
} from "../looks";
export type {
  GlassGlintState,
  GlassLookOptions,
  GlassMediaStop,
  GlassSurfaceState,
  ToneGlassAs,
  ToneGlassGlintMode,
  ToneGlassOptics,
  ToneGlassRadius,
  ToneGlassTier,
} from "../looks";
export type { ToneGlassClarity } from "../finishes";

export type GlassClarity = ToneGlassClarity;

export interface ToneGlassProps {
  /** Overlay tier: `floating` (default, solid popover paper) or `bar` (solid chrome bar paper). */
  tier?: ToneGlassTier;
  /** Opt in to frosted media glass when placed directly over photos, maps or video. */
  media?: boolean;
  /** Corner preset: `none` / `md` / `lg` / `xl` (default) / `pill`. */
  rounded?: ToneGlassRadius;
  /** Enable the pointer glint and 0.98 press scale (full motion only). */
  interactive?: boolean;
  /** Which pointer actions trigger the glint: `press` (default), `hover` or `both`. */
  glintMode?: ToneGlassGlintMode;
  /** Clarity preset for media glass (`clear` / `frosted` / `tinted`); omitted uses regular 16pt. */
  clarity?: GlassClarity;
  /** Semantic host mapping (default `div` → plain View; `header` / `nav` / `section` / `article` / `aside` / `footer` / `button` → matching role). */
  as?: ToneGlassAs;
  /** Press callback; `as="button"` or a supplied press makes the root a focusable button. */
  onPress?: () => void;
  /** Accessible name for the surface (e.g. an `as="button"` glass pill). */
  accessibilityLabel?: string | null;
  children?: JSX.Element | JSX.Element[];
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; edges add nothing, `-glint` is the glint layer. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneGlass: solid-first overlay glass surface with optional media frost,
 * rounded ladder, semantic host role and interactive glint / press feedback.
 */
export function ToneGlass(props: ToneGlassProps): JSX.Element {
  const look = glassLook({
    tier: () => props.tier,
    media: () => props.media,
    rounded: () => props.rounded,
    interactive: () => props.interactive,
    glintMode: () => props.glintMode,
    clarity: () => props.clarity,
    style: () => props.style,
  });
  const hovered = signal(false);
  const pressed = signal(false);
  const point = signal({ x: GLASS_GLINT_CENTER, y: GLASS_GLINT_CENTER });
  const size = signal({ width: 0, height: 0 });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const interactive = (): boolean => !!props.interactive;
  const isButton = (): boolean => props.as === "button" || props.onPress !== undefined;
  const role = (): ReturnType<typeof resolveGlassRole> => resolveGlassRole(props.as, isButton());
  const glintMode = (): ToneGlassGlintMode => props.glintMode ?? "press";
  const hoverAllowed = (): boolean => interactive() && glassGlintAllowsHover(glintMode()) && look.motionActive;
  const pressAllowed = (): boolean => interactive() && glassGlintAllowsPress(glintMode()) && look.motionActive;

  const updatePoint = (position: { x: number; y: number } | null | undefined) => {
    const next = resolveGlassGlintPoint(position, size().width, size().height);
    if (next.x !== point().x || next.y !== point().y) point.set(next);
  };

  const glint = (): GlassGlintState => {
    const press = pressed() && pressAllowed();
    const hover = !press && hovered() && hoverAllowed();
    return { x: point().x, y: point().y, opacity: press ? GLASS_GLINT_PRESS_OPACITY : hover ? GLASS_GLINT_HOVER_OPACITY : 0, press };
  };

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
      style={look.rootStyle(pressed() && pressAllowed())}
      role={role()}
      focusable={isButton() || interactive()}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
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
      onPress={
        props.onPress || isButton()
          ? () => {
              props.onPress?.();
            }
          : undefined
      }
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={clearGlint}
      focusVisibleStyle={{ boxShadow: focusRing() }}
    >
      {interactive() ? (
        <View
          testID={base("glint")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.glintStyle(glint())}
        />
      ) : null}
      {props.children}
    </View>
  );
}

export const Glass = ToneGlass;
export type GlassProps = ToneGlassProps;
export default ToneGlass;
