/**
 * ToneSelectionToolbar — Tone UI's viewport-clamped overlay glass text
 * selection action bar on NSH (catalog "Selection Toolbar" 划词悬浮工具栏,
 * registry item `fluid`, source module `fluid.tsx`).
 *
 * Wraps selectable content (`children`) in an NSH selectable View whose
 * `onSelectionChange` reports the selected text and its box (`pageBounds` in
 * root-view coordinates). When the trimmed selection reaches `minLength` and
 * the drag ends, a floating glass capsule (`ToneGlass` tier floating, `md`
 * corners, `interactive` glint) appears anchored above the selection box
 * through NSH `Overlay` (`placement="top"`, `align="center"`,
 * `offset` default 10, `margin` 12; NSH flips it below when there is no room
 * and the enter/exit travel follows the actual side). The capsule holds the
 * action buttons (`-action-${id}`: 28pt tall, `radii.sm` corners, 10pt
 * padding, 13pt/500 label, optional leading icon, optional `ToneKbd`
 * shortcut, optional 1×16pt divider, dimmed 0.45 when disabled, destructive
 * in `danger-ink` with `danger-soft` hover). Pressing an action calls its
 * `onSelect(text)` then `onAction(id, text)`; `clearOnAction` clears the
 * host selection (and hides the toolbar).
 *
 * An action with `inlineInput` morphs the capsule into inline input mode:
 * 28pt back button (`arrow-left`, label 返回操作条 / Back to actions), the
 * action's icon in `accent-ink`, a 28pt borderless `nsh/base` `Input` (200pt,
 * 240pt at ≥ 640pt; 13pt ink / 16pt on narrow; `faint` placeholder; caret
 * focus ring), and a primary `ToneButton` (`sm`, 28pt tall, label +
 * `corner-down-left` 11pt glyph). Enter submits (IME composition ignored),
 * trimmed empty input is refused, and submit runs `onSubmit(value, text)`,
 * `onSelect(text)`, `onAction(id, text)` before closing input mode and the
 * toolbar. Escape leaves input mode (back to actions) or closes the toolbar;
 * a press outside while in input mode leaves input mode and clears it.
 * Disabled toolbars ignore selection changes.
 *
 * NSH deviations are documented in `docs-site/src/content/api/selection-toolbar.*.md`:
 * there is no DOM selection, so the component owns the selectable host (pass
 * `selection` instead of `children` to drive it externally; `containerRef`
 * is accepted for parity only); actions are NSH `Button`s rather than HTML
 * buttons, so a press cannot `preventDefault` a browser range clear — a
 * cleared browser selection is cleared after a short grace window (150ms)
 * and a press on an action cancels that pending clear; the inner actions /
 * input swap animates only the entering row on the snappy spring (no exiting
 * ghost row); the toolbar clears the host selection through the host view's
 * `clearSelection()`; `class` / `className` / `testID` / `style` /
 * `selection` are NSH additions.
 */
import {
  cleanup,
  effect,
  keymap,
  locale as nshLocale,
  Overlay,
  signal,
  Text,
  untracked,
  View,
  windowSize,
  type InputRef,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, Input } from "nsh/base";
import {
  SELECTION_TOOLBAR_DEFAULT_OFFSET,
  acceptSelectionText,
  resolveSelectionCanSubmit,
  resolveSelectionMinLength,
  resolveSelectionMotion,
  resolveSelectionOffset,
  resolveSelectionToolbarTravel,
  selectionMeetsMinLength,
  selectionToolbarLook,
  shouldShowSelectionToolbar,
  type ToneSelectionToolbarPlacement,
} from "../looks";
import { ToneIcon, TONE_ICON_STROKE } from "../icons";
import { ToneButton } from "./button";
import { ToneKbd } from "./kbd";
import { ToneGlass } from "./glass";

