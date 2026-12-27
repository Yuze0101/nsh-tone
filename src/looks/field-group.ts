/**
 * Field group look: `ToneFieldGroup` (catalog "Field Group" 表单项分组,
 * registry item `patterns`, source module `patterns.tsx`).
 *
 * A borderless fieldset (`min-w-0 space-y-4 border-0 p-0`): full width,
 * `minWidth: 0`, column, 16pt gap between the optional header and the body,
 * no border and no padding. The optional header (`space-y-0.5 border-b
 * border-[var(--tone-border)] pb-2.5`) stacks a 15pt/600 `tone-ink` legend
 * above a 14pt `tone-ink-muted` description with a 2pt gap, 10pt
 * bottom padding and a 1pt `tone-border` bottom rule. The body is either a
 * 16pt-gap column (`columns = 1`) or a responsive two-column grid
 * (`grid-cols-1 gap-4 sm:grid-cols-2`): one column below the 640pt `sm`
 * window width, two equal tracks with a 16pt gap from 640pt up.
 *
 * NSH deviations are documented in `docs-site/src/content/api/field-group.*.md`:
 * the `sm:` breakpoint reads `windowSize().width` (or the `viewportWidth`
 * prop) instead of a CSS media query.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneFieldGroupColumns = 1 | 2;

/** Tailwind `sm` breakpoint: the two-column grid starts at this window width. */
export const FIELD_GROUP_SM_BREAKPOINT = 640;
/** Root gap and grid gap (`space-y-4` / `gap-4`). */
export const FIELD_GROUP_GAP = 16;
/** Gap between legend and description (`space-y-0.5`). */
export const FIELD_GROUP_HEADER_GAP = 2;
/** Header bottom padding above the rule (`pb-2.5`). */
export const FIELD_GROUP_HEADER_PAD_BOTTOM = 10;

/**
 * Effective column count: 1 for `columns = 1`; for `columns = 2` two
 * columns when the window width is at least 640pt, else one.
 */
export function resolveFieldGroupColumns(
  columns: ToneFieldGroupColumns | undefined,
  windowWidth: number | null | undefined
): ToneFieldGroupColumns {
  if ((columns ?? 1) !== 2) return 1;
  return typeof windowWidth === "number" && Number.isFinite(windowWidth) && windowWidth >= FIELD_GROUP_SM_BREAKPOINT
    ? 2
    : 1;
}

export interface FieldGroupLookOptions {
  columns?: Live<ToneFieldGroupColumns | undefined>;
  /** Window width for the 640pt `sm` breakpoint (pass `windowSize().width`). */
  viewportWidth?: Live<number | undefined>;
  /** Disabled group: dims to 45% opacity (NSH addition). */
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

/** Reactive field group look. */
export function fieldGroupLook(options: FieldGroupLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const requested = (): ToneFieldGroupColumns => ((read(options.columns) ?? 1) === 2 ? 2 : 1);
  const width = (): number | undefined => read(options.viewportWidth);
  const effective = (): ToneFieldGroupColumns => resolveFieldGroupColumns(requested(), width());
  const disabled = () => !!read(options.disabled);

  return {
    /** Requested column count (1 or 2). */
    get columns(): ToneFieldGroupColumns {
      return requested();
    },
    /** Responsive column count for the current window width (2 only from 640pt). */
    get columnCount(): ToneFieldGroupColumns {
      return effective();
    },
    /** Root: full width, min-width 0, column, 16pt gap, no border, no padding, no margin; 45% opacity when disabled. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: FIELD_GROUP_GAP,
        width: "100%",
        minWidth: 0,
        margin: 0,
        padding: 0,
        borderWidth: 0,
        ...(disabled() ? { opacity: 0.45 } : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Header: column with 2pt gap, 10pt bottom padding and a 1pt `tone-border` bottom rule. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: FIELD_GROUP_HEADER_GAP,
        paddingBottom: FIELD_GROUP_HEADER_PAD_BOTTOM,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    /** Legend: 15pt/600 `tone-ink` at body leading. */
    get legendStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.base,
        fontWeight: 600,
        lineHeight: round(metrics.text.base * metrics.leadingBody),
        color: toneColor("tone-ink"),
      };
    },
    /** Description: 14pt `tone-ink-muted` at body leading. */
    get descriptionStyle(): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        fontWeight: 400,
        lineHeight: round(metrics.text.caption * metrics.leadingBody),
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Body: 16pt-gap column, or a 16pt-gap grid of equal tracks (1 below 640pt, 2 from 640pt). */
    get bodyStyle(): ViewStyle {
      const cols = effective();
      if (cols === 2) {
        return {
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          columnGap: FIELD_GROUP_GAP,
          rowGap: FIELD_GROUP_GAP,
          minWidth: 0,
        };
      }
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: FIELD_GROUP_GAP,
        minWidth: 0,
      };
    },
  };
}

export type FieldGroupLook = ReturnType<typeof fieldGroupLook>;
