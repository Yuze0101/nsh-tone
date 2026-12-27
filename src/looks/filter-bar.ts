/**
 * Filter bar look: `ToneFilterBar` (catalog "Filter Bar" 条件筛选条, registry
 * item `patterns`, source module `patterns.tsx`).
 *
 * Tone's faceted filter bar: a 10pt-gap column holding an optional saved-
 * views strip (`Views` label + `ToneSegmentedControl` of `All` and each saved
 * view with its rule count, a ghost delete button for the active deletable
 * view and a `Save view` popover) above a wrapping row of 28pt chips. Each
 * chip is a `radii.md` (10pt) rounded surface with a subtle field segment, a
 * muted cycle-operator segment, a 180pt-capped value trigger (ink, truncate,
 * 6pt option dot when the value matches an option) and a faint `x` remove
 * segment; a multi-rule list shows an `AND` / `OR` mono toggle ahead of the
 * chips. The add-filter popover holds field chips, operator chips, a value
 * editor (text / single option / multi option list / between range) and a
 * primary add button; the inline edit popover holds the matching editor for
 * one rule.
 *
 * NSH deviations are documented in `docs-site/src/content/api/filter-bar.*.md`:
 * popovers are `TonePopover`, list rows are focusable `View`s with roles, and
 * generated rule / view ids are deterministic per instance instead of random.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneFilterOperator =
  | "is"
  | "is_not"
  | "contains"
  | "not_contains"
  | "gt"
  | "lt"
  | "between"
  | "in"
  | "is_empty";

export type ToneFilterFieldType = "text" | "select" | "multi-select" | "number" | "date" | "boolean";

export interface ToneFilterFieldOption {
  value: string;
  label: string;
  /** Optional dot colour (a resolved colour string, e.g. from `toneColor`). */
  dotColor?: string;
}

export interface ToneFilterFieldDef {
  id: string;
  label: string;
  /** Semantic field type guiding default operators and inline value editors. */
  type?: ToneFilterFieldType;
  operators?: ReadonlyArray<ToneFilterOperator>;
  options?: ReadonlyArray<ToneFilterFieldOption>;
  placeholder?: string;
}

export interface ToneFilterRule {
  id: string;
  fieldId: string;
  operator: ToneFilterOperator;
  /** Scalar value, comma-separated list for `in`, or `min..max` for `between`. */
  value: string;
}

export interface ToneSavedView {
  id: string;
  label: string;
  rules: ReadonlyArray<ToneFilterRule>;
  /** Whether this view can be deleted by the user. */
  deletable?: boolean;
}

export type ToneFilterLogic = "and" | "or";

/** Tailwind `h-7`: chip, logic button and popover trigger height. */
export const FILTER_BAR_CHIP_HEIGHT = 28;
/** Add-filter popover width (`w-[292px]`). */
export const FILTER_BAR_ADD_POPOVER_WIDTH = 292;
/** Inline edit popover minimum width (`min-w-[184px]`). */
export const FILTER_BAR_EDIT_POPOVER_MIN_WIDTH = 184;
/** Save-view popover width (`w-60`). */
export const FILTER_BAR_SAVE_POPOVER_WIDTH = 240;
/** Value trigger cap (`max-w-[180px]`). */
export const FILTER_BAR_CHIP_VALUE_MAX_WIDTH = 180;
/** Option list scroll cap (`max-h-40`). */
export const FILTER_BAR_OPTION_LIST_MAX_HEIGHT = 160;
/** Segmented value of the "All" saved-views option. */
export const FILTER_BAR_ALL_VIEWS_VALUE = "__tone_all_views__";
/** Coarse-pointer minimum target (`.tone-touch-target` / `min-h-[44px]`). */
export const FILTER_BAR_TOUCH_TARGET = 44;
/** Operator cycle order per field type defaults. */
export const FILTER_BAR_OPERATORS: ReadonlyArray<ToneFilterOperator> = [
  "is",
  "is_not",
  "contains",
  "not_contains",
  "gt",
  "lt",
  "between",
  "in",
  "is_empty",
];

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const OPERATOR_COPY: Record<ToneFilterOperator, { zh: string; en: string }> = {
  is: { zh: "等于", en: "is" },
  is_not: { zh: "不等于", en: "is not" },
  contains: { zh: "包含", en: "contains" },
  not_contains: { zh: "不包含", en: "not contains" },
  gt: { zh: "大于", en: ">" },
  lt: { zh: "小于", en: "<" },
  between: { zh: "介于", en: "between" },
  in: { zh: "任一", en: "in" },
  is_empty: { zh: "为空", en: "is empty" },
};

