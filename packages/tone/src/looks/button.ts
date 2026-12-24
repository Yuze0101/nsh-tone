/**
 * Button look (Tone UI button recipe, `getToneButtonVariantClass` + sizes).
 *
 * Variants: primary | secondary | ghost | destructive | accent | link.
 * Sizes: xs | sm | md | lg (icon variants use icon-* names). Spread the
 * result on `nsh/base`'s `Button` (or a pressable `View`); pair the label
 * with `buttonLabel` and icons with `buttonGlyph`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, hitSlopFor, pressTransition, toneColor, toneFinishes, focusRing, alphaOf, useLookAxis, type Live } from "./common";

export type ToneButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "accent"
  | "link";
export type ToneButtonSize = "xs" | "sm" | "md" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";

export interface ButtonLookOptions {
  size?: Live<ToneButtonSize | undefined>;
  selected?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  busy?: Live<boolean | undefined>;
  /** Inside an attached `ToneButtonGroup`: compact pill sizes and group variant surfaces. */
  attached?: Live<boolean | undefined>;
  /** More style (a flex, a width, a margin), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

interface ButtonDimensions {
  height: number;
  pad: number;
  font: number;
  icon: number;
  radius: number;
  square: boolean;
}

function filled(variant: ToneButtonVariant): boolean {
  return variant === "primary" || variant === "accent" || variant === "destructive";
}

function labelColor(variant: ToneButtonVariant, attached = false, selected = false): string {
  if (attached) {
    switch (variant) {
      case "primary":
        return toneColor("tone-ink-on-primary");
      case "accent":
        return toneColor("tone-ink-on-accent");
      case "destructive":
        return toneColor("tone-danger-ink");
      case "ghost":
      case "secondary":
        return toneColor(selected ? "tone-ink" : "tone-ink-secondary");
      case "link":
        return toneColor("tone-accent-ink");
    }
  }
  switch (variant) {
    case "primary":
      return toneColor("tone-ink-on-primary");
    case "accent":
      return toneColor("tone-ink-on-accent");
    case "destructive":
      return toneColor("tone-ink-on-danger");
    case "ghost":
      return toneColor("tone-ink-secondary");
    case "link":
      return toneColor("tone-accent-ink");
    case "secondary":
    default:
      return toneColor("tone-ink");
  }
}

function attachedRestStyle(variant: ToneButtonVariant, selected: boolean): ViewStyle {
  switch (variant) {
    case "primary":
      return {
        backgroundColor: toneColor(selected ? "tone-primary-active" : "tone-primary"),
        borderColor: "transparent",
      };
    case "accent":
      return {
        backgroundColor: toneColor(selected ? "tone-accent-active" : "tone-accent-solid"),
        borderColor: "transparent",
      };
    case "destructive":
      return {
        backgroundColor: selected ? toneColor("tone-danger-soft") : "transparent",
        borderColor: "transparent",
      };
    case "ghost":
    case "secondary":
      return {
        backgroundColor: selected ? toneColor("tone-bg-selected") : "transparent",
        borderColor: "transparent",
      };
    case "link":
      return { backgroundColor: "transparent", borderColor: "transparent" };
  }
}

function attachedHoverStyle(variant: ToneButtonVariant): ViewStyle | undefined {
  switch (variant) {
    case "primary":
      return { backgroundColor: toneColor("tone-primary-hover") };
    case "accent":
      return { backgroundColor: toneColor("tone-accent-solid-hover") };
    case "destructive":
      return { backgroundColor: toneColor("tone-danger-soft") };
    case "ghost":
    case "secondary":
      return { backgroundColor: toneColor("tone-bg-hover") };
    case "link":
      return undefined;
  }
}

function attachedPressedStyle(variant: ToneButtonVariant): ViewStyle | undefined {
  switch (variant) {
    case "primary":
      return { backgroundColor: toneColor("tone-primary-active"), scale: 0.98 };
    case "accent":
      return { backgroundColor: toneColor("tone-accent-active"), scale: 0.98 };
    case "destructive":
      return { backgroundColor: toneColor("tone-danger-soft"), scale: 0.98 };
    case "ghost":
    case "secondary":
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.98 };
    case "link":
      return undefined;
  }
}

function restStyle(variant: ToneButtonVariant, selected: boolean): ViewStyle {
  switch (variant) {
    case "primary":
      return {
        backgroundColor: toneColor(selected ? "tone-primary-active" : "tone-primary"),
        borderColor: "transparent",
        boxShadow: selected ? toneFinishes().elevation.bevelPressed : toneFinishes().elevation.bevelPrimary,
      };
    case "accent":
      return {
        backgroundColor: toneColor(selected ? "tone-accent-active" : "tone-accent-solid"),
        borderColor: "transparent",
        boxShadow: selected ? toneFinishes().elevation.bevelPressed : toneFinishes().elevation.bevelSolid,
      };
    case "destructive":
      return {
        backgroundColor: toneColor(selected ? "tone-danger-solid-hover" : "tone-danger-solid"),
        borderColor: "transparent",
        boxShadow: toneFinishes().elevation.bevelSolid,
      };
    case "ghost":
      return {
        backgroundColor: selected ? toneColor("tone-bg-selected") : "transparent",
        borderColor: "transparent",
      };
    case "link":
      return { backgroundColor: "transparent", borderColor: "transparent" };
    case "secondary":
    default:
      return {
        backgroundColor: toneColor(selected ? "tone-bg-selected" : "tone-bg-surface"),
        borderColor: toneColor("tone-border-strong"),
        boxShadow: toneFinishes().elevation.shadowXs,
      };
  }
}

function hoverStyleFor(variant: ToneButtonVariant): ViewStyle | undefined {
  switch (variant) {
    case "primary":
      return { backgroundColor: toneColor("tone-primary-hover") };
    case "accent":
      return { backgroundColor: toneColor("tone-accent-solid-hover") };
    case "destructive":
      return { backgroundColor: toneColor("tone-danger-solid-hover") };
    case "secondary":
      return { backgroundColor: toneColor("tone-bg-hover") };
    case "ghost":
      return { backgroundColor: toneColor("tone-bg-hover") };
    case "link":
      return undefined;
  }
}

function pressedStyleFor(variant: ToneButtonVariant): ViewStyle | undefined {
  switch (variant) {
    case "primary":
      return { backgroundColor: toneColor("tone-primary-active"), scale: 0.98, boxShadow: toneFinishes().elevation.bevelPressed };
    case "accent":
      return { backgroundColor: toneColor("tone-accent-active"), scale: 0.98, boxShadow: toneFinishes().elevation.bevelPressed };
    case "destructive":
      return { backgroundColor: toneColor("tone-danger-solid-hover"), scale: 0.98, boxShadow: toneFinishes().elevation.bevelPressed };
    case "secondary":
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.98 };
    case "ghost":
      return { backgroundColor: alphaOf(toneColor("tone-ink"), 0.085), scale: 0.98 };
    case "link":
      return undefined;
  }
}

/** Props spreadable on `nsh/base`'s `Button` (or any pressable). */
export function buttonLook(variant: Live<ToneButtonVariant> = "secondary", options: ButtonLookOptions = {}) {
  const axis = useLookAxis();
  const v = () => read(variant, "secondary");
  const size = () => read(options.size, "md");
  const isDisabled = () => !!read(options.disabled) || !!read(options.busy);
  const attached = () => !!read(options.attached);

  const dims = (): ButtonDimensions => {
    const m = axis.metrics();
    const s = size();
    const pointer = axis.pointer;
    const icon = s === "icon" || s === "icon-sm" || s === "icon-lg" || s === "icon-xs";
    const base = s === "xs" || s === "sm" || s === "icon-xs" || s === "icon-sm"
      ? "sm"
      : s === "lg" || s === "icon-lg"
        ? "lg"
        : "md";
    const heightRaw = base === "sm" ? m.controlHSm : base === "lg" ? m.controlHLg : m.controlHMd;
    if (attached()) {
      const xs = s === "xs" || s === "icon-xs";
      return {
        height: heightRaw - 4,
        pad: xs ? 10 : base === "sm" ? 12 : base === "lg" ? 18 : 14,
        font: base === "sm" ? m.text.sm : base === "lg" ? m.text.base : m.text.caption,
        icon: xs ? 12 : base === "sm" ? 14 : base === "lg" ? 18 : 15,
        radius: base === "lg" ? m.radii.md : m.radii.sm,
        square: icon,
      };
    }
    const height = pointer ? heightRaw - 4 : heightRaw;
    const pad = pointer ? (base === "sm" ? 12 : base === "lg" ? 18 : 14) : base === "sm" ? 12 : base === "lg" ? 20 : 16;
    const font = base === "sm" ? m.text.sm : base === "lg" ? m.text.base : m.text.caption;
    const iconSize = s === "icon-xs" ? 12 : base === "sm" ? 14 : base === "lg" ? 18 : 15;
    return {
      height,
      pad,
      font,
      icon: iconSize,
      radius: base === "lg" ? m.radii.md : m.radii.sm,
      square: icon,
    };
  };

  return {
    get class(): string {
      return "font-medium";
    },
    get contentGap(): number {
      if (attached()) {
        const s = size();
        if (s === "xs" || s === "icon-xs") return 4;
        if (s === "lg" || s === "icon-lg") return 8;
        return 6;
      }
      return 6;
    },
    get style(): ViewStyle {
      const d = dims();
      const variantName = v();
      const isGrouped = attached();
      const back = isGrouped ? attachedRestStyle(variantName, !!read(options.selected)) : restStyle(variantName, !!read(options.selected));
      const layout: ViewStyle = {
        height: d.height,
        minWidth: d.square ? d.height : undefined,
        paddingHorizontal: d.square || (variantName === "link" && !isGrouped) ? 0 : variantName === "link" && isGrouped ? 4 : d.pad,
        borderRadius: d.radius,
        borderWidth: 1,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: isGrouped ? this.contentGap : axis.pointer ? 6 : 8,
        ...back,
        ...pressTransition(axis),
        ...read(options.style),
      };
      return layout;
    },
    get hoverStyle(): ViewStyle | undefined {
      if (isDisabled()) return undefined;
      const selected = !!read(options.selected);
      if (attached()) {
        if (selected && (v() === "ghost" || v() === "secondary" || v() === "link")) return undefined;
        return attachedHoverStyle(v());
      }
      if (selected) return undefined;
      return hoverStyleFor(v());
    },
    get activeStyle(): ViewStyle | undefined {
      if (isDisabled()) return undefined;
      if (attached()) return attachedPressedStyle(v());
      return pressedStyleFor(v());
    },
    get selectedStyle(): ViewStyle | undefined {
      const selected = !!read(options.selected);
      if (!selected) return undefined;
      if (attached()) {
        return attachedRestStyle(v(), true);
      }
      if (v() === "ghost") return { backgroundColor: toneColor("tone-bg-selected") };
      if (filled(v())) return { ...restStyle(v(), true), ...pressedStyleFor(v()) };
      return undefined;
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get focusStyle(): ViewStyle | undefined {
      return read(options.selected) ? hoverStyleFor(v()) : undefined;
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(dims().height, axis);
    },
  };
}

/** Label style matching `buttonLook` (color, size, weight). */
export function buttonLabel(variant: Live<ToneButtonVariant> = "secondary", options: ButtonLookOptions = {}): TextStyle {
  const axis = useLookAxis();
  const v = () => read(variant, "secondary");
  const size = () => read(options.size, "md");
  const pointer = axis.pointer;
  const s = size();
  const iconOnly = s === "icon" || s === "icon-sm" || s === "icon-lg" || s === "icon-xs";
  const base = s === "xs" || s === "sm" || s === "icon-xs" || s === "icon-sm" ? "sm" : s === "lg" || s === "icon-lg" ? "lg" : "md";
  const grouped = () => !!read(options.attached);
  return {
    get color() {
      return labelColor(v(), grouped(), !!read(options.selected));
    },
    get opacity() {
      return read(options.disabled) ? 0.45 : 1;
    },
    get fontSize() {
      const m = axis.metrics();
      return base === "sm" ? m.text.sm : base === "lg" ? m.text.base : m.text.caption;
    },
    get fontWeight() {
      if (grouped()) return v() === "primary" || v() === "accent" ? 600 : 500;
      return filled(v()) ? 600 : 500;
    },
    numberOfLines: iconOnly ? undefined : 1,
    textAlign: "center",
  };
}

/** Icon sizing/tint for a leading glyph beside a `buttonLook`. */
export function buttonGlyph(variant: Live<ToneButtonVariant> = "secondary", options: ButtonLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get size() {
      const s = read(options.size, "md");
      if (s === "icon-xs") return axis.pointer ? 12 : 14;
      const base = s === "xs" || s === "sm" || s === "icon-sm" ? "sm" : s === "lg" || s === "icon-lg" ? "lg" : "md";
      return base === "sm" ? 14 : base === "lg" ? 18 : 15;
    },
    get tint() {
      return labelColor(read(variant, "secondary"), !!read(options.attached), !!read(options.selected));
    },
  };
}

/** Icon-only button look over `buttonLook` (square, no horizontal padding). */
export function iconButtonLook(
  variant: Live<ToneButtonVariant> = "ghost",
  options: ButtonLookOptions & { size?: Live<"xs" | "sm" | "md" | "lg" | undefined> } = {}
) {
  const s = read(options.size, "md");
  const iconSize: ToneButtonSize = s === "md" ? "icon" : s === "sm" ? "icon-sm" : s === "lg" ? "icon-lg" : "icon-xs";
  return buttonLook(variant, { ...options, size: iconSize });
}
