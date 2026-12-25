/**
 * Mention input look and pure helpers for `ToneMentionInput`.
 *
 * Tone's mention composer is a raw textarea/input plus a portal glass
 * suggestion card at the caret. On NSH the field reuses `inputLook` (recessed
 * well, focus ring, invalid/disabled states) with a 16pt touch font and
 * compact desktop sizes, and the suggestion card is an `Overlay` anchored to
 * the input caret (`onCaretMove` page bounds) drawn with
 * `glassSurfaceLook("floating")`: 272pt wide (clamped to the viewport less
 * 16pt), `lg` corners, hairline separator header with the trigger glyph,
 * query or localized heading and an arrow/return hint, a scrollable listbox
 * capped to the room below/above the caret (224pt ideal, 88pt minimum, header
 * 34pt) and rows with a 44pt minimum on touch pointers.
 *
 * Active rows use the Tone hover fill; rows read 14pt caption labels at 500
 * weight, 13pt muted descriptions and 13pt muted meta; disabled rows dim to
 * 0.45. The inline error row is danger-ink 13pt medium with a 12pt alert
 * glyph (animated by `ToneCollapse`). Pure helpers mirror Tone's trigger
 * detection, filtering, insertion, active-index traversal and popup sizing.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS } from "../motion";
import { inputLook, type ToneFieldSize } from "./field";
import {
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";

export type { ToneFieldSize };

export type ToneMentionTrigger = "@" | "#" | "/" | (string & {});

/** Structural slice of a mention item the pure helpers read (UI adds JSX icon/avatar). */
export interface MentionFilterItem {
  id: string;
  label: string;
  value?: string;
  trigger?: ToneMentionTrigger;
  description?: string;
  group?: string;
  meta?: string;
  keywords?: ReadonlyArray<string>;
  disabled?: boolean;
}

export interface MentionActiveMatch {
  trigger: string;
  query: string;
  start: number;
  end: number;
}

export interface MentionInputLookOptions {
  size?: Live<ToneFieldSize | undefined>;
  multiline?: Live<boolean | undefined>;
  rows?: Live<number | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style merged over the outer wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the input. */
  inputStyle?: Live<InputStyle | undefined>;
}

export const MENTION_INPUT_TRIGGERS: ReadonlyArray<ToneMentionTrigger> = ["@", "#", "/"];
export const MENTION_INPUT_DEFAULT_ROWS = 3;
export const MENTION_INPUT_MAX_SUGGESTIONS = 8;
export const MENTION_INPUT_POPUP_WIDTH = 272;
export const MENTION_INPUT_POPUP_VIEWPORT_GAP = 16;
export const MENTION_INPUT_POPUP_OFFSET = 6;
export const MENTION_INPUT_POPUP_MARGIN = 8;
export const MENTION_INPUT_POPUP_MAX_LIST_HEIGHT = 224;
export const MENTION_INPUT_POPUP_MIN_LIST_HEIGHT = 88;
export const MENTION_INPUT_POPUP_HEADER_HEIGHT = 34;
export const MENTION_INPUT_POPUP_ENTER_SCALE = 0.96;
export const MENTION_INPUT_POPUP_EXIT_SCALE = 0.97;
export const MENTION_INPUT_POPUP_TRAVEL = 5;
export const MENTION_INPUT_POPUP_EXIT_TRAVEL = 3;
export const MENTION_INPUT_POPUP_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const MENTION_INPUT_POPUP_REDUCED_MS = 120;
export const MENTION_INPUT_POPUP_SPRING = TONE_SPRINGS.snappy ?? {
  stiffness: 520,
  damping: 38,
  mass: 0.9,
};
export const MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH = 44;

const MENTION_BOUNDARIES = new Set([
  " ",
  "\n",
  "\r",
  "\t",
  "(",
  "[",
  "{",
  "（",
  "，",
  "、",
  "。",
  "；",
  "：",
  "「",
  "『",
]);

/** Whether the character before a trigger permits a mention token (start, space or opening bracket/punctuation). */
export function isMentionBoundary(prev: string | undefined): boolean {
  return prev === undefined || MENTION_BOUNDARIES.has(prev);
}

/**
 * Finds the active mention token ending at `caret`: scans back within the
 * current line until whitespace, then matches a configured trigger whose
 * previous character is a valid boundary. Mirrors Tone's
 * `detectMentionTriggerMatch`.
 */
