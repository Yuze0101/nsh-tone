/**
 * Context tray look: Tone UI's context-budget & provenance management tray
 * (`.tone-card` paper, 16pt continuous corners, 1pt `tone-border`,
 * `shadowCard`, clipped).
 *
 * Header: 16×14pt padding, 12pt gaps, 1pt `tone-border` bottom rule; a
 * space-between row with a 14pt muted `layers` glyph, a 14pt/600 ink title
 * ("Context Budget & Sources" / "上下文预算与来源" or the supplied title) and
 * a non-shrinking mono 13pt/600 tabular budget readout
 * `6.4k / 128k (5%)` tinted `tone-danger-ink` at ≥85%, `tone-warning-ink` at
 * ≥68%, else `tone-text-secondary`. An 8pt pill proportion bar on `muted`
 * fill holds category segments in order system (`chart-1`), file (`chart-4`
 * orange), history (`chart-2`), tool (`chart-7`). Below sits a sm segmented
 * filter (`All N` + present categories with a category dot and compact token
 * total).
 * List: 8pt horizontal / 4pt vertical padding, 288pt max height; rows are
 * space-between (10pt gap, 10pt corners, 8pt padding, `hover` fill, 0.5
 * opacity while disabled, 1pt `tone-border-subtle` dividers) with either a
 * checkbox (when `onToggleItem` is set; toggle label `Disable/Enable <label>`)
 * or an 8pt category bullet, a 6pt category dot + 14pt/500 ink label (struck
 * through while disabled) + optional 11pt muted pin + neutral "Low"/"低优"
 * badge + optional mono 13pt muted detail + a 96×4pt pill share bar scaled by
 * the item's rounded share (2–100%), and trailing mono 13pt/500 tabular
 * secondary tokens plus (when `onRemoveItem` is set and not pinned) a 24pt
 * ghost trash button (`danger-soft` / `danger-ink` on hover).
 * Empty filter result: centred 13pt muted message with 16pt vertical padding.
 * Footer (when `onCompact` or `onPrune`): 1pt `tone-border` top rule,
 * `subtle` fill, 16×10pt padding, wrapped space-between row with sm
 * secondary "Prune low-priority (N)" (`trash`) on the left and sm primary
 * "Compact context" (`scissors`, busy while `compacting`) on the right.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import { formatCompactTokens } from "./token-meter";

export type ToneContextItemCategory = "system" | "file" | "history" | "tool";
export type ToneContextFilter = "all" | ToneContextItemCategory;
export type ToneContextPriority = "high" | "normal" | "low";

export interface ToneContextItem {
  id: string;
  category: ToneContextItemCategory;
  label: string;
  detail?: string;
  tokens: number;
  enabled?: boolean;
  pinned?: boolean;
  priority?: ToneContextPriority;
}

export interface ToneContextTrayCopy {
  title: string;
  all: string;
  system: string;
  file: string;
  history: string;
  tool: string;
  filterAria: string;
  noItems: string;
  low: string;
  prune: string;
  compact: string;
  disable: string;
  enable: string;
  remove: string;
}

export interface ToneContextTraySummary {
  activeTokens: number;
  byCategory: Record<ToneContextItemCategory, number>;
  pct: number;
  lowPriorityCount: number;
}

export interface ToneContextTraySegment {
  category: ToneContextItemCategory;
  ratio: number;
  colorToken: string;
}

export interface ToneContextTrayFilterOption {
  value: ToneContextFilter;
  label: string;
  category?: ToneContextItemCategory;
}

export interface ContextTrayLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Ordered categories. */
export const CONTEXT_TRAY_CATEGORIES: ReadonlyArray<ToneContextItemCategory> = [
  "system",
  "file",
  "history",
  "tool",
];
/** Budget text horizontal padding (`px-4`). */
export const CONTEXT_TRAY_HEADER_PAD_X = 16;
/** Header vertical padding (`py-3.5`). */
export const CONTEXT_TRAY_HEADER_PAD_Y = 14;
/** Header section gap (`space-y-3`). */
export const CONTEXT_TRAY_HEADER_GAP = 12;
/** Header row gap (`gap-2`). */
export const CONTEXT_TRAY_HEADER_ROW_GAP = 8;
/** Header `layers` glyph size (`size={14}`). */
export const CONTEXT_TRAY_ICON_SIZE = 14;
/** Proportion bar height (`h-2`). */
export const CONTEXT_TRAY_BAR_HEIGHT = 8;
/** List horizontal padding (`px-2`). */
export const CONTEXT_TRAY_LIST_PAD_X = 8;
/** List vertical padding (`py-1`). */
export const CONTEXT_TRAY_LIST_PAD_Y = 4;
/** List max height (`max-h-72`). */
export const CONTEXT_TRAY_LIST_MAX_HEIGHT = 288;
/** Row horizontal padding (`px-2`). */
export const CONTEXT_TRAY_ROW_PAD_X = 8;
/** Row vertical padding (`py-2`). */
export const CONTEXT_TRAY_ROW_PAD_Y = 8;
/** Row inner gap (`gap-2.5`). */
export const CONTEXT_TRAY_ROW_GAP = 10;
/** Row corner radius (`rounded-md`). */
export const CONTEXT_TRAY_ROW_RADIUS = 10;
/** Checkbox top offset (`mt-0.5`). */
export const CONTEXT_TRAY_CHECK_OFFSET = 2;
/** Bullet size when no toggle (`h-2 w-2`). */
export const CONTEXT_TRAY_BULLET_SIZE = 8;
/** Bullet top offset (`mt-1.5`). */
export const CONTEXT_TRAY_BULLET_OFFSET = 6;
/** Category dot size (`h-1.5 w-1.5`). */
export const CONTEXT_TRAY_DOT_SIZE = 6;
/** Pin glyph size (`size={11}`). */
export const CONTEXT_TRAY_PIN_SIZE = 11;
/** Pin wrapper size. */
export const CONTEXT_TRAY_PIN_WRAP = 11;
/** Detail top margin (`mt-0.5`). */
export const CONTEXT_TRAY_DETAIL_GAP = 2;
/** Share bar top margin (`mt-1.5`). */
export const CONTEXT_TRAY_SHARE_GAP = 6;
/** Share bar width (`w-24`). */
export const CONTEXT_TRAY_SHARE_WIDTH = 96;
/** Share bar height (`h-1`). */
export const CONTEXT_TRAY_SHARE_HEIGHT = 4;
/** Minimum share percentage (Tone clamps at 2%). */
export const CONTEXT_TRAY_SHARE_MIN_PCT = 2;
/** Trailing group gap (`gap-1.5`). */
export const CONTEXT_TRAY_TOKEN_GAP = 6;
/** Remove button size (`h-6 w-6`). */
export const CONTEXT_TRAY_REMOVE_SIZE = 24;
/** Remove button radius (`rounded-sm`). */
export const CONTEXT_TRAY_REMOVE_RADIUS = 6;
/** Remove glyph size (`size={12}`). */
export const CONTEXT_TRAY_REMOVE_ICON_SIZE = 12;
/** Footer horizontal padding (`px-4`). */
export const CONTEXT_TRAY_FOOTER_PAD_X = 16;
/** Footer vertical padding (`py-2.5`). */
export const CONTEXT_TRAY_FOOTER_PAD_Y = 10;
/** Footer gap (`gap-2`). */
export const CONTEXT_TRAY_FOOTER_GAP = 8;
/** Empty-state vertical padding (`my-2` ≈ 8pt × 2). */
export const CONTEXT_TRAY_EMPTY_PAD_Y = 16;
/** Danger percentage threshold (`>= 85`). */
export const CONTEXT_TRAY_DANGER_PCT = 85;
/** Warning percentage threshold (`>= 68`). */
export const CONTEXT_TRAY_WARNING_PCT = 68;
/** Disabled row opacity (`opacity-50`). */
export const CONTEXT_TRAY_DISABLED_OPACITY = 0.5;

