/**
 * ToneInlineEdit — Tone UI's click-to-edit inline text primitive on NSH.
 *
 * Rest state is a transparent `Button` trigger (hover tint + pencil cue,
 * text or `emptyText`/`placeholder`/localized empty label). Pressing it swaps
 * to an `nsh/base` `Input` (single-line, width-matched by a hidden mirror;
 * or multiline, auto-growing with `onContentSizeChange`). A controls row
 * below the field carries the error pill and cancel/save icon buttons, with
 * a hint for multiline edits. Supports controlled/uncontrolled values,
 * `onChange` while typing, sync or async `onSave` (spinner lock + error
 * message), Escape/cancel, Enter/Cmd/Ctrl+Enter/blur commit rules,
 * validation, trimming, empty-value guard, maxLength, IME composition guard
 * and localized labels.
 */
import {
  cleanup,
  effect,
  keymap,
  platform,
  reduceMotion,
  signal,
  Text,
  View,
  type InputRef,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, Input } from "nsh/base";
import {
  inlineEditLook,
  read,
  type Live,
  type ToneInlineEditSize,
} from "../looks";
import { ToneIcon } from "../icons";

export interface ToneInlineEditProps {
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text value. */
  defaultValue?: string;
  /** Invoked on every draft change while editing. */
  onChange?: (value: string) => void;
  /** Invoked when the user commits an edit (supports async save with spinner lock). */
  onSave?: (value: string) => void | Promise<void>;
  /** Invoked when the user cancels editing via Escape or Cancel button. */
  onCancel?: () => void;
  /** Invoked whenever editing mode toggles. */
  onEditingChange?: (editing: boolean) => void;
  /** Optional validator returning an inline error message to block commit. */
  validate?: (value: string) => string | null | undefined;
  /** Enable multi-line editing (default `false`). */
  multiline?: boolean;
  /** Optional initial minimum rows when `multiline` is `true`. */
  rows?: number;
  /** In multiline mode, commit on plain Enter instead of Cmd/Ctrl+Enter (default `false`). */
  submitOnEnter?: boolean;
  /** Commit edits when focus leaves the input (default `true`). */
  submitOnBlur?: boolean;
  /** Show inline confirm & cancel icon buttons while editing (default `true`). */
  showControls?: boolean;
  /** Show subtle pencil affordance on hover/focus or always on touch (default `true`). */
  showEditIcon?: boolean;
  /** Trim leading/trailing whitespace on commit (default `true`). */
  trim?: boolean;
  /** Allow committing an empty string (default `true`). */
  allowEmpty?: boolean;
  /** Select all input text when entering edit mode (default `false`). */
  selectAllOnFocus?: boolean;
  size?: ToneInlineEditSize;
  placeholder?: string;
  emptyText?: string;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  /** Kept for Tone API parity; NSH has no hidden form field. */
  name?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  locale?: string;
  className?: string;
  class?: string;
  displayClassName?: string;
  inputClassName?: string;
  /** More style on the root wrapper (margin, flex, width). */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

export function ToneInlineEdit(props: ToneInlineEditProps) {
  const uncontrolled = signal(props.defaultValue ?? "");
  const editing = signal(false);
  const saving = signal(false);
  const errorMessage = signal<string | null>(null);
  const savedFlash = signal(false);
  const composing = signal(false);
  const contentHeight = signal(0);
  const hovered = signal(false);
  const focused = signal(false);
  const draft = signal(props.value !== undefined ? props.value : (props.defaultValue ?? ""));

  let inputRef: InputRef | undefined;
  let triggerRef: ViewRef | undefined;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;
  let focusTimer: ReturnType<typeof setTimeout> | undefined;
  let restoreTimer: ReturnType<typeof setTimeout> | undefined;
  let skipBlurCommit = false;

  const zh = () => (props.locale ?? "en").toLowerCase().startsWith("zh");
  const multiline = () => !!props.multiline;
  const submitOnEnter = () => !!props.submitOnEnter;
  const submitOnBlur = () => props.submitOnBlur !== false;
  const showControls = () => props.showControls !== false;
  const showEditIcon = () => props.showEditIcon !== false;
  const trim = () => props.trim !== false;
  const allowEmpty = () => props.allowEmpty !== false;
  const committed = () => (props.value !== undefined ? props.value : uncontrolled());
  const ariaLabel = () => props.accessibilityLabel ?? props["aria-label"];
  const describedBy = () => props["aria-describedby"] ?? props.accessibilityHint ?? undefined;
  const resolvedEmpty = () =>
    props.emptyText ?? props.placeholder ?? (zh() ? "点击输入内容..." : "Click to edit...");
  const hasValue = () => committed().length > 0;
  const displayValue = () => (hasValue() ? committed() : resolvedEmpty());
  const triggerLabel = () => {
    const label = ariaLabel();
    const value = hasValue() ? committed() : resolvedEmpty();
    if (label) return `${label}: ${value}`;
    return zh() ? `点击编辑：${value}` : `Click to edit: ${value}`;
  };
  const editLabel = () => ariaLabel() ?? (zh() ? "编辑内容" : "Edit text");
  const controlHint = () => {
    if (!multiline()) return "";
    if (submitOnEnter()) {
      return zh() ? "↵ 保存 · ⇧↵ 换行" : "↵ save · ⇧↵ newline";
    }
    return zh() ? "⌘/Ctrl+↵ 保存 · Esc 取消" : "⌘/Ctrl+↵ save · Esc cancel";
  };
  const pencilVisible = () =>
    showEditIcon() &&
    !props.disabled &&
    !props.readOnly &&
    (!platform.desktop || hovered() || focused());

  const look = inlineEditLook({
    size: () => read(props.size),
    multiline,
    editing,
    invalid: () => errorMessage() !== null,
    disabled: () => !!props.disabled,
    readOnly: () => !!props.readOnly,
    saved: savedFlash,
    rows: () => props.rows,
    contentHeight,
    style: () => read(props.style),
  });

  cleanup(() => {
    if (flashTimer !== undefined) clearTimeout(flashTimer);
    if (focusTimer !== undefined) clearTimeout(focusTimer);
    if (restoreTimer !== undefined) clearTimeout(restoreTimer);
  });

  effect(() => {
    const next = committed();
    if (!editing() && draft() !== next) draft.set(next);
  });

  effect(() => {
    if (!editing()) return;
    if (focusTimer !== undefined) clearTimeout(focusTimer);
    focusTimer = setTimeout(() => {
      const node = inputRef;
      if (!node) return;
      const len = draft().length;
      if (props.selectAllOnFocus) node.setSelection(0, len);
      else node.setSelection(len, len);
      node.focus();
    }, 0);
  });

  const setEditingState = (next: boolean) => {
    editing.set(next);
    props.onEditingChange?.(next);
  };

  const clearFlash = () => {
    if (flashTimer !== undefined) {
      clearTimeout(flashTimer);
      flashTimer = undefined;
    }
    if (savedFlash()) savedFlash.set(false);
  };

  const startEditing = () => {
    if (props.disabled || props.readOnly || saving()) return;
    if (restoreTimer !== undefined) {
      clearTimeout(restoreTimer);
      restoreTimer = undefined;
    }
    skipBlurCommit = false;
    clearFlash();
    draft.set(committed());
    errorMessage.set(null);
    setEditingState(true);
  };

  const scheduleRestoreFocus = (resetSkip: boolean) => {
    if (restoreTimer !== undefined) clearTimeout(restoreTimer);
    restoreTimer = setTimeout(() => {
      restoreTimer = undefined;
      if (resetSkip) skipBlurCommit = false;
      triggerRef?.focus();
    }, 0);
  };

  const cancelEditing = () => {
    if (saving()) return;
    skipBlurCommit = true;
    draft.set(committed());
    errorMessage.set(null);
    setEditingState(false);
    props.onCancel?.();
    scheduleRestoreFocus(true);
  };

  const commitEditing = async (restoreFocus = true) => {
    if (saving()) return;
    const raw = draft();
    const candidate = trim() ? raw.trim() : raw;
    if (!allowEmpty() && candidate.length === 0) {
      errorMessage.set(zh() ? "内容不能为空" : "Value cannot be empty");
      return;
    }
    const validationErr = props.validate?.(candidate);
    if (validationErr) {
      errorMessage.set(validationErr);
      return;
    }
    errorMessage.set(null);
    if (candidate === committed()) {
      skipBlurCommit = true;
      setEditingState(false);
      if (restoreFocus) scheduleRestoreFocus(false);
      return;
    }
    try {
      const result = props.onSave?.(candidate);
      if (result && typeof (result as Promise<void>).then === "function") {
        saving.set(true);
        await result;
      }
      if (props.value === undefined) uncontrolled.set(candidate);
      skipBlurCommit = true;
      setEditingState(false);
      if (!reduceMotion()) {
        savedFlash.set(true);
        if (flashTimer !== undefined) clearTimeout(flashTimer);
        flashTimer = setTimeout(() => {
          savedFlash.set(false);
          flashTimer = undefined;
        }, 300);
      }
      if (restoreFocus) scheduleRestoreFocus(false);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : zh()
            ? "保存失败，请重试"
            : "Failed to save";
      errorMessage.set(message);
    } finally {
      saving.set(false);
    }
  };

  const handleInputChange = (e: { value: string }) => {
    draft.set(e.value);
    if (errorMessage() !== null) errorMessage.set(null);
    props.onChange?.(e.value);
  };

  const handleComposition = (e: { composing: boolean; text: string }) => {
    composing.set(e.composing);
  };

  const handleContentSize = (e: { size: { width: number; height: number } }) => {
    contentHeight.set(e.size.height);
  };

  const handleSubmit = () => {
    if (composing()) return;
    if (!multiline() || submitOnEnter()) void commitEditing(true);
  };

  const handleBlur = () => {
    focused.set(false);
    if (!editing() || saving() || !submitOnBlur() || skipBlurCommit) return;
    void commitEditing(false);
  };

  effect(() => {
    const active = editing();
    const multi = multiline();
    const enterSubmits = submitOnEnter();
    if (!active || (multi && enterSubmits)) return;
    const unbindEscape = keymap.bind(
      "escape",
      () => {
        if (editing() && !saving() && !composing()) cancelEditing();
      },
      { when: "always", overFocused: true }
    );
    const unbindEnter = multi
      ? keymap.bind(
          "mod+enter",
          () => {
            if (editing() && multiline() && !submitOnEnter() && !composing()) void commitEditing(true);
          },
          { when: "always", overFocused: true }
        )
      : undefined;
    cleanup(() => {
      unbindEscape();
      unbindEnter?.();
    });
  });

  return (
    <View
      testID={props.testID ? `${props.testID}-root` : undefined}
      class={props.class ?? props.className}
      style={look.rootStyle}
    >
      {editing() ? (
        <View testID={props.testID ? `${props.testID}-edit` : undefined} style={look.editBoxStyle}>
          {multiline() ? (
            <Input
              ref={(node: InputRef) => {
                inputRef = node;
              }}
              testID={props.testID}
              class={props.inputClassName}
              value={draft()}
              placeholder={props.placeholder}
              maxLength={props.maxLength}
              disabled={saving()}
              autoFocus
              selectTextOnFocus={!!props.selectAllOnFocus}
              multiline
              submitBehavior={submitOnEnter() ? "submit" : "newline"}
              onChange={handleInputChange}
              onCompositionChange={handleComposition}
              onSubmit={handleSubmit}
              onContentSizeChange={handleContentSize}
              onBlur={handleBlur}
              nativeID={props.id}
              style={look.inputStyle}
              accessibilityLabel={editLabel()}
              accessibilityDescription={errorMessage() ?? describedBy()}
              accessibilityState={{ invalid: errorMessage() !== null }}
            />
          ) : (
            <>
              <Text accessibilityElementsHidden style={look.mirrorStyle}>
                {draft() || props.placeholder || "\u200b"}
              </Text>
              <Input
                ref={(node: InputRef) => {
                  inputRef = node;
                }}
                testID={props.testID}
                class={props.inputClassName}
                value={draft()}
                placeholder={props.placeholder}
                maxLength={props.maxLength}
                disabled={saving()}
                autoFocus
                selectTextOnFocus={!!props.selectAllOnFocus}
                submitBehavior="submit"
                onChange={handleInputChange}
                onCompositionChange={handleComposition}
                onSubmit={handleSubmit}
                onBlur={handleBlur}
                nativeID={props.id}
                style={look.inputStyle}
                accessibilityLabel={editLabel()}
                accessibilityDescription={errorMessage() ?? describedBy()}
                accessibilityState={{ invalid: errorMessage() !== null }}
              />
            </>
          )}
        </View>
      ) : (
        <Button
          testID={props.testID}
          ref={(node: ViewRef) => {
            triggerRef = node;
          }}
          disabled={!!props.disabled}
          accessibilityLabel={triggerLabel()}
          accessibilityHint={describedBy() ?? null}
          onPress={startEditing}
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          onFocusIn={() => focused.set(true)}
          onFocusOut={() => focused.set(false)}
          class={props.displayClassName}
          style={look.triggerStyle}
          hoverStyle={look.triggerHoverStyle}
          focusVisibleStyle={look.triggerFocusVisibleStyle}
          disabledStyle={look.triggerDisabledStyle}
        >
          <Text testID={props.testID ? `${props.testID}-text` : undefined} style={look.displayText(hasValue())}>
            {displayValue()}
          </Text>
          {pencilVisible() ? (
            <ToneIcon
              testID={props.testID ? `${props.testID}-pencil` : undefined}
              name="file-text"
              size={look.pencilGlyph.size}
              tint={look.pencilGlyph.tint}
              style={look.pencilStyle}
            />
          ) : null}
        </Button>
      )}
      {editing() && (showControls() || errorMessage() !== null) ? (
        <View testID={props.testID ? `${props.testID}-controls` : undefined} style={look.controlsStyle}>
          {errorMessage() !== null ? (
            <View
              testID={props.testID ? `${props.testID}-error` : undefined}
              role="alert"
              nativeID={props.id ? `${props.id}-err` : undefined}
              style={look.errorPillStyle}
            >
              <Text style={look.errorTextStyle}>{errorMessage()}</Text>
            </View>
          ) : multiline() ? (
            <View />
          ) : null}
          {showControls() ? (
            <View style={look.controlsPillStyle}>
              {multiline() ? <Text style={look.hintStyle}>{controlHint()}</Text> : null}
              <Button
                testID={props.testID ? `${props.testID}-cancel` : undefined}
                accessibilityLabel={zh() ? "取消" : "Cancel"}
                disabled={saving()}
                onPressDown={() => {
                  skipBlurCommit = true;
                }}
                onPressUp={() => {
                  if (editing() && !saving()) skipBlurCommit = false;
                }}
                onPress={cancelEditing}
                style={look.cancelButtonStyle}
                hoverStyle={look.cancelHoverStyle}
                activeStyle={look.cancelActiveStyle}
                focusVisibleStyle={look.controlFocusVisibleStyle}
                disabledStyle={look.controlDisabledStyle}
              >
                <ToneIcon name="x" size={look.controlGlyph.size} tint={look.controlGlyph.tint} />
              </Button>
              <Button
                testID={props.testID ? `${props.testID}-save` : undefined}
                accessibilityLabel={zh() ? "保存" : "Save"}
                disabled={saving()}
                busy={saving()}
                onPressDown={() => {
                  skipBlurCommit = true;
                }}
                onPressUp={() => {
                  if (editing() && !saving()) skipBlurCommit = false;
                }}
                onPress={() => void commitEditing(true)}
                style={look.saveButtonStyle}
                hoverStyle={look.saveHoverStyle}
                activeStyle={look.saveActiveStyle}
                focusVisibleStyle={look.controlFocusVisibleStyle}
                disabledStyle={look.controlDisabledStyle}
              >
                {saving() ? (
                  <View
                    testID={props.testID ? `${props.testID}-spinner` : undefined}
                    class={reduceMotion() ? "" : "animate-spin"}
                    style={look.spinnerStyle}
                  />
                ) : (
                  <ToneIcon name="check" size={look.saveGlyph.size} tint={look.saveGlyph.tint} />
                )}
              </Button>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export type { ToneInlineEditSize };
export const InlineEdit = ToneInlineEdit;
export type InlineEditProps = ToneInlineEditProps;
export type InlineEditSize = ToneInlineEditSize;
export default ToneInlineEdit;