export function detectMentionTriggerMatch(
  text: string,
  caret: number,
  triggers: ReadonlyArray<string>
): MentionActiveMatch | null {
  if (caret <= 0 || triggers.length === 0) return null;
  const capped = Math.min(Math.max(0, caret), text.length);
  const before = text.slice(0, capped);
  for (let i = before.length - 1; i >= 0; i -= 1) {
    const ch = before[i]!;
    if (ch === " " || ch === "\n" || ch === "\r" || ch === "\t") return null;
    if (triggers.includes(ch)) {
      const prev = i > 0 ? before[i - 1] : undefined;
      if (!isMentionBoundary(prev)) return null;
      return { trigger: ch, query: before.slice(i + 1), start: i, end: capped };
    }
  }
  return null;
}

/** Filters a static mention pool by trigger, query (label/value/description/keywords) and cap. */
export function filterMentionItems<T extends MentionFilterItem>(
  items: ReadonlyArray<T>,
  trigger: string,
  query: string,
  maxSuggestions: number = MENTION_INPUT_MAX_SUGGESTIONS
): T[] {
  const cap =
    typeof maxSuggestions === "number" && Number.isFinite(maxSuggestions)
      ? Math.max(0, Math.floor(maxSuggestions))
      : MENTION_INPUT_MAX_SUGGESTIONS;
  const q = query.trim().toLowerCase();
  return items
    .filter((item) => {
      if (item.trigger && item.trigger !== trigger) return false;
      if (!q) return true;
      if (item.label.toLowerCase().includes(q)) return true;
      if (item.value?.toLowerCase().includes(q)) return true;
      if (item.description?.toLowerCase().includes(q)) return true;
      if (item.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
      return false;
    })
    .slice(0, cap);
}

/** Dynamic provider results are taken as given and capped by `maxSuggestions`. */
export function capMentionItems<T>(
  items: ReadonlyArray<T>,
  maxSuggestions: number = MENTION_INPUT_MAX_SUGGESTIONS
): T[] {
  const cap =
    typeof maxSuggestions === "number" && Number.isFinite(maxSuggestions)
      ? Math.max(0, Math.floor(maxSuggestions))
      : MENTION_INPUT_MAX_SUGGESTIONS;
  return items.slice(0, cap);
}

/** The inserted token: custom formatter, else `` `${trigger}${value ?? label} ` ``. */
export function formatMentionInsertText<T extends Pick<MentionFilterItem, "label" | "value">>(
  item: T,
  trigger: string,
  formatInsert?: (item: T, trigger: string) => string
): string {
  if (formatInsert) return formatInsert(item, trigger);
  return `${trigger}${item.value ?? item.label} `;
}

/** Caret after a single edit, used until NSH reports the input's real selection. */
export function nextMentionCaret(prev: string, next: string, oldCaret: number): number {
  if (next === prev) return Math.min(Math.max(0, oldCaret), next.length);
  let prefix = 0;
  const maxPrefix = Math.min(prev.length, next.length);
  while (prefix < maxPrefix && prev.charCodeAt(prefix) === next.charCodeAt(prefix)) prefix += 1;
  let suffix = 0;
  const maxSuffix = Math.min(prev.length, next.length) - prefix;
  while (
    suffix < maxSuffix &&
    prev.charCodeAt(prev.length - 1 - suffix) === next.charCodeAt(next.length - 1 - suffix)
  ) {
    suffix += 1;
  }
  const oldEnd = prev.length - suffix;
  if (oldCaret >= prefix && oldCaret <= oldEnd) {
    return prefix + Math.max(0, next.length - prefix - suffix);
  }
  return next.length;
}

/** Replaces the active token with `insertedText`, returning the next text and caret. */
export function applyMentionText(
  text: string,
  match: Pick<MentionActiveMatch, "start" | "end">,
  insertedText: string
): { value: string; caret: number } {
  const start = Math.min(Math.max(0, match.start), text.length);
  const end = Math.min(Math.max(start, match.end), text.length);
  const value = `${text.slice(0, start)}${insertedText}${text.slice(end)}`;
  return { value, caret: start + insertedText.length };
}

/**
 * Moves the active suggestion by `delta`, wrapping and skipping disabled
 * rows (mirrors Tone's `moveActive`; `-1` when the list is empty or every row
 * is disabled).
 */
export function nextMentionActiveIndex<T extends { disabled?: boolean }>(
  currentIndex: number,
  items: ReadonlyArray<T>,
  delta: number
): number {
  if (items.length === 0) return -1;
  let next = currentIndex < 0 ? 0 : Math.min(Math.max(0, currentIndex), items.length - 1);
  for (let step = 0; step < items.length; step += 1) {
    next = (next + delta + items.length) % items.length;
    if (!items[next]?.disabled) return next;
  }
  return currentIndex;
}

/** Clamps the highlighted index into the current list (`-1` when empty). */
export function safeMentionActiveIndex(currentIndex: number, length: number): number {
  if (length <= 0) return -1;
  return Math.min(Math.max(0, currentIndex), length - 1);
}

/** No-match copy: custom label, else localized Tone default. */
export function resolveMentionEmptyLabel(locale?: string, emptyLabel?: string): string {
  if (emptyLabel !== undefined) return emptyLabel;
  return (locale ?? "en").trim().toLowerCase().startsWith("zh") ? "无匹配建议" : "No matches";
}

/** Placeholder copy: custom text, else localized Tone default. */
export function resolveMentionPlaceholder(locale?: string, placeholder?: string): string {
  if (placeholder !== undefined) return placeholder;
  return (locale ?? "en").trim().toLowerCase().startsWith("zh")
    ? "输入内容，键入 @ 提及成员、# 关联话题或 / 执行命令..."
    : "Type @ to mention, # for tags, or / for commands...";
}

/** Popup heading: the query while typing, else the localized "Suggestions" label. */
export function resolveMentionHeaderLabel(query: string, locale?: string): string {
  if (query) return query;
  return (locale ?? "en").trim().toLowerCase().startsWith("zh") ? "选择联想项" : "Suggestions";
}

/** Accessible name of the suggestion listbox. */
export function resolveMentionListboxLabel(locale?: string): string {
  return (locale ?? "en").trim().toLowerCase().startsWith("zh") ? "提及建议列表" : "Mention suggestions";
}

/** List height for the room `availableHeight` on the chosen side (88..224pt less the 34pt header). */
export function resolveMentionPopupListHeight(availableHeight: number): number {
  const avail = Number.isFinite(availableHeight) ? Math.max(96, availableHeight) : 224 + MENTION_INPUT_POPUP_HEADER_HEIGHT;
  return Math.round(
    Math.min(
      MENTION_INPUT_POPUP_MAX_LIST_HEIGHT,
      Math.max(MENTION_INPUT_POPUP_MIN_LIST_HEIGHT, avail - MENTION_INPUT_POPUP_HEADER_HEIGHT)
    )
  );
}

/** Popup width: 272pt clamped to the viewport less 16pt. */
export function resolveMentionPopupWidth(viewportWidth: number): number {
  if (!(viewportWidth > 0)) return MENTION_INPUT_POPUP_WIDTH;
  return Math.min(
    MENTION_INPUT_POPUP_WIDTH,
    Math.max(0, viewportWidth - MENTION_INPUT_POPUP_VIEWPORT_GAP)
  );
}

/** Error text row look (13pt danger-ink medium). */
export function mentionInputErrorTextStyle(): TextStyle {
  const axis = useLookAxis();
  const sm = axis.metrics().text.sm;
  return {
    fontSize: sm,
    fontWeight: 500,
    color: toneColor("tone-danger-ink"),
    lineHeight: sm * 1.4,
  };
}

/** Mention input look: field well, suggestion glass card, rows and error row. */
export function mentionInputLook(options: MentionInputLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = (): ToneFieldSize => read(options.size) ?? "md";
  const multiline = (): boolean => read(options.multiline) ?? true;
  const rows = (): number => {
    const n = read(options.rows);
    return typeof n === "number" && Number.isFinite(n) && n >= 1 ? Math.floor(n) : MENTION_INPUT_DEFAULT_ROWS;
  };
  const fontFor = (s: ToneFieldSize): number =>
    axis.pointer ? 16 : s === "sm" ? m().text.sm : s === "lg" ? m().text.base : m().text.caption;
  const lineHeightFor = (): number => fontFor(size()) * 1.45;
  const multilineMinHeight = (): number => Math.ceil(rows() * lineHeightFor() + 16);
  const padX = (): number => (size() === "sm" ? 12 : 14);

  const sharedInput = {
    size: options.size,
    invalid: options.invalid,
    disabled: options.disabled,
    startPad: padX,
    endPad: padX,
  };
  const single = inputLook({ ...sharedInput, multiline: false });
  const multi = inputLook({
    ...sharedInput,
    multiline: true,
    verticalPad: () => 8,
    minHeight: multilineMinHeight,
  });
  const activeInputLook = () => (multiline() ? multi : single);

  return {
    axis,
    /** Outer wrapper around the input, overlay and error row. */
    wrapperStyle: (): ViewStyle => ({
      position: "relative",
      minWidth: 0,
      width: "100%",
      ...(read(options.style) ?? {}),
    }),
    /** Input well style (16pt on touch, 13/14/15pt desktop; multiline min height from rows). */
    inputStyle: (): InputStyle => {
      const base = activeInputLook().style;
      const out: InputStyle = {
        ...base,
        fontSize: fontFor(size()),
        ...(multiline() ? { lineHeight: lineHeightFor() } : {}),
        ...(read(options.inputStyle) ?? {}),
      };
      return out;
    },
    hoverStyle: (): ViewStyle | undefined => activeInputLook().hoverStyle,
    focusStyle: (): ViewStyle => activeInputLook().focusStyle,
    disabledStyle: (): ViewStyle => activeInputLook().disabledStyle,
    iconTint: (): string => toneColor("tone-ink-muted"),
    /** Floating suggestion card: glass floating surface, 1pt edge, lg corners, clipped. */
    popupStyle: (width: number = MENTION_INPUT_POPUP_WIDTH): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      width,
      maxWidth: "100%",
      borderWidth: 1,
      borderRadius: m().radii.lg,
      overflow: "hidden",
    }),
    headerStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      paddingHorizontal: 10,
      paddingVertical: 6,
      minHeight: MENTION_INPUT_POPUP_HEADER_HEIGHT,
      borderBottomWidth: 1,
      borderBottomColor: toneColor("tone-border-subtle"),
    }),
    headerLeftStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexShrink: 1,
      minWidth: 0,
    }),
    triggerGlyphStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      fontWeight: 600,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.3,
    }),
    headerLabelStyle: (): TextStyle => ({
      fontSize: m().text.sm,
      fontWeight: 500,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.35,
      numberOfLines: 1,
    }),
    headerHintStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.xs * 1.35,
      fontVariant: ["tabular-nums"],
    }),
    listScrollStyle: (maxHeight: number): ViewStyle => ({ maxHeight }),
    listContentStyle: (): ViewStyle => ({
      padding: 4,
      gap: 2,
    }),
    emptyWrapStyle: (): ViewStyle => ({
      paddingVertical: 20,
      paddingHorizontal: 8,
      alignItems: "center",
    }),
    emptyTextStyle: (): TextStyle => ({
      fontSize: m().text.sm,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.4,
    }),
    groupHeaderStyle: (): TextStyle => ({
      fontSize: m().text.sm,
      fontWeight: 500,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.4,
      paddingHorizontal: 8,
      paddingTop: 6,
      paddingBottom: 2,
    }),
    optionStyle: (highlighted: boolean, disabled: boolean): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      borderRadius: m().radii.md,
      paddingHorizontal: 8,
      paddingVertical: 6,
      minHeight: axis.pointer ? MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH : undefined,
      backgroundColor: highlighted && !disabled ? toneColor("tone-bg-hover") : undefined,
      opacity: disabled ? 0.45 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      ...transitionStyle(axis, "background-color, opacity", {
        durationMs: TONE_DURATIONS.instant ?? 75,
      }),
    }),
    optionLeftStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      flexShrink: 1,
      minWidth: 0,
    }),
    optionIconStyle: (): ViewStyle => ({
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
    }),
    optionAvatarStyle: (): ViewStyle => ({
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
    }),
    optionBodyStyle: (): ViewStyle => ({
      flexShrink: 1,
      minWidth: 0,
    }),
    optionLabelStyle: (): TextStyle => ({
      fontSize: m().text.caption,
      fontWeight: 500,
      color: toneColor("tone-ink"),
      lineHeight: m().text.caption * 1.35,
      numberOfLines: 1,
    }),
    optionDescriptionStyle: (): TextStyle => ({
      fontSize: m().text.sm,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.35,
      numberOfLines: 1,
    }),
    optionMetaStyle: (): TextStyle => ({
      fontSize: m().text.sm,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.sm * 1.35,
      flexShrink: 0,
      numberOfLines: 1,
    }),
    errorRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingTop: 4,
    }),
    errorTextStyle: (): TextStyle => mentionInputErrorTextStyle(),
    errorIconTint: (): string => toneColor("tone-danger-ink"),
    /** Motion presets and distances used by the popup channel animation. */
    popupMotion: {
      spring: MENTION_INPUT_POPUP_SPRING,
      enterScale: MENTION_INPUT_POPUP_ENTER_SCALE,
      exitScale: MENTION_INPUT_POPUP_EXIT_SCALE,
      travel: MENTION_INPUT_POPUP_TRAVEL,
      exitTravel: MENTION_INPUT_POPUP_EXIT_TRAVEL,
      exitMs: MENTION_INPUT_POPUP_EXIT_MS,
      reducedMs: MENTION_INPUT_POPUP_REDUCED_MS,
    },
    exitEasingPoints: TONE_EASINGS.exit!.points,
    outEasingPoints: TONE_EASINGS.out!.points,
  };
}
