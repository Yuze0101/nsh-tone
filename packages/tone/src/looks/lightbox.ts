/**
 * Lightbox looks: Tone's fullscreen image viewer over an always-dark scrim.
 *
 * The lightbox forces the dark scheme (`data-tone-mode="dark"` in Tone), so
 * every colour here reads the dark token set through `toneDarkColor` and the
 * dark finishes/glass set explicitly; the app's own light/dark and accent
 * stay untouched. The scrim is the dark `tone-bg` at 92% (unblurred); header,
 * floating control capsule and circular controls use Tone's dark solid-first
 * `.tone-glass-floating` paper (pill radius; `popover` fill, 1pt
 * `tone-border-strong`, dark `shadowPopover`, no backdrop blur); the image has
 * 16pt corners and `tone-shadow-lg`; the
 * error card uses the dark surface, strong border and muted ink; the
 * thumbnail rail uses a hairline border and 55% opacity for inactive tabs.
 */
import { safeArea } from "nsh";
import type { TextStyle, ViewStyle } from "nsh";
import { toneAlpha, toneFinishes, toneFocusShadow } from "../finishes";
import { toneDarkColor } from "../theme";
import { read, useLookAxis, type Live } from "./common";

const PILL = 9999;

function dc(name: string): string {
  return toneDarkColor(name);
}

function darkFocusRing(): string {
  return toneFocusShadow({
    polarity: "dark",
    bg: dc("tone-bg"),
    accent: dc("tone-accent"),
  });
}

function darkGlass(): ViewStyle {
  // Tone `.tone-glass-floating` in dark: solid popover paper (`tone-bg-popover` #1d1d20),
  // 1pt `tone-border-strong` and the dark popover shadow — no backdrop blur.
  return {
    backgroundColor: dc("tone-bg-popover"),
    borderColor: dc("tone-border-strong"),
    boxShadow: toneFinishes("dark").elevation.shadowPopover,
  } as ViewStyle;
}

export interface LightboxLookOptions {
  /** Extra style merged over the fullscreen root. */
  style?: Live<ViewStyle | undefined>;
}

