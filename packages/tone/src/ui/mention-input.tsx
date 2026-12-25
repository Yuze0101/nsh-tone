/**
 * ToneMentionInput — Tone UI's caret-anchored mention/autocomplete input on
 * NSH `nsh/base` Input (`combobox`) + `Overlay`.
 *
 * Types `@`, `#`, `/` or custom triggers at a word boundary before the
 * caret and opens a floating glass suggestion card anchored to the input
 * caret (`onCaretMove` pageBounds via NSH `Overlay`, flipping to the side
 * with room). Suggestion rows come from a static `items` pool filtered by
 * trigger and query (label / value / description / keywords) or a dynamic
 * `getItems(trigger, query)` provider, capped by `maxSuggestions`; grouped
 * headers precede each group, and rows render optional avatar / icon,
 * label, description and meta.
 *
 * Picking an item (pointer press, ArrowUp/Down + Enter or Tab while the
 * listbox has rows) replaces the active `trigger + query` span with
 * `formatInsert` or `` `${trigger}${item.value ?? item.label} ` ``, restores
 * the caret after the insertion and reports a `ToneMentionSelection`.
 * Escape or a press outside closes the card; IME composition suspends
 * trigger detection. Single-line Enter submits (no newline); multiline
 * Enter inserts a newline and Cmd/Ctrl+Enter submits — both skip submission
 * while the suggestion card is open. Keys are bound through NSH `keymap`
 * with `forFocus: true` while the input has focus so the platform consumes
 * them before the field edits. The card animates with `createMotion`
 * channels on the Tone snappy spring and the 110ms exit transition (reduced
 * fades 120ms, instant cuts). Integrates with `ToneFieldContext`,
 * `ToneFieldsetContext` and `ToneFormContext` / `useToneFormValue`.
 */
import {
  cleanup,
  createMotion,
  Easing,
  effect,
  keymap,
  Scroll,
  signal,
  Text,
  untracked,
  View,
  locale as nshLocale,
  Overlay,
  windowSize,
  type InputRef,
  type JSX,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Input } from "nsh/base";
import {
  applyMentionText,
  capMentionItems,
  detectMentionTriggerMatch,
  filterMentionItems,
  formatMentionInsertText,
  MENTION_INPUT_DEFAULT_ROWS,
  MENTION_INPUT_MAX_SUGGESTIONS,
  MENTION_INPUT_POPUP_EXIT_TRAVEL,
  MENTION_INPUT_POPUP_MAX_LIST_HEIGHT,
  MENTION_INPUT_POPUP_OFFSET,
  MENTION_INPUT_POPUP_MARGIN,
  MENTION_INPUT_POPUP_HEADER_HEIGHT,
  mentionInputLook,
  MENTION_INPUT_TRIGGERS,
  nextMentionActiveIndex,
  nextMentionCaret,
  read,
  resolveMentionEmptyLabel,
  resolveMentionHeaderLabel,
  resolveMentionListboxLabel,
  resolveMentionPlaceholder,
  resolveMentionPopupListHeight,
  resolveMentionPopupWidth,
  safeMentionActiveIndex,
  type Live,
  type MentionActiveMatch,
  type ToneFieldSize,
  type ToneMentionTrigger,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
} from "./form-context";
import { ToneCollapse } from "./presence";

export type { ToneMentionTrigger };

export interface ToneMentionItem {
  id: string;
  label: string;
  /** Inserted token text (defaults to `label`). */
  value?: string;
  /** Restrict item to a specific trigger character (omit to appear for all triggers). */
  trigger?: ToneMentionTrigger;
  description?: string;
  group?: string;
  meta?: string;
  /** Row glyph (JSX, or a ToneIconName string rendered at 14pt muted). */
  icon?: JSX.Element | ToneIconName;
  avatar?: JSX.Element;
  keywords?: ReadonlyArray<string>;
  disabled?: boolean;
}