export {
  SELECTION_TOOLBAR_ACTION_GAP,
  SELECTION_TOOLBAR_ACTION_H,
  SELECTION_TOOLBAR_ACTION_PAD_X,
  SELECTION_TOOLBAR_ACTIONS_SCALE,
  SELECTION_TOOLBAR_DEFAULT_OFFSET,
  SELECTION_TOOLBAR_DIVIDER_H,
  SELECTION_TOOLBAR_DIVIDER_MX,
  SELECTION_TOOLBAR_DIVIDER_W,
  SELECTION_TOOLBAR_ENTER_SCALE,
  SELECTION_TOOLBAR_ENTER_TRAVEL,
  SELECTION_TOOLBAR_EXIT_MS,
  SELECTION_TOOLBAR_EXIT_TRAVEL,
  SELECTION_TOOLBAR_GAP,
  SELECTION_TOOLBAR_INNER_EXIT_MS,
  SELECTION_TOOLBAR_INPUT_BTN,
  SELECTION_TOOLBAR_INPUT_GAP,
  SELECTION_TOOLBAR_INPUT_H,
  SELECTION_TOOLBAR_INPUT_ICON,
  SELECTION_TOOLBAR_INPUT_NARROW,
  SELECTION_TOOLBAR_INPUT_PAD_X,
  SELECTION_TOOLBAR_INPUT_SCALE,
  SELECTION_TOOLBAR_INPUT_W,
  SELECTION_TOOLBAR_INPUT_W_WIDE,
  SELECTION_TOOLBAR_MARGIN,
  SELECTION_TOOLBAR_PAD,
  SELECTION_TOOLBAR_REDUCED_MS,
  SELECTION_TOOLBAR_SNAPPY_MS,
  SELECTION_TOOLBAR_SNAPPY_SPRING,
  SELECTION_TOOLBAR_SUBMIT_H,
  SELECTION_TOOLBAR_SUBMIT_ICON,
  SELECTION_TOOLBAR_SUBMIT_PAD_X,
  acceptSelectionText,
  resolveSelectionCanSubmit,
  resolveSelectionInputWidth,
  resolveSelectionMinLength,
  resolveSelectionMotion,
  resolveSelectionOffset,
  resolveSelectionToolbarCopy,
  resolveSelectionToolbarTravel,
  selectionMeetsMinLength,
  selectionToolbarLook,
  shouldShowSelectionToolbar,
} from "../looks";
export type {
  FluidSelectionInlineInputCopy,
  FluidSelectionLookOptions,
  FluidSelectionMotionSpec,
  ToneSelectionToolbarPlacement,
} from "../looks";

export interface ToneSelectionInlineInput {
  placeholder?: string;
  submitLabel?: string;
  onSubmit: (inputValue: string, selectedText: string) => void;
}

export interface ToneSelectionAction {
  id: string;
  label: string;
  icon?: JSX.Element;
  shortcut?: string;
  dividerBefore?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: (selectedText: string) => void;
  /** Optional inline input morph state (e.g. AI rewrite prompt or annotation note). */
  inlineInput?: ToneSelectionInlineInput;
}

export interface ToneSelectionBox {
  origin: { x: number; y: number };
  size: { width: number; height: number };
}

export interface ToneSelectionSnapshot {
  /** Selected text (trimmed). */
  text: string;
  /** Selection box in root-view coordinates. */
  pageBounds?: ToneSelectionBox | null;
  /** Whether a pointer or handle drag is still extending the selection. */
  dragging?: boolean;
}

export interface ToneSelectionToolbarProps {
  /** Accepted for parity: NSH has no DOM container to monitor; selection comes from the wrapper or `selection`. */
  containerRef?: unknown;
  /** Action buttons rendered inside the floating overlay glass capsule. */
  actions: ReadonlyArray<ToneSelectionAction>;
  /** Unified action callback receiving `(actionId, selectedText)`. */
  onAction?: (actionId: string, selectedText: string) => void;
  /** NSH addition: externally drive the selection instead of wrapping selectable `children`. */
  selection?: ToneSelectionSnapshot | null;
  /** Minimum trimmed character length before revealing the toolbar (default 1). */
  minLength?: number;
  /** Vertical gap in points between selection box and toolbar (default 10). */
  offset?: number;
  /** Disable selection tracking. */
  disabled?: boolean;
  /** Clear the host text selection after clicking an action (default false). */
  clearOnAction?: boolean;
  /** Locale for built-in copy; defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes on the root container. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Extra style on the toolbar capsule merged over the look's. */
  style?: ViewStyle;
  /** Root test ID; suffixes listed in the docs. */
  testID?: string;
  /** Selectable content the toolbar observes. */
  children?: JSX.Element | JSX.Element[];
}

const EXIT_GRACE_MS = 150;

/**
 * ToneSelectionToolbar: floating glass action bar anchored to a text selection,
 * with inline-input morph mode, keyboard/Escape handling and localized chrome.
 */