const CONTEXT_TRAY_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveContextTrayCopy(locale?: string): ToneContextTrayCopy {
  if (isChineseLocale(locale)) {
    return {
      title: "上下文预算与来源",
      all: "全部",
      system: "系统",
      file: "文件",
      history: "历史",
      tool: "工具",
      filterAria: "按上下文类别筛选",
      noItems: "当前分类暂无上下文条目",
      low: "低优",
      prune: "清理低优先级",
      compact: "压缩上下文",
      disable: "停用",
      enable: "启用",
      remove: "移除",
    };
  }
  return {
    title: "Context Budget & Sources",
    all: "All",
    system: "System",
    file: "File",
    history: "History",
    tool: "Tool",
    filterAria: "Filter context by category",
    noItems: "No context items in this category",
    low: "Low",
    prune: "Prune low-priority",
    compact: "Compact context",
    disable: "Disable",
    enable: "Enable",
    remove: "Remove",
  };
}

/** Tray title: explicit title else the localized default. */
export function resolveContextTrayTitle(title: string | undefined, locale?: string): string {
  return title ?? resolveContextTrayCopy(locale).title;
}

/** Localized category label. */
export function resolveContextCategoryLabel(
  category: ToneContextItemCategory,
  locale?: string,
): string {
  const copy = resolveContextTrayCopy(locale);
  switch (category) {
    case "system":
      return copy.system;
    case "file":
      return copy.file;
    case "history":
      return copy.history;
    default:
      return copy.tool;
  }
}