/** Localized operator label (`is`, `is not`, … / 等于, 不等于, …). */
export function filterOperatorLabel(operator: ToneFilterOperator, locale?: string): string {
  const copy = OPERATOR_COPY[operator] ?? OPERATOR_COPY.is;
  return isChineseLocale(locale) ? copy.zh : copy.en;
}

/** Encodes multiple values for an `in` rule: JSON when a value needs escaping, else comma-joined. */
export function encodeFilterMulti(values: ReadonlyArray<string>): string {
  if (values.some((v) => v.includes(",") || v.includes("\\") || v.startsWith("["))) {
    return JSON.stringify(values);
  }
  return values.join(",");
}

/** Decodes an `in` rule value back to a list (JSON or legacy comma split). */
export function decodeFilterMulti(raw: string): string[] {
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      // fall back to the legacy comma split
    }
  }
  return raw.split(",").filter(Boolean);
}

/** Encodes a `between` range: JSON when an end needs escaping, else `lo..hi`. */
export function encodeFilterBetween(lo: string, hi: string): string {
  if (lo.includes("..") || hi.includes("..") || lo.startsWith("[")) {
    return JSON.stringify([lo, hi]);
  }
  return `${lo}..${hi}`;
}

/** Decodes a `between` rule value to `[lo, hi]` (JSON or legacy `..` split). */
export function decodeFilterBetween(raw: string): [string, string] {
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) {
        return [String(parsed[0] ?? ""), String(parsed[1] ?? "")];
      }
    } catch {
      // fall back to the legacy delimiter split
    }
  }
  const idx = raw.indexOf("..");
  if (idx < 0) return [raw, ""];
  return [raw.slice(0, idx), raw.slice(idx + 2)];
}

/** Operators a field offers: its explicit list, else the defaults for its type / options. */
export function getDefaultOperatorsForField(field?: ToneFilterFieldDef): ReadonlyArray<ToneFilterOperator> {
  if (field?.operators && field.operators.length > 0) return field.operators;
  switch (field?.type) {
    case "number":
    case "date":
      return ["is", "gt", "lt", "between", "is_empty"];
    case "multi-select":
      return ["in", "is", "is_not", "is_empty"];
    case "select":
      return ["is", "is_not", "in", "is_empty"];
    case "boolean":
      return ["is"];
    default:
      return field?.options && field.options.length > 0
        ? ["is", "is_not", "in", "is_empty"]
        : ["contains", "not_contains", "is", "is_not", "is_empty"];
  }
}

/** The next operator in a field's cycle (wraps around). */
export function nextFilterOperator(current: ToneFilterOperator, field?: ToneFilterFieldDef): ToneFilterOperator {
  const ops = getDefaultOperatorsForField(field);
  const idx = ops.indexOf(current);
  return ops[(idx + 1) % ops.length] ?? "is";
}

/**
 * A rule's chip copy: empty for `is_empty`, `lo – hi` for `between`, option
 * labels joined (at most two then `+N`) for `in`, the option label or raw
 * value otherwise.
 */
export function filterRuleDisplayValue(rule: ToneFilterRule, field?: ToneFilterFieldDef): string {
  if (rule.operator === "is_empty") return "";
  if (rule.operator === "between") {
    const [lo, hi] = decodeFilterBetween(rule.value);
    return `${lo} – ${hi}`;
  }
  if (rule.operator === "in") {
    const vals = decodeFilterMulti(rule.value);
    const shown = vals.map((v) => field?.options?.find((o) => o.value === v)?.label ?? v);
    return shown.length > 2 ? `${shown.slice(0, 2).join(", ")} +${shown.length - 2}` : shown.join(", ");
  }
  return field?.options?.find((o) => o.value === rule.value)?.label ?? rule.value;
}

/** Keyboard hint for a rule value input: numeric punctuation for number fields, default otherwise. */
export function filterInputKeyboardType(field?: ToneFilterFieldDef): "default" | "numbers-and-punctuation" {
  return field?.type === "number" ? "numbers-and-punctuation" : "default";
}

