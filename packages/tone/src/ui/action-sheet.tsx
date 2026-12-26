/**
 * ToneActionSheet — Tone UI's bottom action sheet on `nsh/base` `Sheet`
 * (catalog "Action Sheet" 底部操作表, registry item `mobile`, source module
 * `mobile.tsx`, bucket A: View).
 *
 * A bottom paper (`popover` fill, 1pt `tone-border` light /
 * `tone-border-strong` dark top rule, `radii.xl` 22pt top-only continuous
 * corners, `shadowPopover`, up to 672pt wide, 85% of the screen tall) that
 * holds a grabber pill (36×4pt `tone-border-strong`), an optional header
 * (title 15/600 ink with −0.015em tracking, description 14pt muted at 1.75
 * leading, ghost `x` close button, 1pt `tone-border` bottom rule), and a
 * scrolling body with 10pt gaps: the action group (1pt `tone-border`,
 * `radii.lg` 16pt continuous corners, `surface` fill, clipped) of full-width
 * 48pt-min buttons — 16×12pt padding, 10pt gap, 16pt leading icon and a
 * 15pt/500 label in ink (`tone-danger-ink` when destructive), hairline
 * `tone-border-subtle` dividers between rows, `tone-hover` on hover and
 * `tone-active` while pressed, 0.45 dim and no presses when disabled — and
 * the Cancel button (secondary paper: `surface`, 1pt `tone-border-strong`,
 * `shadowXs`, `radii.md` 10pt corners, 46pt min height, 15pt/600 ink label
 * `取消` / `Cancel`).
 *
 * Without `contained` the sheet is a modal `nsh/base` `Sheet` (`side="bottom"`,
 * centred, capped to 672pt): its own slide/fade motion, scrim backdrop,
 * focus trap/return, Escape/back/backdrop dismissal and dialog naming.
 * With `contained` it fills the nearest positioned ancestor instead
 * (`absolute` layer at `tone-z-dock` 40 over a `tone-scrim` backdrop): the
 * panel slides up from 100% (opacity 0.92 → 1) over the 300ms drawer curve
 * and exits to 100% (opacity 0.85) over 220ms `exitSpatial` while the
 * backdrop fades in over 220ms `out` and out over 110ms `exit`, after which
 * the layer unmounts; reduced motion fades opacity only over 120ms, instant
 * cuts; Escape (through NSH `keymap`) and a backdrop press call `onClose`.
 *
 * Picking an enabled action calls `onClose()` first, then `onSelect()`.
 * Disabled actions refuse presses. Tone's warning haptic for destructive
 * choices is not played (the library does not import `nsh/mobile`, TONE-024).
 */
import {
  cleanup,
  effect,
  keymap,
  Scroll,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Sheet } from "nsh/base";