/** Token name for a category's colour swatch. */
export function contextTrayCategoryColorToken(category: ToneContextItemCategory): string {
  switch (category) {
    case "system":
      return "tone-chart-1";
    case "file":
      return "tone-chart-4";
    case "history":
      return "tone-chart-2";
    default:
      return "tone-chart-7";
  }
}

/** Resolved colour for a category's swatch / bar segment. */
export function contextTrayCategoryColor(category: ToneContextItemCategory): string {
  return toneColor(contextTrayCategoryColorToken(category));
}

/** Checkbox toggle accessible label: `Disable <label>` / `Enable <label>` (zh 停用 / 启用). */
export function contextTrayToggleLabel(label: string, enabled: boolean, locale?: string): string {
  const copy = resolveContextTrayCopy(locale);
  return `${enabled ? copy.disable : copy.enable} ${label}`;
}

/** Remove accessible label: `Remove <label>` / `移除 <label>`. */
export function contextTrayRemoveLabel(label: string, locale?: string): string {
  return `${resolveContextTrayCopy(locale).remove} ${label}`;
}

/** Prune button label: appends `(N)` when low-priority items exist. */
export function formatContextTrayPruneLabel(lowPriorityCount: number, locale?: string): string {
  const base = resolveContextTrayCopy(locale).prune;
  return lowPriorityCount > 0 ? `${base} (${lowPriorityCount})` : base;
}

/** Whether an item counts toward the budget (`enabled !== false`). */
export function isContextItemEnabled(item: Pick<ToneContextItem, "enabled">): boolean {
  return item.enabled !== false;
}

/** Budget summary: enabled token total, per-category totals, clamped percent and low-priority count. */
export function summarizeContextTray(
  items: ReadonlyArray<ToneContextItem>,
  maxTokens: number,
): ToneContextTraySummary {
  const byCategory: Record<ToneContextItemCategory, number> = {
    system: 0,
    file: 0,
    history: 0,
    tool: 0,
  };
  let activeTokens = 0;
  let lowPriorityCount = 0;
  for (const item of items) {
    if (!isContextItemEnabled(item)) continue;
    const tokens = Number.isFinite(item.tokens) ? item.tokens : 0;
    activeTokens += tokens;
    if (item.category in byCategory) byCategory[item.category] += tokens;
    if (item.priority === "low" && !item.pinned) lowPriorityCount += 1;
  }
  const denom = Number.isFinite(maxTokens) ? Math.max(1, maxTokens) : 1;
  const pct = Math.max(0, Math.min(100, Math.round((activeTokens / denom) * 100)));
  return { activeTokens, byCategory, pct, lowPriorityCount };
}

/** Budget readout text: `6.4k / 128k (5%)`. */
export function formatContextTrayBudget(activeTokens: number, maxTokens: number, pct: number): string {
  return `${formatCompactTokens(activeTokens)} / ${formatCompactTokens(maxTokens)} (${pct}%)`;
}

/** Budget text colour token from the clamped percent (`danger-ink` ≥85, `warning-ink` ≥68, else secondary). */
export function resolveContextTrayBudgetColorToken(pct: number): string {
  if (pct >= CONTEXT_TRAY_DANGER_PCT) return "tone-danger-ink";
  if (pct >= CONTEXT_TRAY_WARNING_PCT) return "tone-warning-ink";
  return "tone-ink-secondary";
}