/** Copy for the filter bar, locale-resolved (zh* Chinese, otherwise English). */
export interface ToneFilterBarLabels {
  views: string;
  savedViews: string;
  all: string;
  deleteView: (label: string) => string;
  saveView: string;
  saveViewTitle: string;
  viewNamePlaceholder: string;
  cancel: string;
  save: string;
  logicTitle: string;
  and: string;
  or: string;
  operatorHint: string;
  removeFilter: string;
  addFilter: string;
  sectionField: string;
  sectionOperator: string;
  sectionValue: string;
  from: string;
  to: string;
  min: string;
  max: string;
  addEmptyRule: string;
  addRange: string;
  applyCount: (count: number) => string;
  updateRange: string;
  applyValue: string;
  editValuePlaceholder: string;
  enterValuePlaceholder: string;
  clearAll: string;
  emptyValue: string;
}

export function resolveFilterLabels(locale?: string): ToneFilterBarLabels {
  const zh = isChineseLocale(locale);
  return {
    views: zh ? "视图" : "Views",
    savedViews: zh ? "已保存视图" : "Saved views",
    all: zh ? "全部" : "All",
    deleteView: (label) => (zh ? `删除视图 ${label}` : `Delete view ${label}`),
    saveView: zh ? "保存当前视图" : "Save view",
    saveViewTitle: zh ? "保存为新视图" : "Save current filters",
    viewNamePlaceholder: zh ? "输入视图名称..." : "View name...",
    cancel: zh ? "取消" : "Cancel",
    save: zh ? "保存" : "Save",
    logicTitle: zh ? "切换匹配逻辑（且 / 或）" : "Toggle match logic (AND / OR)",
    and: zh ? "且 AND" : "AND",
    or: zh ? "或 OR" : "OR",
    operatorHint: zh ? "点击切换运算符" : "Click to cycle operator",
    removeFilter: zh ? "移除筛选条件" : "Remove filter",
    addFilter: zh ? "添加筛选" : "Add filter",
    sectionField: zh ? "属性" : "Field",
    sectionOperator: zh ? "运算符" : "Operator",
    sectionValue: zh ? "值" : "Value",
    from: zh ? "起点" : "From",
    to: zh ? "终点" : "To",
    min: zh ? "最小" : "Min",
    max: zh ? "最大" : "Max",
    addEmptyRule: zh ? "添加为空条件" : "Add empty rule",
    addRange: zh ? "应用区间" : "Add range",
    applyCount: (count) => (zh ? `添加 (${count})` : `Apply (${count})`),
    updateRange: zh ? "更新区间" : "Apply range",
    applyValue: zh ? "应用" : "Apply",
    editValuePlaceholder: zh ? "编辑值..." : "Edit value...",
    enterValuePlaceholder: zh ? "输入筛选值..." : "Enter value...",
    clearAll: zh ? "清空筛选" : "Clear all",
    emptyValue: "…",
  };
}