export function lightboxLook(_options: LightboxLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const dark = () => toneFinishes("dark");

  return {
    get ink(): string {
      return dc("tone-ink");
    },
    get inkMuted(): string {
      return dc("tone-ink-muted");
    },
    get accent(): string {
      return dc("tone-accent");
    },
    get rootStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        width: "100%",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        backgroundColor: toneAlpha(dc("tone-bg"), 0.92),
        ...(read(_options.style) ?? {}),
      } as ViewStyle;
    },
    get headerStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: Math.max(14, safeArea().top),
        paddingBottom: 8,
      };
    },
    get headerInfoStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    get counterStyle(): ViewStyle {
      return {
        ...darkGlass(),
        flexDirection: "row",
        alignItems: "center",
        borderRadius: PILL,
        borderWidth: 1,
        borderCurve: "continuous",
        paddingHorizontal: 10,
        paddingVertical: 2,
        flexShrink: 0,
      } as ViewStyle;
    },
    get counterTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: dc("tone-ink"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    get titleGroupStyle(): ViewStyle {
      return { flexDirection: "column", minWidth: 0, flexShrink: 1 };
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: dc("tone-ink"),
        numberOfLines: 1,
      };
    },
    get captionStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: dc("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    iconButtonStyle(size: number): ViewStyle {
      return {
        ...darkGlass(),
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 0,
        paddingVertical: 0,
        borderRadius: size / 2,
        borderWidth: 1,
        borderCurve: "continuous",
        transitionProperty: "transform, opacity",
        transitionDuration: 110,
      } as ViewStyle;
    },
    get iconButtonActiveStyle(): ViewStyle {
      return { scale: 0.95 };
    },
    get iconButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: darkFocusRing() };
    },
    get stageStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minHeight: 0,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        paddingHorizontal: axis.pointer ? 56 : 16,
        paddingVertical: 8,
        position: "relative",
      };
    },
    navWrapStyle(side: "start" | "end"): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        ...(side === "start" ? { left: axis.pointer ? 20 : 12 } : { right: axis.pointer ? 20 : 12 }),
        width: 40,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 20,
      };
    },
    frameStyle(width: number, height: number): ViewStyle {
      return {
        width,
        height,
        minWidth: 200,
        minHeight: 160,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    get imageStyle(): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        height: "100%",
        objectFit: "contain",
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        boxShadow: dark().elevation.shadowLg,
        transitionProperty: "opacity",
        transitionDuration: 160,
      } as ViewStyle;
    },
    get loadingStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },
    get loadingRingStyle(): ViewStyle {
      return {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: toneAlpha(dc("tone-ink"), 0.22),
        borderTopColor: dc("tone-ink"),
      };
    },
    get errorStyle(): ViewStyle {
      const metrics = m();
      return {
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: dc("tone-border-strong"),
        backgroundColor: dc("tone-bg-surface"),
        paddingHorizontal: 32,
        paddingVertical: 40,
      };
    },
    get errorTextStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: dc("tone-ink"),
        textAlign: "center",
      };
    },
    get footerStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: Math.max(16, safeArea().bottom),
      };
    },
    get toolbarStyle(): ViewStyle {
      return {
        ...darkGlass(),
        flexDirection: "row",
        alignItems: "center",
        gap: axis.pointer ? 6 : 4,
        borderRadius: PILL,
        borderWidth: 1,
        borderCurve: "continuous",
        padding: 6,
        maxWidth: "100%",
        overflow: "hidden",
        flexShrink: 0,
      } as ViewStyle;
    },
    get toolbarButtonStyle(): ViewStyle {
      return {
        width: 36,
        height: 36,
        minWidth: 36,
        minHeight: 36,
        paddingHorizontal: 0,
        paddingVertical: 0,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 18,
        backgroundColor: "transparent",
        transitionProperty: "background-color, transform, opacity",
        transitionDuration: 110,
      };
    },
    get toolbarResetButtonStyle(): ViewStyle {
      return {
        height: 36,
        minWidth: 52,
        paddingHorizontal: 8,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: PILL,
        backgroundColor: "transparent",
        transitionProperty: "background-color, opacity",
        transitionDuration: 110,
      };
    },
    get toolbarButtonHoverStyle(): ViewStyle {
      return { backgroundColor: dc("tone-bg-hover") };
    },
    get toolbarButtonActiveStyle(): ViewStyle {
      return { scale: 0.95 };
    },
    get toolbarButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: darkFocusRing() };
    },
    get toolbarButtonDisabledStyle(): ViewStyle {
      // Tone uses 35%; NSH's TONE-022 audit floor is 45%.
      return { opacity: 0.45 };
    },
    get toolbarResetTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: dc("tone-ink"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
        numberOfLines: 1,
      };
    },
    get dividerStyle(): ViewStyle {
      return {
        width: 1,
        height: 16,
        marginHorizontal: 2,
        flexShrink: 0,
        backgroundColor: dc("tone-border"),
      };
    },
    get thumbScrollStyle(): ViewStyle {
      return { maxWidth: "100%" };
    },
    get thumbRailStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 8,
        paddingVertical: 2,
      };
    },
    thumbStyle(active: boolean): ViewStyle {
      const metrics = m();
      return {
        width: 44,
        height: 44,
        flexShrink: 0,
        borderRadius: metrics.radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        overflow: "hidden",
        borderColor: active ? dc("tone-ink") : dc("tone-border"),
        opacity: active ? 1 : 0.55,
        transform: active ? "scale(1.05)" : "scale(1)",
        transitionProperty: "opacity, border-color, transform",
        transitionDuration: 110,
      } as ViewStyle;
    },
    thumbHoverStyle(active: boolean): ViewStyle | undefined {
      if (active) return undefined;
      return { opacity: 0.9 };
    },
    get thumbFocusVisibleStyle(): ViewStyle {
      return { boxShadow: darkFocusRing() };
    },
    get thumbImageStyle(): ViewStyle {
      return { width: "100%", height: "100%", objectFit: "cover" };
    },
    get dashStyle(): ViewStyle {
      return {
        width: 10,
        height: 1.5,
        borderRadius: 1,
        backgroundColor: dc("tone-ink"),
      };
    },
  };
}