export interface ToneMentionSelection {
  item: ToneMentionItem;
  trigger: string;
  query: string;
  insertedText: string;
  start: number;
  end: number;
}

export interface ToneMentionInputProps {
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text value. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Static mention suggestion pool (filtered by active trigger & query). */
  items?: ReadonlyArray<ToneMentionItem>;
  /** Dynamic suggestion provider (takes precedence over `items` when supplied). */
  getItems?: (trigger: string, query: string) => ReadonlyArray<ToneMentionItem>;
  /** Active trigger characters (default `["@", "#", "/"]`). */
  triggers?: ReadonlyArray<ToneMentionTrigger>;
  /** Custom formatter for inserted text (default `` `${trigger}${item.value ?? item.label} ` ``). */
  formatInsert?: (item: ToneMentionItem, trigger: string) => string;
  /** Invoked whenever the user picks a mention item from the overlay glass popup. */
  onSelectMention?: (selection: ToneMentionSelection) => void;
  /** Invoked on Enter (single-line) or Cmd/Ctrl+Enter (multiline) when popup is closed. */
  onSubmit?: (value: string) => void;
  /** Multi-line textarea (default `true`) or single-line input (`false`). */
  multiline?: boolean;
  size?: ToneFieldSize;
  rows?: number;
  maxSuggestions?: number;
  placeholder?: string;
  emptyLabel?: string;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string | boolean | null;
  id?: string;
  name?: string;
  locale?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
  "aria-required"?: boolean | "true" | "false";
  className?: string;
  inputClassName?: string;
  /** NSH alias for `className` (outer wrapper). */
  class?: string;
  /** NSH alias for `inputClassName`. */
  inputClass?: string;
  /** Extra style merged over the outer wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Alias of `style` merged after it. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the input. */
  inputStyle?: Live<import("nsh").InputStyle | undefined>;
  /** Reader name override (NSH spelling / alias of `aria-label`). */
  accessibilityLabel?: string | null;
  ariaLabel?: string | null;
  /** Reader description fallback (NSH addition). */
  accessibilityDescription?: string | null;
  /** `testID` on the Input; popup `${testID}-popup`, listbox `-listbox`, header `-header` (`-header-glyph`, `-header-label`, `-header-hint`), option `-option-${item.id}`, group `-group-${index}`, empty `-empty`, error `-error`, wrapper `-wrap`. */
  testID?: string;
}

interface MentionBounds {
  origin: { x: number; y: number };
  size: { width: number; height: number };
}

type MentionPlacement = "top" | "bottom" | "left" | "right";

type MentionDisplayRow =
  | { kind: "group"; key: string; label: string }
  | { kind: "option"; key: string; item: ToneMentionItem; index: number };

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function clampCaret(pos: number, length: number): number {
  if (!Number.isFinite(pos)) return length;
  return Math.min(Math.max(0, Math.floor(pos)), length);
}

