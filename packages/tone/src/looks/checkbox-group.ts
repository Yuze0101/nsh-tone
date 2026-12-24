/**
 * Checkbox group looks: the group's label / option layout (list or cards,
 * vertical or horizontal), list-row text styles and the card tile states
 * (checked accent edge, invalid danger edge, hover, focus ring, disabled 45%).
 * Every colour comes from theme tokens.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type CheckboxGroupVariant = "list" | "cards";
export type CheckboxGroupOrientation = "vertical" | "horizontal";

export interface CheckboxGroupLookOptions {
  variant?: Live<CheckboxGroupVariant | undefined>;
  orientation?: Live<CheckboxGroupOrientation | undefined>;
}

export interface CheckboxGroupListLabelOptions {
  disabled?: Live<boolean | undefined>;
  /** Label goes medium when a description sits under it (Tone's `data-multiline`). */
  multiline?: Live<boolean | undefined>;
}

export interface CheckboxCardLookOptions {
  checked?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  /** Align the body to the top when a description is present. */
  multiline?: Live<boolean | undefined>;
  /** Horizontal cards grow to share the row (Tone's responsive grid columns). */
  grow?: Live<boolean | undefined>;
}

/**
 * Group framing: label above, options below (vertical stack; horizontal list
 * wraps at 20pt column / 8pt row gap; horizontal cards wrap as equal-grow
 * tiles), plus the inline danger error row.
 */
export function checkboxGroupLook(options: CheckboxGroupLookOptions = {}) {
  const axis = useLookAxis();
  const cards = () => read(options.variant) === "cards";
  const horizontal = () => read(options.orientation) === "horizontal";
  const m = () => axis.metrics();

  return {
    get rootStyle(): ViewStyle {
      return { flexDirection: "column", gap: 8 };
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get groupStyle(): ViewStyle {
      if (cards()) {
        return horizontal()
          ? { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "stretch" }
          : { flexDirection: "column", gap: 8 };
      }
      return horizontal()
        ? { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 20, rowGap: 8 }
        : { flexDirection: "column", gap: 8 };
    },
    get errorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get errorTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-danger-ink"),
      };
    },
    get listBodyStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2, flexGrow: 1, flexShrink: 1 };
    },
    get listLabelRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    listLabelStyle(label: CheckboxGroupListLabelOptions = {}): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: read(label.multiline) ? 500 : 400,
        color: toneColor(read(label.disabled) ? "tone-ink-disabled" : "tone-ink"),
      };
    },
    get listDescriptionStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 400,
        color: toneColor("tone-ink-muted"),
        lineHeight: m().text.caption * m().leadingBody,
      };
    },
  };
}

/**
 * A checkbox card tile: surface fill, 1pt border, 16pt radius, 12pt inline /
 * density row padding, minimum 44pt on touch, selected accent border +
 * selected fill, invalid danger edge, hover border and focus halo. The box
 * indicator itself uses `checkboxLook`.
 */
export function checkboxCardLook(options: CheckboxCardLookOptions = {}) {
  const axis = useLookAxis();
  const checked = () => !!read(options.checked);
  const disabled = () => !!read(options.disabled);
  const invalid = () => !!read(options.invalid);
  const multiline = () => !!read(options.multiline);
  const grow = () => !!read(options.grow);
  const m = () => axis.metrics();

  return {
    get style(): ViewStyle {
      const metrics = m();
      return {
        flexDirection: "row",
        alignItems: multiline() ? "flex-start" : "center",
        justifyContent: "space-between",
        gap: 12,
        minHeight: axis.pointer ? undefined : 44,
        paddingHorizontal: 12,
        paddingVertical: metrics.rowPy,
        borderRadius: metrics.radii.lg,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(
          invalid() ? "tone-danger" : checked() ? "tone-accent-border" : "tone-border"
        ),
        backgroundColor: toneColor(checked() && !invalid() ? "tone-bg-selected" : "tone-bg-surface"),
        ...(grow() ? { flexGrow: 1, flexBasis: 240, minWidth: 200 } : {}),
        ...transitionStyle(axis, "background-color, border-color, box-shadow, transform"),
      } as ViewStyle;
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || invalid() || checked()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { scale: 0.99 };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get bodyStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: multiline() ? "flex-start" : "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
      };
    },
    get textStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2, flexGrow: 1, flexShrink: 1 };
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: toneColor("tone-ink"),
      };
    },
    get descriptionStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 400,
        color: toneColor("tone-ink-muted"),
        lineHeight: m().text.caption * m().leadingBody,
      };
    },
    get metaStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get trailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 0, alignSelf: "center" };
    },
  };
}
