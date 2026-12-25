/**
 * Model switcher look and pure model-list helpers: Tone's AI model selector
 * trigger, grouped option listbox, inline search field, parameter tuning block
 * and empty state.
 *
 * Trigger: secondary Tone button content (13/14pt/500 ink label, neutral
 * badge, 13pt faint chevron rotating 180° over 160ms). Popup: 288pt floating
 * paper (1pt border, 10pt continuous corners, popover shadow, 8pt padding and
 * gap; shrinks to the window minus 16pt). Search: sm recessed Tone well with
 * a 12pt faint search glyph and a 24pt clear button. Listbox: 240pt max-height
 * scroll with 10pt-centered groups — 13pt/500 muted headings (4/2pt vertical,
 * 8pt horizontal padding) and 10pt rounded rows (8/6pt padding, 44pt minimum
 * on touch): 14pt/500 ink label with neutral badge, 13pt muted single-line
 * description, right-aligned mono tabular 13pt muted context window and a
 * 13pt ink check when selected. Selected rows use `tone-bg-selected`,
 * keyboard-active/hover rows `tone-bg-hover` with ink, disabled rows dim to
 * 45%. Parameters sit below a 1pt `tone-border-subtle` top divider with 10pt
 * padding and gap. Empty copy is centered 13pt muted.
 */
import { windowSize, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { inputLook } from "./field";
import { TONE_DURATIONS } from "../motion";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneModelSwitcherSize = "sm" | "md";

export interface ToneModelOption {
  /** Stable value passed to `onValueChange` and matched against `value`. */
  value: string;
  /** Visible model name (also the trigger label when active). */
  label: string;
  /** Group heading; falls back to `provider`, then to an unheaded group. */
  group?: string;
  /** Provider name used as the group heading when `group` is absent. */
  provider?: string;
  /** Optional one-line muted description under the label. */
  description?: string;
  /** Optional right-aligned mono context-window label (e.g. "200K"). */
  contextWindow?: string;
  /** Optional trailing neutral badge shown in the trigger and row. */
  badge?: string;
  /** Disabled model: dimmed 45%, skipped by keyboard navigation. */
  disabled?: boolean;
}

export interface ToneModelParams {
  /** Sampling temperature (0–2, rounded to one decimal; default shown 0.7). */
  temperature?: number;
  /** Extended / deep reasoning toggle. */
  reasoning?: boolean;
}

export interface ToneModelGroup {
  /** Group heading; empty string when the models have neither group nor provider. */
  name: string;
  /** Options belonging to the group, in input order. */
  items: ToneModelOption[];
}

/** Case-insensitive filter over label, value, group, provider and description. */
export function filterModelOptions(
  models: ReadonlyArray<ToneModelOption>,
  query: string,
): ToneModelOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...models];
  return models.filter(
    (m) =>
      m.label.toLowerCase().includes(q) ||
      m.value.toLowerCase().includes(q) ||
      (m.group ?? "").toLowerCase().includes(q) ||
      (m.provider ?? "").toLowerCase().includes(q) ||
      (m.description ?? "").toLowerCase().includes(q),
  );
}

/** Groups options by `group ?? provider ?? ""`, preserving first-seen order. */
export function groupModelOptions(models: ReadonlyArray<ToneModelOption>): ToneModelGroup[] {
  const map = new Map<string, ToneModelOption[]>();
  for (const item of models) {
    const key = item.group ?? item.provider ?? "";
    const bucket = map.get(key);
    if (bucket) bucket.push(item);
    else map.set(key, [item]);
  }
  return Array.from(map.entries()).map(([name, items]) => ({ name, items }));
}

/** Flattens grouped options back into their visual (listbox) order. */
export function flattenModelGroups(groups: ReadonlyArray<ToneModelGroup>): ToneModelOption[] {
  return groups.flatMap((group) => group.items);
}

/** Whether the search field is enabled (explicit `searchable`, else more than 5 models). */
export function isModelSwitcherSearchable(
  models: ReadonlyArray<ToneModelOption>,
  searchable?: boolean,
): boolean {
  return searchable ?? models.length > 5;
}

/** Whether the parameter block is shown (`showParams` defaults to `onParamsChange` being given). */
export function shouldShowModelParams(
  showParams: boolean | undefined,
  onParamsChange: ((next: ToneModelParams) => void) | undefined,
): boolean {
  return Boolean(onParamsChange) && (showParams ?? true);
}

/** Localized empty copy: explicit override, "No models available" for an empty list, else "No matching models". */
export function resolveModelEmptyMessage(
  modelsCount: number,
  zh: boolean,
  emptyMessage?: string,
): string {
  if (emptyMessage !== undefined) return emptyMessage;
  if (modelsCount === 0) return zh ? "暂无可用模型" : "No models available";
  return zh ? "无匹配模型" : "No matching models";
}

/** Clamps a slider temperature to 0–2 and rounds it to one decimal (non-finite → 0.7). */
export function normalizeModelTemperature(value: number): number {
  if (!Number.isFinite(value)) return 0.7;
  return Number(Math.min(2, Math.max(0, value)).toFixed(1));
}

/** Next params with the temperature updated from the slider value. */
export function withModelTemperature(
  params: ToneModelParams | undefined,
  value: number,
): ToneModelParams {
  return { ...(params ?? {}), temperature: normalizeModelTemperature(value) };
}