export function ToneMentionInput(props: ToneMentionInputProps) {
  const form = ToneFormContext();
  const field = ToneFieldContext();
  const fieldset = ToneFieldsetContext();
  const uncontrolled = signal(props.defaultValue ?? "");
  const composing = signal(false);
  const focused = signal(false);
  const caretPos = signal((props.value ?? props.defaultValue ?? "").length);
  const caretBounds = signal<MentionBounds | null>(null);
  const match = signal<MentionActiveMatch | null>(null);
  const lastMatch = signal<MentionActiveMatch | null>(null);
  const activeIdx = signal(0);
  const placement = signal<MentionPlacement>("bottom");
  const availableHeight = signal(0);
  const popupMounted = signal(false);
  const lastError = signal<string | undefined>(undefined);
  const popMotion = createMotion();
  let alive = true;
  let popRun = 0;
  let inputRef: InputRef | undefined;
  let wrapperRef: ViewRef | undefined;
  let popupUnbinds: Array<() => void> = [];
  let unbindModEnter: (() => void) | undefined;

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedId = () => props.id ?? field?.controlId;
  const resolvedName = () => props.name ?? field?.name;
  const current = () => (props.value !== undefined ? props.value : uncontrolled());
  const size = (): ToneFieldSize => props.size ?? "md";
  const multiline = () => props.multiline ?? true;
  const rows = () => props.rows ?? MENTION_INPUT_DEFAULT_ROWS;
  const maxSuggestions = () => {
    const n = props.maxSuggestions ?? MENTION_INPUT_MAX_SUGGESTIONS;
    return typeof n === "number" && Number.isFinite(n) && n >= 0
      ? Math.floor(n)
      : MENTION_INPUT_MAX_SUGGESTIONS;
  };
  const triggers = () => (props.triggers && props.triggers.length >= 0 ? props.triggers : MENTION_INPUT_TRIGGERS);
  const locale = () => String(props.locale ?? nshLocale() ?? "en");
  const disabled = () => !!props.disabled || !!field?.disabled() || !!fieldset?.disabled();
  const readOnly = () => !!props.readOnly;
  const ariaInvalid = () => props["aria-invalid"] === true || props["aria-invalid"] === "true";

  const formError = (): string | null =>
    resolvedName() ? form?.errorFor(resolvedName()) ?? null : null;
  const inheritedError = (): string | undefined => (field ? undefined : formError() ?? undefined);
  const errorMessage = (): string | undefined => {
    if (typeof props.error === "string" && props.error.length > 0) return props.error;
    if (props.error === false) return undefined;
    return inheritedError();
  };
  const hasError = () =>
    Boolean(props.error) ||
    Boolean(formError()) ||
    Boolean(field?.invalid()) ||
    ariaInvalid();
  const showInlineError = () => Boolean(errorMessage() && !field?.errorMessage());

  const describedBy = (): string | undefined => {
    const parts = [
      errorMessage(),
      field?.errorMessage(),
      props["aria-describedby"],
      field?.description(),
      props.accessibilityDescription ?? undefined,
    ].filter((part): part is string => typeof part === "string" && part.length > 0);
    const unique = Array.from(new Set(parts));
    return unique.length > 0 ? unique.join(" ") : undefined;
  };

  useToneFormValue(resolvedName(), () => current());

  const resolvedAccessibilityLabel = (): string | undefined => {
    const explicit = props.accessibilityLabel ?? props.ariaLabel ?? props["aria-label"];
    if (explicit !== undefined && explicit !== null) return explicit;
    if (props["aria-labelledby"] || field?.hasLabel()) return undefined;
    return resolveMentionPlaceholder(locale(), props.placeholder);
  };

  const look = mentionInputLook({
    size,
    multiline,
    rows,
    invalid: hasError,
    disabled,
    style: () => ({ ...(read(props.style) ?? {}), ...(read(props.wrapperStyle) ?? {}) }),
    inputStyle: () => read(props.inputStyle),
  });

  effect(() => {
    const message = errorMessage();
    if (message !== undefined) lastError.set(message);
  });

  effect(() => {
    if (disabled() || readOnly()) match.set(null);
  });

  const popupOpen = () => Boolean(match() && !disabled() && !readOnly());
  const displayMatch = (): MentionActiveMatch | null => match() ?? lastMatch();

  const suggestions = (): ToneMentionItem[] => {
    const active = displayMatch();
    if (!active) return [];
    if (props.getItems) return capMentionItems(props.getItems(active.trigger, active.query), maxSuggestions());
    return filterMentionItems(props.items ?? [], active.trigger, active.query, maxSuggestions());
  };

  const safeActiveIdx = () => safeMentionActiveIndex(activeIdx(), suggestions().length);

  const setMatchState = (found: MentionActiveMatch | null) => {
    const prev = untracked(() => match());
    const same =
      prev !== null &&
      found !== null &&
      prev.trigger === found.trigger &&
      prev.query === found.query &&
      prev.start === found.start;
    match.set(found);
    if (found) {
      lastMatch.set(found);
      if (!same) activeIdx.set(0);
    } else {
      activeIdx.set(0);
    }
  };

  const evaluate = (text: string, caret: number) => {
    if (composing() || disabled() || readOnly()) {
      match.set(null);
      return;
    }
    const pos = clampCaret(caret, text.length);
    setMatchState(detectMentionTriggerMatch(text, pos, triggers() as ReadonlyArray<string>));
  };

  const closeMatch = () => {
    match.set(null);
    activeIdx.set(0);
  };

  const commitValue = (next: string) => {
    if (props.value === undefined) uncontrolled.set(next);
    props.onChange?.(next);
  };

  const handleChange = (e: { value: string }) => {
    if (disabled() || readOnly()) return;
    const prev = current();
    const next = e.value;
    const caret = nextMentionCaret(prev, next, Math.min(caretPos(), prev.length));
    caretPos.set(caret);
    commitValue(next);
    evaluate(next, caret);
  };

  const handleSelection = (e: { start: number; end: number }) => {
    const text = current();
    const raw = typeof e.start === "number" ? e.start : e.end;
    const caret = clampCaret(raw, text.length);
    caretPos.set(caret);
    evaluate(text, caret);
  };

  const handleCaretMove = (e: { bounds: MentionBounds; pageBounds?: MentionBounds }) => {
    const next = e.pageBounds ?? e.bounds;
    if (!next) return;
    const prev = untracked(() => caretBounds());
    if (
      prev &&
      prev.origin.x === next.origin.x &&
      prev.origin.y === next.origin.y &&
      prev.size.height === next.size.height
    ) {
      return;
    }
    caretBounds.set(next);
  };

  const handleComposition = (e: { composing: boolean; text: string }) => {
    composing.set(e.composing);
    if (e.composing) {
      match.set(null);
      return;
    }
    evaluate(current(), caretPos());
  };

  const applyMention = (item: ToneMentionItem) => {
    const active = match();
    if (!active || item.disabled) return;
    const insertedText = formatMentionInsertText(item, active.trigger, props.formatInsert);
    const result = applyMentionText(current(), active, insertedText);
    caretPos.set(result.caret);
    commitValue(result.value);
    match.set(null);
    activeIdx.set(0);
    props.onSelectMention?.({
      item,
      trigger: active.trigger,
      query: active.query,
      insertedText,
      start: active.start,
      end: result.caret,
    });
    setTimeout(() => {
      if (!alive) return;
      inputRef?.focus();
      inputRef?.setSelection(result.caret, result.caret);
    }, 0);
  };

  const moveActive = (delta: number) => {
    const list = suggestions();
    if (list.length === 0) return;
    activeIdx.set(nextMentionActiveIndex(safeActiveIdx(), list, delta));
  };

  const selectActive = () => {
    const list = suggestions();
    const idx = safeActiveIdx();
    const item = idx >= 0 ? list[idx] : undefined;
    if (item && !item.disabled) applyMention(item);
  };

  const handleSubmit = (e: { text: string }) => {
    if (composing()) return;
    if (popupOpen()) {
      if (suggestions().length > 0) selectActive();
      return;
    }
    if (!multiline()) props.onSubmit?.(e.text ?? current());
  };

  const unbindPopupKeys = () => {
    for (const unbind of popupUnbinds) unbind();
    popupUnbinds = [];
  };

  const bindPopupKeys = (hasItems: boolean) => {
    unbindPopupKeys();
    if (!popupOpen()) return;
    const opts = { when: "always" as const, forFocus: true };
    const hasSuggestions = () => suggestions().length > 0;
    const binds: Array<() => void> = [
      keymap.bind(
        "escape",
        () => {
          if (popupOpen()) closeMatch();
        },
        opts
      ),
    ];
    if (hasItems) {
      binds.push(
        keymap.bind(
          "down",
          () => {
            if (popupOpen() && !composing() && hasSuggestions()) moveActive(1);
          },
          opts
        ),
        keymap.bind(
          "up",
          () => {
            if (popupOpen() && !composing() && hasSuggestions()) moveActive(-1);
          },
          opts
        ),
        keymap.bind(
          "enter",
          () => {
            if (popupOpen() && !composing() && hasSuggestions()) selectActive();
          },
          opts
        ),
        keymap.bind(
          "tab",
          () => {
            if (popupOpen() && !composing() && hasSuggestions()) selectActive();
          },
          opts
        ),
        keymap.bind(
          "shift+tab",
          () => {
            if (popupOpen() && !composing() && hasSuggestions()) selectActive();
          },
          opts
        )
      );
    }
    popupUnbinds.push(...binds);
  };

  effect(() => {
    const open = popupOpen() && focused();
    const hasItems = open && suggestions().length > 0;
    untracked(() => {
      if (open) bindPopupKeys(hasItems);
      else unbindPopupKeys();
    });
  });

  const bindModEnter = () => {
    if (!multiline() || unbindModEnter) return;
    unbindModEnter = keymap.bind(
      "mod+enter",
      () => {
        if (composing()) return;
        if (popupOpen()) {
          if (suggestions().length > 0) selectActive();
          return;
        }
        props.onSubmit?.(current());
      },
      { when: "always", forFocus: true }
    );
  };

  const unbindModEnterKey = () => {
    if (!unbindModEnter) return;
    unbindModEnter();
    unbindModEnter = undefined;
  };

  const displayRows = (): MentionDisplayRow[] => {
    const list = suggestions();
    const rows: MentionDisplayRow[] = [];
    for (let index = 0; index < list.length; index += 1) {
      const item = list[index]!;
      const prevGroup = index > 0 ? list[index - 1]?.group : undefined;
      if (item.group && item.group !== prevGroup) {
        rows.push({ kind: "group", key: `g:${index}:${item.group}`, label: item.group });
      }
      rows.push({ kind: "option", key: `o:${index}:${item.id}`, item, index });
    }
    return rows;
  };

  const listHeight = () =>
    resolveMentionPopupListHeight(
      availableHeight() > 0
        ? availableHeight()
        : MENTION_INPUT_POPUP_MAX_LIST_HEIGHT + MENTION_INPUT_POPUP_HEADER_HEIGHT
    );

  const setPopupChannels = (opacity: number, scale: number, translateY: number) => {
    popMotion.opacity.set(opacity);
    popMotion.scale.set(scale);
    popMotion.translateY.set(translateY);
  };

  const showPopup = () => {
    popRun += 1;
    const wasMounted = untracked(() => popupMounted());
    const state = look.axis.motion.state();
    const fromTop = untracked(() => placement()) === "top";
    if (state.instant) {
      setPopupChannels(1, 1, 0);
      popupMounted.set(true);
      return;
    }
    if (state.reduced) {
      if (!wasMounted) {
        setPopupChannels(0, 1, 0);
        popupMounted.set(true);
      } else {
        popMotion.scale.set(1);
        popMotion.translateY.set(0);
      }
      popMotion.opacity.timing(1, {
        duration: look.popupMotion.reducedMs,
        easing: bezier(look.outEasingPoints),
      });
      return;
    }
    if (!wasMounted) {
      setPopupChannels(0, look.popupMotion.enterScale, fromTop ? look.popupMotion.travel : -look.popupMotion.travel);
      popupMounted.set(true);
    }
    const spring = look.popupMotion.spring;
    Promise.all([
      popMotion.opacity.spring(1, spring),
      popMotion.scale.spring(1, spring),
      popMotion.translateY.spring(0, spring),
    ]);
  };

  const hidePopup = () => {
    if (!untracked(() => popupMounted())) return;
    const runId = ++popRun;
    const state = look.axis.motion.state();
    if (state.instant) {
      popupMounted.set(false);
      return;
    }
    const finish = () => {
      if (!alive || runId !== popRun) return;
      popupMounted.set(false);
    };
    if (state.reduced) {
      popMotion.opacity
        .timing(0, {
          duration: look.popupMotion.reducedMs,
          easing: bezier(look.outEasingPoints),
        })
        .then(finish);
      return;
    }
    const fromTop = untracked(() => placement()) === "top";
    const easing = bezier(look.exitEasingPoints);
    Promise.all([
      popMotion.opacity.timing(0, { duration: look.popupMotion.exitMs, easing }),
      popMotion.scale.timing(look.popupMotion.exitScale, {
        duration: look.popupMotion.exitMs,
        easing,
      }),
      popMotion.translateY.timing(fromTop ? look.popupMotion.exitTravel : -look.popupMotion.exitTravel, {
        duration: look.popupMotion.exitMs,
        easing,
      }),
    ]).then(finish);
  };

  effect(() => {
    const open = popupOpen();
    untracked(() => {
      if (open) showPopup();
      else hidePopup();
    });
  });

  cleanup(() => {
    alive = false;
    popRun += 1;
    popMotion.stop();
    unbindPopupKeys();
    unbindModEnterKey();
  });

  const optionRow = (item: ToneMentionItem, index: number) => {
    const itemKey = safeId(item.id);
    const highlighted = safeActiveIdx() === index;
    const optionBase = base(`option-${itemKey}`);
    return (
      <View
        testID={optionBase}
        role="option"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: highlighted, disabled: !!item.disabled }}
        onPress={() => {
          if (!item.disabled) applyMention(item);
        }}
        onMouseEnter={() => {
          if (!item.disabled) activeIdx.set(index);
        }}
        style={look.optionStyle(highlighted, !!item.disabled)}
      >
        <View style={look.optionLeftStyle()}>
          {item.avatar !== undefined ? (
            <View testID={optionBase ? `${optionBase}-avatar` : undefined} style={look.optionAvatarStyle()}>
              {item.avatar}
            </View>
          ) : item.icon !== undefined ? (
            <View testID={optionBase ? `${optionBase}-icon` : undefined} style={look.optionIconStyle()}>
              {typeof item.icon === "string" ? (
                <ToneIcon name={item.icon as ToneIconName} size={14} tint={toneColorMutedForIcon()} />
              ) : (
                item.icon
              )}
            </View>
          ) : null}
          <View style={look.optionBodyStyle()}>
            <Text testID={optionBase ? `${optionBase}-label` : undefined} style={look.optionLabelStyle()}>
              {item.label}
            </Text>
            {item.description ? (
              <Text
                testID={optionBase ? `${optionBase}-desc` : undefined}
                style={look.optionDescriptionStyle()}
              >
                {item.description}
              </Text>
            ) : null}
          </View>
        </View>
        {item.meta ? (
          <Text testID={optionBase ? `${optionBase}-meta` : undefined} style={look.optionMetaStyle()}>
            {item.meta}
          </Text>
        ) : null}
      </View>
    );
  };

  const toneColorMutedForIcon = () => look.iconTint();

  const rowsView = () => {
    const active = displayMatch();
    const list = suggestions();
    if (!active) return null;
    return (
      <View
        testID={base("popup")}
        style={{ ...look.popupStyle(resolveMentionPopupWidth(windowSize()?.width ?? 0)), ...popMotion.style }}
      >
        <View testID={base("header")} style={look.headerStyle()}>
          <View style={look.headerLeftStyle()}>
            <Text testID={base("header-glyph")} style={look.triggerGlyphStyle()}>
              {active.trigger}
            </Text>
            <Text testID={base("header-label")} style={look.headerLabelStyle()}>
              {resolveMentionHeaderLabel(active.query, locale())}
            </Text>
          </View>
          <Text testID={base("header-hint")} style={look.headerHintStyle()}>
            {"↑↓ · ↵"}
          </Text>
        </View>
        <Scroll
          testID={base("listbox")}
          role="listbox"
          accessibilityLabel={resolveMentionListboxLabel(locale())}
          scrollbar={false}
          style={look.listScrollStyle(listHeight())}
          contentStyle={look.listContentStyle()}
        >
          <If when={list.length === 0}>
            <View testID={base("empty")} style={look.emptyWrapStyle()}>
              <Text style={look.emptyTextStyle()}>{resolveMentionEmptyLabel(locale(), props.emptyLabel)}</Text>
            </View>
          </If>
          {displayRows().map((r) =>
            r.kind === "group" ? (
              <Text testID={base(`group-${r.key.split(":")[1] ?? "0"}`)} style={look.groupHeaderStyle()}>
                {r.label}
              </Text>
            ) : (
              optionRow(r.item, r.index)
            )
          )}
        </Scroll>
      </View>
    );
  };

  const availableAnchor = () => caretBounds() ?? wrapperRef ?? null;

  return (
    <View
      testID={base("wrap")}
      ref={(node: ViewRef) => {
        wrapperRef = node;
      }}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.wrapperStyle()}
    >
      <Input
        ref={(node: InputRef) => {
          inputRef = node;
        }}
        testID={props.testID}
        nativeID={resolvedId()}
        class={[props.inputClassName, props.inputClass].filter(Boolean).join(" ") || undefined}
        style={look.inputStyle()}
        hoverStyle={look.hoverStyle()}
        focusStyle={look.focusStyle()}
        disabledStyle={look.disabledStyle()}
        multiline={multiline()}
        value={current()}
        placeholder={resolveMentionPlaceholder(locale(), props.placeholder)}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCompositionChange={handleComposition}
        onSelectionChange={handleSelection}
        onCaretMove={handleCaretMove}
        onFocus={() => {
          focused.set(true);
          bindModEnter();
        }}
        onBlur={() => {
          focused.set(false);
          unbindModEnterKey();
        }}
        disabled={disabled()}
        readonly={readOnly() || disabled()}
        maxLength={props.maxLength}
        submitBehavior={multiline() ? "newline" : "submit"}
        accessibilityLabel={resolvedAccessibilityLabel()}
        accessibilityDescription={describedBy()}
        accessibilityState={{
          invalid: hasError(),
          disabled: disabled(),
          expanded: popupOpen(),
          hasPopup: true,
        }}
        role="combobox"
      />

      <If when={popupMounted()}>
        <Overlay
          anchor={availableAnchor()}
          placement="bottom"
          align="start"
          offset={MENTION_INPUT_POPUP_OFFSET}
          margin={MENTION_INPUT_POPUP_MARGIN}
          onPressOutside={() => closeMatch()}
          onCancel={() => closeMatch()}
          onPosition={(e: {
            placement: MentionPlacement;
            available?: { width?: number; height?: number };
          }) => {
            placement.set(e.placement);
            availableHeight.set(e.available?.height ?? 0);
          }}
        >
          {rowsView()}
        </Overlay>
      </If>

      <ToneCollapse testID={base("error-collapse")} open={showInlineError()} unmountOnExit>
        <View testID={base("error")} role="alert" style={look.errorRowStyle()}>
          <ToneIcon
            name="circle-alert"
            size={12}
            strokeWidth={1.5}
            absoluteStrokeWidth
            tint={look.errorIconTint()}
          />
          <Text testID={base("error-text")} style={look.errorTextStyle()}>{errorMessage() ?? lastError()}</Text>
        </View>
      </ToneCollapse>
    </View>
  );
}

export type MentionInputProps = ToneMentionInputProps;
export const MentionInput = ToneMentionInput;
export default ToneMentionInput;