export function ToneSelectionToolbar(props: ToneSelectionToolbarProps): JSX.Element {
  const locale = () => props.locale ?? nshLocale() ?? "en";
  const placement = signal<ToneSelectionToolbarPlacement>("top");
  const look = selectionToolbarLook({
    placement: () => placement(),
    locale,
    style: () => props.style,
  });
  const copy = () => look.copy;

  const minLength = () => resolveSelectionMinLength(props.minLength);
  const offset = () => resolveSelectionOffset(props.offset) ?? SELECTION_TOOLBAR_DEFAULT_OFFSET;

  const internalSelection = signal<ToneSelectionSnapshot | null>(null);
  const selection = (): ToneSelectionSnapshot | null => {
    if (props.selection !== undefined) {
      const ext = props.selection;
      if (!ext) return null;
      const text = acceptSelectionText(ext.text, minLength());
      if (text === null || ext.dragging || !ext.pageBounds) return null;
      return { text, pageBounds: ext.pageBounds };
    }
    return internalSelection();
  };

  const activeInputAction = signal<ToneSelectionAction | null>(null);
  const inputValue = signal("");
  const composing = signal(false);

  let hostRef: ViewRef | null = null;
  let inputRef: InputRef | null = null;
  let pendingClear: ReturnType<typeof setTimeout> | undefined;
  let pressing = false;

  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const cancelPendingClear = () => {
    if (pendingClear !== undefined) {
      clearTimeout(pendingClear);
      pendingClear = undefined;
    }
  };

  const clearSelectionState = () => {
    cancelPendingClear();
    internalSelection.set(null);
  };

  // The selection the toolbar acts on (kept while inline input mode is up).
  const currentText = (): string | null => selection()?.text ?? null;
  const visible = (): boolean => {
    if (props.disabled) return false;
    if (activeInputAction() !== null) return true;
    return selection() !== null;
  };

  // Visible → enter, hidden → exit then unmount (like Tone's portalActive).
  const initialVisible = untracked(visible);
  let prevVisible = initialVisible;
  let mountedValue = initialVisible;
  const mounted = signal(initialVisible);
  type ToolbarPhase = "hidden" | "entering" | "shown" | "exiting";
  let phaseValue: ToolbarPhase = initialVisible ? "shown" : "hidden";
  const phase = signal<ToolbarPhase>(phaseValue);
  let phaseTimer: ReturnType<typeof setTimeout> | undefined;
  const setPhase = (next: ToolbarPhase) => {
    phaseValue = next;
    phase.set(next);
  };
  effect(() => {
    const want = visible();
    if (want === prevVisible) return;
    prevVisible = want;
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
    const spec = resolveSelectionMotion(look.axis.motion.state());
    untracked(() => {
      if (want) {
        mountedValue = true;
        mounted.set(true);
        setPhase("entering");
        phaseTimer = setTimeout(
          () => {
            phaseTimer = undefined;
            if (prevVisible) setPhase("shown");
          },
          spec.enterMs > 0 ? 16 : 0,
        );
      } else if (mountedValue) {
        setPhase("exiting");
        phaseTimer = setTimeout(
          () => {
            phaseTimer = undefined;
            if (prevVisible) return;
            mountedValue = false;
            mounted.set(false);
            setPhase("hidden");
            untracked(() => {
              // Leaving input mode on exit is handled where the hide is requested.
            });
          },
          spec.exitMs,
        );
      }
    });
  });
  cleanup(() => {
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
    cancelPendingClear();
  });

  const handleSelectionChange = (e: {
    text: string;
    bounds?: { origin: { x: number; y: number }; size: { width: number; height: number } } | null;
    pageBounds?: { origin: { x: number; y: number }; size: { width: number; height: number } } | null;
    dragging: boolean;
  }) => {
    if (props.disabled) return;
    if (activeInputAction() !== null) return;
    const box = e.pageBounds ?? e.bounds ?? null;
    if (shouldShowSelectionToolbar(false, e.text, minLength(), e.dragging, box !== null, false)) {
      cancelPendingClear();
      const text = acceptSelectionText(e.text, minLength())!;
      const prev = internalSelection();
      if (prev && prev.text === text && prev.pageBounds === box) return;
      internalSelection.set({ text, pageBounds: box });
      return;
    }
    // Empty or too-short selection. A press on the toolbar can clear the browser
    // range before its press event reaches us; wait a short grace window and let
    // the action press cancel it.
    if (e.text.length === 0 && mountedValue && activeInputAction() === null) {
      cancelPendingClear();
      pendingClear = setTimeout(() => {
        pendingClear = undefined;
        if (!pressing && activeInputAction() === null) {
          untracked(() => internalSelection.set(null));
        }
      }, EXIT_GRACE_MS);
      return;
    }
    clearSelectionState();
  };

  // Lock the host selection on request (clearOnAction).
  const clearHostSelection = () => {
    hostRef?.clearSelection();
  };

  const resetInputMode = () => {
    activeInputAction.set(null);
    inputValue.set("");
    composing.set(false);
  };

  const leaveInputModeToActions = () => {
    const text = currentText();
    const box = internalSelection()?.pageBounds ?? null;
    resetInputMode();
    // Keep the toolbar anchored at the same selection box while returning to actions.
    if (text !== null) {
      const prev = internalSelection();
      if (!prev || prev.text !== text || prev.pageBounds !== box) {
        internalSelection.set({ text, pageBounds: box });
      }
    }
  };

  const dismissToolbar = (clearState: boolean) => {
    resetInputMode();
    if (clearState) clearSelectionState();
  };

  // Escape while in input mode: NSH fields keep their own Escape, so bind it for
  // the focused input (mention-input pattern).
  effect(() => {
    const inInput = activeInputAction() !== null;
    if (!inInput) return;
    const unbind = keymap.bind(
      "escape",
      () => {
        untracked(() => leaveInputModeToActions());
      },
      { when: "always", forFocus: true },
    );
    cleanup(unbind);
  });

  // Focus the inline input once it morphs in.
  effect(() => {
    if (activeInputAction() === null) return;
    const timer = setTimeout(() => {
      if (activeInputAction() !== null) inputRef?.focus();
    }, 0);
    cleanup(() => clearTimeout(timer));
  });

  const handleSubmitInlineInput = () => {
    const action = activeInputAction();
    if (!action?.inlineInput) return;
    const text = selection()?.text ?? null;
    if (text === null) return;
    if (composing()) return;
    const trimmed = inputValue().trim();
    if (!trimmed) return;
    action.inlineInput.onSubmit(trimmed, text);
    action.onSelect?.(text);
    props.onAction?.(action.id, text);
    resetInputMode();
    clearSelectionState();
    if (props.clearOnAction) clearHostSelection();
  };

  const onActionPress = (action: ToneSelectionAction) => {
    if (action.disabled) return;
    pressing = false;
    cancelPendingClear();
    const text = currentText();
    if (text === null) return;
    if (action.inlineInput) {
      inputValue.set("");
      composing.set(false);
      activeInputAction.set(action);
      return;
    }
    action.onSelect?.(text);
    props.onAction?.(action.id, text);
    if (props.clearOnAction) {
      clearHostSelection();
      clearSelectionState();
    }
  };

  const handleToolbarEscape = () => {
    if (activeInputAction() !== null) {
      leaveInputModeToActions();
      return;
    }
    dismissToolbar(true);
  };

  const handlePressOutside = () => {
    if (activeInputAction() !== null) {
      dismissToolbar(true);
      return;
    }
    dismissToolbar(true);
  };

  const handleOverlayPosition = (e: { placement: string }) => {
    const next: ToneSelectionToolbarPlacement = e.placement === "bottom" ? "bottom" : "top";
    if (next !== placement()) placement.set(next);
  };

  const anchor = (): ToneSelectionBox | null => selection()?.pageBounds ?? null;

  const renderContent = () => {
    const action = activeInputAction();
    if (action?.inlineInput) {
      const input = action.inlineInput;
      const submitLabel = input.submitLabel ?? copy().fallbackSubmit;
      const placeholder = input.placeholder ?? copy().placeholderFor(action.label);
      return (
        <View
          testID={id("input-row")}
          style={{ ...look.inputRowStyle, ...look.inputRowMotionStyle(phase() === "entering" ? "entering" : "shown") }}
        >
          <BackButton
            testID={id("input-back")}
            label={copy().backLabel}
            look={look}
            onPress={() => {
              leaveInputModeToActions();
            }}
          />
          {action.icon !== undefined ? (
            <View testID={id("input-icon")} style={look.inputIconSlotStyle}>
              {action.icon}
            </View>
          ) : null}
          <Input
            ref={(node: InputRef) => {
              inputRef = node;
            }}
            testID={id("input")}
            value={inputValue()}
            placeholder={placeholder}
            accessibilityLabel={placeholder}
            autoFocus
            submitBehavior="submit"
            style={look.inputStyle(windowSize()?.width ?? 0)}
            focusStyle={look.inputFocusStyle}
            onChange={(e: { value: string }) => inputValue.set(e.value)}
            onSubmit={() => handleSubmitInlineInput()}
            onCompositionChange={(e: { composing: boolean; text: string }) => composing.set(e.composing)}
          />
          <ToneButton
            testID={id("submit")}
            variant="primary"
            size="sm"
            disabled={!resolveSelectionCanSubmit(inputValue())}
            accessibilityLabel={submitLabel}
            onPress={handleSubmitInlineInput}
            style={look.submitButtonStyle}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text style={look.submitTextStyle}>{submitLabel}</Text>
              <ToneIcon
                name="corner-down-left"
                size={11}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.submitIconTint}
              />
            </View>
          </ToneButton>
        </View>
      );
    }
    return (
      <View
        testID={id("actions")}
        style={{ ...look.actionsRowStyle, ...look.actionsRowMotionStyle(phase() === "entering" ? "entering" : "shown") }}
      >
        <Each of={props.actions} key={(action) => action.id}>
          {(action) => (
            <ActionItem
              testID={id(`action-${action().id}`)}
              item={action()}
              look={look}
              dividerId={action().dividerBefore ? id(`divider-${action().id}`) : undefined}
              shortcutId={action().shortcut !== undefined ? id(`shortcut-${action().id}`) : undefined}
              onPressStart={() => {
                pressing = true;
                cancelPendingClear();
              }}
              onPressEnd={() => {
                pressing = false;
              }}
              onPress={() => onActionPress(action())}
            />
          )}
        </Each>
      </View>
    );
  };

  const bar = (): JSX.Element => (
    <View
      testID={id("bar")}
      role="toolbar"
      accessibilityLabel={copy().ariaLabel}
      style={{ ...look.barMotionStyle(phase(), placement()), ...look.overlayChildStyle }}
    >
      <ToneGlass testID={id("glass")} tier="floating" rounded="md" interactive={!look.motion.reduced} style={look.barStyle}>
        {renderContent()}
      </ToneGlass>
    </View>
  );

  const overlay = (): JSX.Element => (
    <Overlay
      anchor={anchor()}
      placement="top"
      align="center"
      offset={offset()}
      margin={12}
      closing={phase() === "exiting"}
      onCancel={handleToolbarEscape}
      onPressOutside={handlePressOutside}
      onPosition={handleOverlayPosition}
    >
      {bar()}
    </Overlay>
  );

  const hasChildren = props.children !== undefined;

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={{ position: "relative" }}
    >
      {hasChildren ? (
        <View
          testID={id("host")}
          ref={(node: ViewRef) => {
            hostRef = node;
          }}
          selectable={!props.disabled}
          onSelectionChange={handleSelectionChange}
          style={{ width: "100%" }}
        >
          {props.children}
        </View>
      ) : null}
      {mounted() ? overlay() : null}
    </View>
  );
}