/** Next params with the reasoning toggle updated. */
export function withModelReasoning(
  params: ToneModelParams | undefined,
  reasoning: boolean,
): ToneModelParams {
  return { ...(params ?? {}), reasoning };
}

export interface ModelSwitcherLookOptions {
  size?: Live<ToneModelSwitcherSize | undefined>;
  open?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  hasQuery?: Live<boolean | undefined>;
  /** Extra trigger style (over the secondary button layout). */
  style?: Live<ViewStyle | undefined>;
}

export function modelSwitcherLook(options: ModelSwitcherLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = () => read(options.size, "md") ?? "md";
  const open = () => !!read(options.open);
  const disabled = () => !!read(options.disabled);
  const control = TONE_DURATIONS.control ?? 160;
  const searchLook = inputLook({
    size: "sm",
    startPad: 30,
    endPad: () => (read(options.hasQuery) ? 36 : 12),
  });

  return {
    /** Whether the current axis is touch-first (44pt minimum option rows). */
    get touch(): boolean {
      return !axis.pointer;
    },
    /** Secondary button layout overrides: hugging content up to 100%, space between, 6pt gap. */
    get triggerStyle(): ViewStyle {
      return {
        maxWidth: "100%",
        justifyContent: "space-between",
        gap: 6,
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    get triggerInnerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get triggerContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    triggerLabelStyle(s: ToneModelSwitcherSize): TextStyle {
      const metrics = m();
      const fontSize = s === "sm" ? metrics.text.sm : metrics.text.caption;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: Math.round(fontSize * 1.5 * 100) / 100,
        color: toneColor(disabled() ? "tone-ink-disabled" : "tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get triggerBadgeStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    chevronStyle(isOpen: boolean): ViewStyle {
      return {
        width: 13,
        height: 13,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: control }),
      } as ViewStyle;
    },
    /** Popover paper: 288pt (capped to the window minus 16pt), 8pt padding and gap. */
    popupStyle(): ViewStyle {
      const metrics = m();
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        padding: 8,
        gap: 8,
        width: Math.min(288, Math.max(200, windowSize().width - 16)),
        boxShadow: toneFinishes().elevation.shadowPopover,
        transitionProperty: "opacity, transform",
        transitionDuration: control,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      } as ViewStyle;
    },
    get panelStyle(): ViewStyle {
      return { flexDirection: "column", gap: 8, width: "100%", minWidth: 0 };
    },
    get searchWrapStyle(): ViewStyle {
      return { position: "relative", width: "100%", minWidth: 0 };
    },
    get searchIconWrapStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 10,
        top: 0,
        bottom: 0,
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 2,
      };
    },
    get searchClearWrapStyle(): ViewStyle {
      return {
        position: "absolute",
        right: 6,
        top: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        zIndex: 2,
      };
    },
    get searchInputStyle(): InputStyle {
      return searchLook.style;
    },
    get searchHoverStyle(): ViewStyle | undefined {
      return searchLook.hoverStyle;
    },
    get searchFocusStyle(): ViewStyle {
      return searchLook.focusStyle;
    },
    get searchDisabledStyle(): ViewStyle {
      return searchLook.disabledStyle;
    },
    get listboxStyle(): ViewStyle {
      return { width: "100%", minWidth: 0 };
    },
    listScrollStyle(maxHeight = 240): ViewStyle {
      return { maxHeight, width: "100%" };
    },
    get listContentStyle(): ViewStyle {
      return { flexDirection: "column", gap: 8 };
    },
    get groupStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2, width: "100%" };
    },
    get groupHeadingStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: Math.round(fontSize * 1.5 * 100) / 100,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        paddingHorizontal: 8,
        paddingTop: 4,
        paddingBottom: 2,
      };
    },
    optionStyle(state: {
      selected: boolean;
      active: boolean;
      disabled: boolean;
      touch: boolean;
    }): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: state.touch ? "center" : "flex-start",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
        ...(state.touch ? { minHeight: 44 } : {}),
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        backgroundColor: state.selected
          ? toneColor("tone-bg-selected")
          : state.active
            ? toneColor("tone-bg-hover")
            : "transparent",
        opacity: state.disabled ? 0.45 : 1,
        ...transitionStyle(axis, "background-color, opacity"),
      } as ViewStyle;
    },
    optionHoverStyle(selected: boolean, disabledRow: boolean): ViewStyle | undefined {
      if (disabledRow) return undefined;
      return {
        backgroundColor: toneColor(selected ? "tone-bg-selected" : "tone-bg-hover"),
      };
    },
    get optionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get optionContentStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0, flexDirection: "column" };
    },
    get optionLabelRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 };
    },
    get optionLabelStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: Math.round(fontSize * 1.5 * 100) / 100,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get optionBadgeStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    get optionDescriptionStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        marginTop: 2,
        fontSize,
        fontWeight: 400,
        lineHeight: Math.round(fontSize * 1.5 * 100) / 100,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get optionTrailingStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
        paddingTop: 2,
      };
    },
    get optionContextStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 400,
        lineHeight: Math.round(fontSize * 1.5 * 100) / 100,
        color: toneColor("tone-ink-muted"),
        fontFamily: MONO_FONT,
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    get emptyStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        paddingVertical: 16,
        width: "100%",
      };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    get paramsStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 10,
        width: "100%",
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: 10,
      };
    },
  };
}