/** Budget bar segments in order system, file, history, tool; ratios are each category's share of the window. */
export function resolveContextTraySegments(
  summary: ToneContextTraySummary,
  maxTokens: number,
): ToneContextTraySegment[] {
  const denom = Number.isFinite(maxTokens) ? Math.max(1, maxTokens) : 1;
  return CONTEXT_TRAY_CATEGORIES.map((category) => ({
    category,
    ratio: Math.max(0, Math.min(1, summary.byCategory[category] / denom)),
    colorToken: contextTrayCategoryColorToken(category),
  }));
}

/** Filtered item list: `all` returns every item, a category keeps matching items in order. */
export function resolveContextTrayVisibleItems(
  items: ReadonlyArray<ToneContextItem>,
  filter: ToneContextFilter,
): ToneContextItem[] {
  return filter === "all" ? [...items] : items.filter((item) => item.category === filter);
}

/** Segmented filter options: `All N` then each category present in `items` with its compact enabled total. */
export function resolveContextTrayFilterOptions(
  items: ReadonlyArray<ToneContextItem>,
  summary: ToneContextTraySummary,
  locale?: string,
): ToneContextTrayFilterOption[] {
  const copy = resolveContextTrayCopy(locale);
  const options: ToneContextTrayFilterOption[] = [
    { value: "all", label: `${copy.all} ${items.length}` },
  ];
  for (const category of CONTEXT_TRAY_CATEGORIES) {
    if (!items.some((item) => item.category === category)) continue;
    options.push({
      value: category,
      label: `${resolveContextCategoryLabel(category, locale)} ${formatCompactTokens(
        summary.byCategory[category],
      )}`,
      category,
    });
  }
  return options;
}

/** Item share bar percent: rounded share clamped to 2–100%. */
export function contextTrayItemSharePct(tokens: number, maxTokens: number): number {
  const denom = Number.isFinite(maxTokens) ? Math.max(1, maxTokens) : 1;
  const t = Number.isFinite(tokens) ? tokens : 0;
  return Math.min(100, Math.max(CONTEXT_TRAY_SHARE_MIN_PCT, Math.round((t / denom) * 100)));
}