import {
  actionSheetLook,
  type ActionSheetItemState,
  type ActionSheetPhase,
  type Live,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export {
  ACTION_SHEET_ACTION_GAP,
  ACTION_SHEET_ACTION_MIN_HEIGHT,
  ACTION_SHEET_ACTION_PAD_X,
  ACTION_SHEET_ACTION_PAD_Y,
  ACTION_SHEET_BODY_CLOSE_END_PAD,
  ACTION_SHEET_BODY_MIN_PAD_BOTTOM,
  ACTION_SHEET_BODY_PAD_TOP,
  ACTION_SHEET_CANCEL_MIN_HEIGHT,
  ACTION_SHEET_CANCEL_PAD_X,
  ACTION_SHEET_CLOSE_INSET,
  ACTION_SHEET_CONTAINED_MAX_HEIGHT,
  ACTION_SHEET_DESCRIPTION_LEADING,
  ACTION_SHEET_DISABLED_OPACITY,
  ACTION_SHEET_FLOATING_MAX_HEIGHT,
  ACTION_SHEET_GAP,
  ACTION_SHEET_HANDLE_H,
  ACTION_SHEET_HANDLE_PAD_BOTTOM,
  ACTION_SHEET_HANDLE_PAD_TOP,
  ACTION_SHEET_HANDLE_PAD_X,
  ACTION_SHEET_HANDLE_RADIUS,
  ACTION_SHEET_HANDLE_W,
  ACTION_SHEET_HEADER_COPY_GAP,
  ACTION_SHEET_HEADER_GAP,
  ACTION_SHEET_HEADER_PAD_BOTTOM,
  ACTION_SHEET_HEADER_PAD_TOP,
  ACTION_SHEET_HEADING_TRACKING,
  ACTION_SHEET_ICON_SIZE,
  ACTION_SHEET_MAX_WIDTH,
  ACTION_SHEET_PANEL_PAD_X,
  ACTION_SHEET_PRESS_SCALE,
  ACTION_SHEET_TRANSITION_MS,
  actionSheetBodyPaddingBottom,
  actionSheetLook,
  resolveActionSheetCancelLabel,
  resolveActionSheetCloseLabel,
  resolveActionSheetHandleLabel,
  resolveActionSheetLabel,
  resolveActionSheetMotion,
} from "../looks";
export type {
  ActionSheetItemState,
  ActionSheetLook,
  ActionSheetLookOptions,
  ActionSheetMotionSpec,
  ActionSheetPhase,
} from "../looks";

export interface ToneActionSheetItem {
  /** Stable action id (used in test ids and logs). */
  id: string;
  /** Visible row label; also its accessible name. */
  label: string;
  /** Bundled Lucide icon name (tinted ink / `tone-danger-ink`) or a custom node rendered in the 16pt slot. */
  icon?: ToneIconName | JSX.Element | JSX.Element[];
  /** Destructive action: label and bundled icon turn `tone-danger-ink`. */
  destructive?: boolean;
  /** Disabled action: dimmed to 0.45 and takes no presses. */
  disabled?: boolean;
  /** Called after `onClose()` when the action is chosen. */
  onSelect: () => void;
}

export interface ToneActionSheetProps {
  /** Controlled visibility (the app owns it and closes on `onClose`). */
  open: boolean;
  /** The sheet asked to close: Cancel, the close button, Escape/back, a backdrop press, or an action was picked. */
  onClose: () => void;
  /** Header title; also the dialog's accessible name when non-empty. */
  title?: string;
  /** Supporting copy under the title. */
  description?: string;
  /** Action rows in order. */
  actions: ReadonlyArray<ToneActionSheetItem>;
  /** Cancel button label (default 取消 / Cancel). */
  cancelLabel?: string;
  /** Render inside the nearest positioned ancestor instead of a modal sheet over the window. */
  contained?: boolean;
  /** Locale for built-in copy (取消 / Cancel, 关闭操作表 / Close action sheet, 操作表 / Action sheet, 操作表手柄 / Action sheet handle). */
  locale?: string;
  /** Extra classes on the panel. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Panel test id; suffixes listed in the docs (`-root`, `-header`, `-title`, `-description`, `-close`, `-body`, `-group`, `-action-<id>`, `-action-<id>-icon`, `-action-<id>-label`, `-cancel`, `-cancel-label`; contained adds `-backdrop`, `-panel`, `-handle-area`, `-handle`). */
  testID?: string;
  /** Extra panel style merged last over the paper. */
  style?: Live<ViewStyle | undefined>;
  /** Extra backdrop style over `tone-scrim`. */
  backdropStyle?: ViewStyle;
}

/**
 * ToneActionSheet: a bottom sheet of full-width actions over a Cancel button,
 * wrapping `nsh/base` `Sheet` (modal) or an absolute layer over a scrim
 * (contained).
 */
export function ToneActionSheet(props: ToneActionSheetProps): JSX.Element {
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const open = () => !!props.open;
  const contained = () => !!props.contained;

  const look = actionSheetLook({
    locale: () => props.locale,
    title: () => props.title,
    description: () => props.description,
    cancelLabel: () => props.cancelLabel,
    contained,
    style: props.style,
    backdropStyle: props.backdropStyle,
  });

  // Contained layer phase machine: mount on open (entering → shown), exit → unmount.
  const initialOpen = open();
  let prevOpen = initialOpen;
  let mountedValue = initialOpen;
  const mounted = signal(initialOpen);
  const phase = signal<ActionSheetPhase>(initialOpen ? "shown" : "hidden");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setPhase = (next: ActionSheetPhase) => {
    phase.set(next);
  };

  effect(() => {
    const isOpen = open();
    if (isOpen === prevOpen) return;
    prevOpen = isOpen;
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (isOpen) {
      mountedValue = true;
      mounted.set(true);
      setPhase("entering");
      timer = setTimeout(
        () => {
          timer = undefined;
          if (prevOpen) setPhase("shown");
        },
        look.motion.enterMs > 0 ? 16 : 0
      );
      return;
    }
    if (!mountedValue) return;
    setPhase("exiting");
    timer = setTimeout(
      () => {
        timer = undefined;
        if (prevOpen) return;
        mountedValue = false;
        mounted.set(false);
        setPhase("hidden");
      },
      look.exitDurationMs
    );
  });
  cleanup(() => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  });

  const close = () => {
    props.onClose();
  };

  // Escape closes a contained sheet (the modal Sheet handles its own Escape).
  effect(() => {
    if (!contained() || !mounted()) return;
    const unbind = keymap.bind("escape", () => close(), { when: "always", overFocused: true });
    cleanup(unbind);
  });

  const pick = (action: ToneActionSheetItem) => {
    if (action.disabled) return;
    untracked(() => {
      close();
      action.onSelect();
    });
  };

  const rowState = (action: ToneActionSheetItem, index: number): ActionSheetItemState => ({
    destructive: !!action.destructive,
    disabled: !!action.disabled,
    first: index === 0,
  });

  const actionRow = (action: ToneActionSheetItem, index: number): JSX.Element => {
    const st = rowState(action, index);
    return (
      <Button
        testID={id(`action-${action.id}`)}
        disabled={st.disabled}
        accessibilityLabel={action.label}
        style={look.actionStyle(st)}
        hoverStyle={look.actionHoverStyle(st)}
        activeStyle={look.actionActiveStyle(st)}
        focusVisibleStyle={look.focusVisibleStyle}
        onPress={() => pick(action)}
      >
        <View style={look.actionContentStyle}>
          {action.icon !== undefined ? (
            <View testID={id(`action-${action.id}-icon`)} style={look.actionIconStyle}>
              {typeof action.icon === "string" ? (
                <ToneIcon
                  name={action.icon as ToneIconName}
                  size={16}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={look.actionIconTint(st)}
                />
              ) : (
                action.icon
              )}
            </View>
          ) : null}
          <Text testID={id(`action-${action.id}-label`)} style={look.actionLabelStyle(st)}>
            {action.label}
          </Text>
        </View>
      </Button>
    );
  };

  const header = (): JSX.Element | null => {
    if (!look.hasHeader) return null;
    return (
      <View testID={id("header")} style={look.headerStyle}>
        <View testID={id("header-copy")} style={look.headerCopyStyle}>
          {look.title !== undefined ? (
            <Text testID={id("title")} style={look.titleStyle}>
              {look.title}
            </Text>
          ) : null}
          {look.description !== undefined ? (
            <Text testID={id("description")} style={look.descriptionStyle}>
              {look.description}
            </Text>
          ) : null}
        </View>
        <ToneButton
          testID={id("close")}
          variant="ghost"
          size="icon-sm"
          icon="x"
          accessibilityLabel={look.closeLabel}
          onPress={close}
        />
      </View>
    );
  };

  const floatingClose = (): JSX.Element | null => {
    if (look.hasHeader) return null;
    return (
      <View testID={id("close-slot")} style={look.closeSlotStyle}>
        <ToneButton
          testID={id("close")}
          variant="ghost"
          size="icon-sm"
          icon="x"
          accessibilityLabel={look.closeLabel}
          onPress={close}
        />
      </View>
    );
  };

  const body = (): JSX.Element => (
    <Scroll
      testID={id("body")}
      scrollbar={false}
      bounces={false}
      style={look.bodyScrollStyle}
      contentStyle={look.bodyContentStyle}
    >
      <View testID={id("group")} style={look.groupStyle}>
        {props.actions.map((action, index) => actionRow(action, index))}
      </View>
      <Button
        testID={id("cancel")}
        accessibilityLabel={look.cancelLabel}
        style={look.cancelStyle}
        hoverStyle={look.cancelHoverStyle}
        activeStyle={look.cancelActiveStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        onPress={close}
      >
        <Text testID={id("cancel-label")} style={look.cancelTextStyle}>
          {look.cancelLabel}
        </Text>
      </Button>
    </Scroll>
  );

  const column = (forModal: boolean): JSX.Element => (
    <View testID={id("root")} style={{ ...look.rootStyle, ...(forModal ? look.modalPaperStyle : {}) }}>
      {floatingClose()}
      {header()}
      {body()}
    </View>
  );

  if (contained()) {
    return (
      <>
        {mounted() ? (
          <View testID={props.testID} style={look.layerStyle}>
            <View
              testID={id("backdrop")}
              accessible={false}
              focusable={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              onPress={close}
              style={{ ...look.backdropStyle, ...look.backdropMotionStyle(phase()) }}
            />
            <View
              testID={id("panel")}
              role="dialog"
              accessibilityLabel={look.dialogLabel}
              style={{ ...look.panelStyle, ...look.panelMotionStyle(phase()) }}
            >
              <View testID={id("handle-area")} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={look.handleAreaStyle}>
                <View testID={id("handle")} style={look.handleStyle} />
              </View>
              {column(false)}
            </View>
          </View>
        ) : null}
      </>
    );
  }

  return (
    <Sheet
      testID={props.testID}
      open={open()}
      side="bottom"
      autoFocus={false}
      closeOnEscape
      closeOnBackdropPress
      closeOnSwipe={false}
      accessibilityLabel={look.dialogLabel}
      popupStyle={look.modalPanelStyle}
      popupClass={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      backdropStyle={look.sheetBackdropStyle}
      grabber
      grabberStyle={look.handleAreaStyle}
      grabberContent={<View style={look.handleStyle} />}
      grabberAccessibilityLabel={look.handleLabel}
      onOpenChange={(e) => {
        if (!e.open) close();
      }}
    >
      {column(true)}
    </Sheet>
  );
}

export const ActionSheet = ToneActionSheet;
export type ActionSheetProps = ToneActionSheetProps;
export type ActionSheetItem = ToneActionSheetItem;
export default ToneActionSheet;
