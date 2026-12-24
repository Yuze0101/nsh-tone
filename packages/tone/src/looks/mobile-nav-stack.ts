/**
 * Mobile nav stack look: Tone's `.tone-mobile-nav-stack` on NSH `NavStack` /
 * `NavPage`.
 *
 * Tone's stack is a relative, full-width, clipped container on the page
 * background (`tone-bg`), `h-full` when contained (default) or filling the
 * viewport when not, with each pushed page on `tone-bg` and an elevated
 * shadow (`shadow-lg`) over the page below. NSH's native `NavStack` owns the
 * pages, transitions, back keys and swipe-back gesture; this look supplies
 * the container/page surfaces from theme tokens (no colour literals) and
 * follows `setColorScheme` / `ToneThemeScope` live.
 */
import { windowSize, type ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, type Live } from "./common";

export interface MobileNavStackLookOptions {
  contained?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Tone's left-edge activation width (ns; NSH's native gesture owns its own edge zone). */
export const MOBILE_NAV_EDGE_WIDTH = 28;
/** Tone's commit threshold as a fraction of the width (NSH's native gesture owns its own threshold). */
export const MOBILE_NAV_POP_THRESHOLD = 0.35;

export function mobileNavStackLook(options: MobileNavStackLookOptions = {}) {
  const contained = () => read(options.contained, true) !== false;
  return {
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg"),
        ...(contained() ? { height: "100%" } : { flex: 1, minHeight: windowSize().height }),
        ...(read(options.style) ?? {}),
      };
    },
    get stackStyle(): ViewStyle {
      return {
        flex: 1,
        width: "100%",
        minWidth: 0,
        minHeight: 0,
      };
    },
    pageStyle(pushed: boolean): ViewStyle {
      return {
        flex: 1,
        width: "100%",
        minWidth: 0,
        minHeight: 0,
        backgroundColor: toneColor("tone-bg"),
        ...(pushed ? { boxShadow: toneFinishes().elevation.shadowLg } : {}),
      };
    },
    get pageBodyStyle(): ViewStyle {
      return {
        flex: 1,
        width: "100%",
        minWidth: 0,
        minHeight: 0,
        backgroundColor: toneColor("tone-bg"),
      };
    },
  };
}