/** 28pt ghost back button of the inline input row (hover fill, muted → ink glyph). */
function BackButton(props: {
  testID?: string;
  label: string;
  look: ReturnType<typeof selectionToolbarLook>;
  onPress: () => void;
}) {
  const hovered = signal(false);
  return (
    <Button
      testID={props.testID}
      accessibilityLabel={props.label}
      style={props.look.backButtonStyle(hovered())}
      focusVisibleStyle={props.look.focusVisibleStyle}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={props.onPress}
    >
      <ToneIcon
        name="arrow-left"
        size={13}
        strokeWidth={TONE_ICON_STROKE}
        absoluteStrokeWidth
        tint={props.look.backIconTint(hovered())}
      />
    </Button>
  );
}

/** One action button (optional divider, icon, label and shortcut chip). */
function ActionItem(props: {
  testID?: string;
  item: ToneSelectionAction;
  look: ReturnType<typeof selectionToolbarLook>;
  dividerId?: string;
  shortcutId?: string;
  onPressStart: () => void;
  onPressEnd: () => void;
  onPress: () => void;
}) {
  const hovered = signal(false);
  const destructive = (): boolean => !!props.item.destructive;
  const disabled = (): boolean => !!props.item.disabled;
  return (
    <>
      {props.item.dividerBefore ? (
        <View
          testID={props.dividerId}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={props.look.dividerStyle}
        />
      ) : null}
      <Button
        testID={props.testID}
        disabled={disabled()}
        accessibilityLabel={props.item.label}
        style={props.look.actionButtonStyle(destructive(), disabled())}
        hoverStyle={props.look.actionHoverStyle(destructive(), disabled())}
        focusVisibleStyle={props.look.focusVisibleStyle}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        onPressDown={() => props.onPressStart()}
        onPressUp={() => props.onPressEnd()}
        onPress={() => props.onPress()}
      >
        {props.item.icon !== undefined ? (
          <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>{props.item.icon}</View>
        ) : null}
        <Text style={props.look.actionLabelStyle(destructive())}>{props.item.label}</Text>
        {props.item.shortcut !== undefined ? (
          <ToneKbd testID={props.shortcutId} label={props.item.shortcut} size="sm" style={props.look.shortcutStyle} />
        ) : null}
      </Button>
    </>
  );
}

export const SelectionToolbar = ToneSelectionToolbar;
export type SelectionToolbarProps = ToneSelectionToolbarProps;
export default ToneSelectionToolbar;
