/**
 * Breadcrumb look: Tone's trail navigation.
 *
 * A wrapping horizontal list of 13pt (sm) or 14pt (md) crumbs separated by
 * 13pt faint chevrons (flipped in RTL). Non-current interactive crumbs are
 * 4/2pt-padded 6pt-radius rows in `tone-ink-secondary` that hover to
 * `tone-bg-hover` + ink, press to `tone-bg-active` and take the double-ring
 * focus halo; the current crumb is 500 ink and truncates at
 * `min(240, 60vw)`. Static crumbs stay secondary ink with no hover. Icons sit
 * in an opacity-75 wrapper; the collapsed-ellipsis trigger is a 24pt square
 * holding three 3pt ink-secondary dots.
 */
import { windowSize, type TextStyle, type ViewStyle } from "nsh";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneBreadcrumbSize = "sm" | "md";

export interface BreadcrumbLookOptions {
  /** Text/spacing size (default `"sm"`). */
  size?: Live<ToneBreadcrumbSize | undefined>;
  /** Flip the default chevron separator for right-to-left locales. */
  rtl?: Live<boolean | undefined>;
  /** More style on the root landmark (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function breadcrumbLook(options: BreadcrumbLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size) ?? "sm") as ToneBreadcrumbSize;
  const rtl = () => !!read(options.rtl);
  const fontSize = () => (size() === "md" ? axis.metrics().text.caption : axis.metrics().text.sm);
  const lineHeight = () => (size() === "md" ? 20 : 18);
  /** Interactive crumb box height (line + 2/2pt vertical padding). */
  const linkHeight = () => lineHeight() + 4;

  return {
    get size(): ToneBreadcrumbSize {
      return size();
    },
    /** Root navigation landmark: shrink-wrapped, at most the available width. */
    get rootStyle(): ViewStyle {
      return {
        width: "fit-content",
        maxWidth: "100%",
        ...(read(options.style) ?? {}),
      };
    },
    /** The trail list: wrapping row with 4pt gaps. */
    get listStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 4,
      };
    },
    /** One crumb row: optional separator + crumb with a 4pt gap. */
    get itemRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 0 };
    },
    /** Current-page crumb: non-interactive row, 500 ink. */
    get currentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 };
    },
    get currentLabelStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        lineHeight: lineHeight(),
        fontWeight: 500,
        color: toneColor("tone-ink"),
        maxWidth: Math.min(240, windowSize().width * 0.6),
        numberOfLines: 1,
      };
    },
    /** Crumb without href or onClick: secondary ink, no padding or hover. */
    get staticStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 };
    },
    get staticLabelStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        lineHeight: lineHeight(),
        fontWeight: 400,
        color: toneColor("tone-ink-secondary"),
      };
    },
    /** Interactive crumb (base Link / Button): padded 6pt-radius row, micro color transition. */
    get linkStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: axis.metrics().radii.sm,
        borderWidth: 0,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, color"),
      };
    },
    get linkLabelStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        lineHeight: lineHeight(),
        fontWeight: 400,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get linkHoverLabelStyle(): TextStyle {
      return { ...this.linkLabelStyle, color: toneColor("tone-ink") };
    },
    get linkHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get linkActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get linkFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get linkDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    /** Touch hit slop widening the ~22/24pt crumb box to 44pt; none with a pointer. */
    get hitSlop(): number | undefined {
      return hitSlopFor(linkHeight(), axis);
    },
    /** Leading icon wrapper: shrink-wrapped at 75% strength. */
    get iconStyle(): ViewStyle {
      return { flexShrink: 0, opacity: 0.75, alignItems: "center", justifyContent: "center" };
    },
    get iconSize(): number {
      return size() === "md" ? 15 : 14;
    },
    /** Default chevron separator; mirrored horizontally in RTL. */
    get separatorStyle(): ViewStyle {
      return {
        flexShrink: 0,
        ...(rtl() ? { transform: "scaleX(-1)" } : {}),
      };
    },
    get separatorTint(): string {
      return toneColor("tone-ink-faint");
    },
    get separatorSize(): number {
      return 13;
    },
    /** 24pt square ellipsis trigger holding three dots. */
    get ellipsisStyle(): ViewStyle {
      return {
        width: 24,
        height: 24,
        borderRadius: axis.metrics().radii.sm,
        borderWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, color"),
      };
    },
    get ellipsisHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get ellipsisActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get ellipsisFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get ellipsisDotStyle(): ViewStyle {
      return {
        width: 3,
        height: 3,
        borderRadius: 2,
        backgroundColor: toneColor("tone-ink-secondary"),
      };
    },
    get ellipsisHitSlop(): number | undefined {
      return hitSlopFor(24, axis);
    },
  };
}