/** Reactive context tray look. */
export function contextTrayLook(options: ContextTrayLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const radii = () => m().radii;

  return {
    /** `.tone-card` paper: card fill, 1pt border, 16pt continuous corners, shadowCard, clipping overflow. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
        ...extra(),
      };
    },
    get headerStyle(): ViewStyle {
      return {
        paddingHorizontal: CONTEXT_TRAY_HEADER_PAD_X,
        paddingVertical: CONTEXT_TRAY_HEADER_PAD_Y,
        gap: CONTEXT_TRAY_HEADER_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    get headerRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: CONTEXT_TRAY_HEADER_ROW_GAP,
      };
    },
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CONTEXT_TRAY_HEADER_ROW_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get iconWrapStyle(): ViewStyle {
      return {
        width: CONTEXT_TRAY_ICON_SIZE,
        height: CONTEXT_TRAY_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get iconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    budgetStyle(pct: number): TextStyle {
      return {
        fontFamily: CONTEXT_TRAY_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 600,
        fontVariant: ["tabular-nums"],
        color: toneColor(resolveContextTrayBudgetColorToken(pct)),
        flexShrink: 0,
      };
    },
    get barTrackStyle(): ViewStyle {
      return {
        flexDirection: "row",
        width: "100%",
        height: CONTEXT_TRAY_BAR_HEIGHT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    segmentStyle(category: ToneContextItemCategory): ViewStyle {
      return {
        height: "100%",
        backgroundColor: contextTrayCategoryColor(category),
        flexShrink: 0,
      };
    },
    segDotStyleFor(category: ToneContextItemCategory): ViewStyle {
      return {
        width: CONTEXT_TRAY_DOT_SIZE,
        height: CONTEXT_TRAY_DOT_SIZE,
        borderRadius: CONTEXT_TRAY_DOT_SIZE / 2,
        backgroundColor: contextTrayCategoryColor(category),
      };
    },
    get listStyle(): ViewStyle {
      return {
        maxHeight: CONTEXT_TRAY_LIST_MAX_HEIGHT,
        paddingHorizontal: CONTEXT_TRAY_LIST_PAD_X,
        paddingVertical: CONTEXT_TRAY_LIST_PAD_Y,
        width: "100%",
      };
    },
    itemRowStyle(hovered: boolean, enabled: boolean, first: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: CONTEXT_TRAY_ROW_GAP,
        borderRadius: radii().md,
        paddingHorizontal: CONTEXT_TRAY_ROW_PAD_X,
        paddingVertical: CONTEXT_TRAY_ROW_PAD_Y,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: toneColor("tone-border-subtle"),
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        opacity: enabled ? 1 : CONTEXT_TRAY_DISABLED_OPACITY,
        ...transitionStyle(axis, "background-color, opacity", { durationMs: micro }),
      };
    },
    get itemLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: CONTEXT_TRAY_ROW_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get checkboxWrapStyle(): ViewStyle {
      return { marginTop: CONTEXT_TRAY_CHECK_OFFSET, flexShrink: 0 };
    },
    bulletStyle(category: ToneContextItemCategory): ViewStyle {
      return {
        width: CONTEXT_TRAY_BULLET_SIZE,
        height: CONTEXT_TRAY_BULLET_SIZE,
        borderRadius: CONTEXT_TRAY_BULLET_SIZE / 2,
        marginTop: CONTEXT_TRAY_BULLET_OFFSET,
        backgroundColor: contextTrayCategoryColor(category),
        flexShrink: 0,
      };
    },
    get itemTextStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        flexDirection: "column",
      };
    },
    get itemTitleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
      };
    },
    categoryDotStyle(category: ToneContextItemCategory): ViewStyle {
      return {
        width: CONTEXT_TRAY_DOT_SIZE,
        height: CONTEXT_TRAY_DOT_SIZE,
        borderRadius: CONTEXT_TRAY_DOT_SIZE / 2,
        backgroundColor: contextTrayCategoryColor(category),
        flexShrink: 0,
      };
    },
    itemLabelStyle(disabled: boolean): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 500,
        color: toneColor("tone-ink"),
        textDecorationLine: disabled ? "line-through" : "none",
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get pinWrapStyle(): ViewStyle {
      return {
        width: CONTEXT_TRAY_PIN_WRAP,
        height: CONTEXT_TRAY_PIN_WRAP,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get pinTint(): string {
      return toneColor("tone-ink-muted");
    },
    get detailStyle(): TextStyle {
      return {
        fontFamily: CONTEXT_TRAY_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        marginTop: CONTEXT_TRAY_DETAIL_GAP,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get shareTrackStyle(): ViewStyle {
      return {
        marginTop: CONTEXT_TRAY_SHARE_GAP,
        width: CONTEXT_TRAY_SHARE_WIDTH,
        height: CONTEXT_TRAY_SHARE_HEIGHT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    shareFillStyle(category: ToneContextItemCategory, sharePct: number): ViewStyle {
      const ratio = Math.max(0, Math.min(1, sharePct / 100));
      return {
        width: "100%",
        height: "100%",
        borderRadius: 9999,
        backgroundColor: contextTrayCategoryColor(category),
        transform: `scaleX(${ratio})`,
        transformOrigin: "left center",
      };
    },
    get itemRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CONTEXT_TRAY_TOKEN_GAP,
        flexShrink: 0,
      };
    },
    get tokensStyle(): TextStyle {
      return {
        fontFamily: CONTEXT_TRAY_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-secondary"),
      };
    },
    removeButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: CONTEXT_TRAY_REMOVE_SIZE,
        height: CONTEXT_TRAY_REMOVE_SIZE,
        borderRadius: radii().sm,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: hovered ? toneColor("tone-danger-soft") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color, color", { durationMs: micro }),
      };
    },
    get removeFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    removeTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-danger-ink" : "tone-ink-faint");
    },
    get removeHitSlop(): number | undefined {
      return hitSlopFor(CONTEXT_TRAY_REMOVE_SIZE, axis);
    },
    get emptyWrapStyle(): ViewStyle {
      return { alignItems: "center", paddingVertical: CONTEXT_TRAY_EMPTY_PAD_Y };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    get footerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: CONTEXT_TRAY_FOOTER_GAP,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: CONTEXT_TRAY_FOOTER_PAD_X,
        paddingVertical: CONTEXT_TRAY_FOOTER_PAD_Y,
      };
    },
    get footerSpacerStyle(): ViewStyle {
      return { flexGrow: 1, minWidth: 1 };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