export interface FilterBarLookOptions {
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Reactive filter bar look. */
export function filterBarLook(options: FilterBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const labels = () => resolveFilterLabels(read(options.locale));
  const radiusSm = () => m().radii.sm ?? 6;
  const radiusMd = () => m().radii.md ?? 10;
  const touch = () => !axis.pointer;
  const transition = () =>
    transitionStyle(axis, "background-color, border-color, color", {
      durationMs: TONE_DURATIONS.control ?? 160,
      easing: "out",
    });

  return {
    axis,
    /** Resolved copy. */
    get labels(): ToneFilterBarLabels {
      return labels();
    },
    /** Root: 10pt-gap column over the custom style. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: 10,
        minWidth: 0,
        ...(read(options.style) ?? {}),
      };
    },
    /** Views strip: horizontal scroll viewport. */
    get viewsScrollStyle(): ViewStyle {
      return { alignSelf: "stretch", width: "100%" };
    },
    /** Views strip row: 6pt gap, 2pt vertical padding. */
    get viewsRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 2 };
    },
    /** Views label: 13pt muted, no shrink, 4pt end padding. */
    get viewsLabelStyle(): TextStyle {
      return {
        flexShrink: 0,
        paddingEnd: 4,
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Save-view trigger button sizing (`h-7 shrink-0 px-2`). */
    get saveButtonStyle(): ViewStyle {
      return { height: FILTER_BAR_CHIP_HEIGHT, paddingHorizontal: 8, flexShrink: 0 };
    },
    /** Delete-view button wrapper: no shrink. */
    get deleteButtonStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    /** Save-view popover card: 240pt wide, 12pt padding, 10pt gap. */
    get savePopoverStyle(): ViewStyle {
      return { width: FILTER_BAR_SAVE_POPOVER_WIDTH, padding: 12, gap: 10 };
    },
    /** Save-view popover body: 10pt gap, stretched. */
    get saveBodyStyle(): ViewStyle {
      return { gap: 10, alignSelf: "stretch" };
    },
    /** Save-view title: 14pt/600 ink. */
    get saveTitleStyle(): TextStyle {
      return { fontSize: m().text.caption, fontWeight: 600, color: toneColor("tone-ink") };
    },
    /** Save-view action row: trailing, 6pt gap. */
    get saveActionsStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 6 };
    },
    /** Chips row: wrapped, centred, 6pt gaps. */
    get chipsRowStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 };
    },
    /** AND / OR toggle: 28pt, `radii.md`, 1pt `tone-border`, subtle fill, mono 13pt/600 secondary. */
    get logicButtonStyle(): ViewStyle {
      return {
        height: FILTER_BAR_CHIP_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        borderRadius: radiusMd(),
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...transition(),
      };
    },
    /** AND / OR toggle hover: `tone-border-hover` edge. */
    get logicHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    /** AND / OR label: mono 13pt/600, secondary or ink while hovered. */
    logicTextStyle(hovered: boolean): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m().text.sm,
        fontWeight: 600,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Keyboard focus halo (chips, segments, list rows). */
    get focusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Hit slop widening 28pt controls to the 44pt touch floor (none with a pointer). */
    get touchHitSlop(): number | undefined {
      if (axis.pointer) return undefined;
      const slop = (FILTER_BAR_TOUCH_TARGET - FILTER_BAR_CHIP_HEIGHT) / 2;
      return slop > 0 ? slop : undefined;
    },
    /** Chip: 28pt, `radii.md`, 1pt `tone-border`, surface fill, `shadowXs`, clipped. */
    get chipStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        height: FILTER_BAR_CHIP_HEIGHT,
        overflow: "hidden",
        borderRadius: radiusMd(),
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
      };
    },
    /** Chip field segment: subtle fill, 1pt `tone-border-subtle` end rule, 8pt sides. */
    get chipFieldStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "stretch",
        paddingHorizontal: 8,
        borderEndWidth: 1,
        borderEndColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    /** Chip field text: 13pt/500 secondary, single line. */
    get chipFieldTextStyle(): TextStyle {
      return { fontSize: m().text.sm, fontWeight: 500, color: toneColor("tone-ink-secondary"), numberOfLines: 1 };
    },
    /** Chip operator segment: 8pt sides, 1pt `tone-border-subtle` end rule, full height. */
    get chipOperatorStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "stretch",
        paddingHorizontal: 8,
        borderEndWidth: 1,
        borderEndColor: toneColor("tone-border-subtle"),
        ...transition(),
      };
    },
    /** Chip operator hover: `tone-bg-hover` wash. */
    get chipOperatorHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Chip operator text: 13pt, muted or ink while hovered. */
    chipOperatorTextStyle(hovered: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 400,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    /** Chip value trigger: row, 6pt gap, 8pt sides, 180pt cap, full height. */
    get chipValueStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        maxWidth: FILTER_BAR_CHIP_VALUE_MAX_WIDTH,
        paddingHorizontal: 8,
        alignSelf: "stretch",
        ...transition(),
      };
    },
    /** Chip value hover: `tone-bg-hover` wash. */
    get chipValueHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Chip value text: 13pt/500 ink, single-line ellipsis. */
    get chipValueTextStyle(): TextStyle {
      return {
        flexShrink: 1,
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    /** Option dot beside a value / option row: 6pt circle. */
    chipDotStyle(color: string): ViewStyle {
      return { width: 6, height: 6, borderRadius: 3, flexShrink: 0, backgroundColor: color };
    },
    /** Chip remove segment: full height, 6pt sides, 1pt `tone-border-subtle` start rule. */
    get chipRemoveStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "stretch",
        paddingHorizontal: 6,
        borderStartWidth: 1,
        borderStartColor: toneColor("tone-border-subtle"),
        ...transition(),
      };
    },
    /** Chip remove hover: `tone-bg-hover` wash. */
    get chipRemoveHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Remove icon tint: faint; ink while hovered. */
    chipRemoveIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-faint");
    },
    /** Add-filter popover card: 292pt wide, 12pt padding, 12pt gap. */
    get addPopoverStyle(): ViewStyle {
      return { width: FILTER_BAR_ADD_POPOVER_WIDTH, padding: 12, gap: 12 };
    },
    /** Add-filter popover body: 12pt gap, stretched. */
    get addBodyStyle(): ViewStyle {
      return { gap: 12, alignSelf: "stretch" };
    },
    /** Popover section: 6pt gap. */
    get sectionStyle(): ViewStyle {
      return { gap: 6, alignSelf: "stretch" };
    },
    /** Popover section title: 13pt/500 muted. */
    get sectionTitleStyle(): TextStyle {
      return { fontSize: m().text.sm, fontWeight: 500, color: toneColor("tone-ink-muted") };
    },
    /** Chip options wrap: 4pt gaps. */
    get optionWrapStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", gap: 4 };
    },
    /** Field / operator chip: `radii.sm`, 1pt edge, 8×4pt padding, 44pt min height on touch. */
    optionChipStyle(active: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        paddingVertical: 4,
        minHeight: touch() ? FILTER_BAR_TOUCH_TARGET : undefined,
        borderRadius: radiusSm(),
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor(active ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(active ? "tone-bg-selected" : "tone-bg-surface"),
        ...transition(),
      };
    },
    /** Idle option chip hover: `tone-bg-hover` wash. */
    optionChipHoverStyle(active: boolean): ViewStyle | undefined {
      return active ? undefined : { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Option chip label: 13pt/500 ink (active or hovered) or secondary. */
    optionChipTextStyle(active: boolean, hovered: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor(active || hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    /** Option list scroll viewport: capped at 160pt, shrinks in the popover. */
    get optionListStyle(): ViewStyle {
      return {
        alignSelf: "stretch",
        flexShrink: 1,
        minHeight: 0,
        maxHeight: FILTER_BAR_OPTION_LIST_MAX_HEIGHT,
      };
    },
    /** Option list content: 2pt gaps. */
    get optionListContentStyle(): ViewStyle {
      return { gap: 2 };
    },
    /** Option row: space-between, 8pt gap & sides, 6pt vertical padding, `radii.sm`, 44pt on touch. */
    get optionRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
        minHeight: touch() ? FILTER_BAR_TOUCH_TARGET : undefined,
        borderRadius: radiusSm(),
        ...transition(),
      };
    },
    /** Option row hover: `tone-bg-hover` wash. */
    get optionRowHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Option row leading group: dot + label, 6pt gap, shrinks. */
    get optionRowLeadingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1, minWidth: 0 };
    },
    /** Option row label: 14pt ink, single line. */
    get optionRowTextStyle(): TextStyle {
      return { fontSize: m().text.caption, fontWeight: 400, color: toneColor("tone-ink"), numberOfLines: 1 };
    },
    /** Selected check tint: ink. */
    get optionCheckTint(): string {
      return toneColor("tone-ink");
    },
    /** Text value row: 6pt gap, centred. */
    get inputRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    /** Flex wrapper for a ToneInput inside a row (`flexGrow: 1; minWidth: 0`). */
    get inputFlexStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Between-range stack: 8pt gap, stretched. */
    get betweenStackStyle(): ViewStyle {
      return { gap: 8, alignSelf: "stretch" };
    },
    /** Two equal range cells with 6pt gaps. */
    get betweenGridStyle(): ViewStyle {
      return {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        columnGap: 6,
        rowGap: 6,
        minWidth: 0,
      };
    },
    /** Grid cell ToneInput wrapper: shrinks. */
    get gridCellStyle(): ViewStyle {
      return { minWidth: 0 };
    },
    /** Inline edit popover card: at least 184pt wide, 8pt padding, 8pt gap. */
    get editPopoverStyle(): ViewStyle {
      return { minWidth: FILTER_BAR_EDIT_POPOVER_MIN_WIDTH, padding: 8, gap: 8 };
    },
    /** Edit popover body: 8pt gap, stretched. */
    get editBodyStyle(): ViewStyle {
      return { gap: 8, alignSelf: "stretch" };
    },
    /** Edit option list: 4pt gap for a multi list, 2pt for a single one. */
    editListStyle(multi: boolean): ViewStyle {
      return { gap: multi ? 4 : 2, alignSelf: "stretch" };
    },
    /** Edit between-range stack (same as the add one). */
    get editBetweenStackStyle(): ViewStyle {
      return { gap: 8, alignSelf: "stretch" };
    },
  };
}

export type FilterBarLook = ReturnType<typeof filterBarLook>;
