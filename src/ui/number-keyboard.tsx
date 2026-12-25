/**
 * ToneNumberKeyboard — Tone UI's custom numeric keypad on NSH Views, Text,
 * Canvas glyphs and `Overlay` (bucket B: View + Button grid).
 *
 * Modes: `"default"` renders a 3-column pad (first nine digits in three rows,
 * then extra key / hide key / spacer, the last digit and backspace);
 * `"sidebar"` keeps the 3-column digit area on the left and adds a right
 * column with Delete and a primary bevel Confirm CTA. Keys are 48pt tall with
 * 6pt gaps, 19pt/500 tabular numerals and press scale 0.98.
 *
 * Layout: `inline` renders the panel in flow (closed unmounts it); otherwise
 * the panel is bottom-docked in a full-width `Overlay` with the popover shadow.
 * Both apply safe-area padding (docked: start/end `max(8, safe-*)`, bottom
 * `max(10, safe-bottom)`). A header row shows when `title` or `onClose` is
 * set: title text plus a chevron-down close button.
 *
 * Behavior: digit / extra keys call `onInput(key)`; Delete fires `onDelete` on
 * tap, and while held repeats after 420ms then every 75ms until released,
 * cancelled on leave/blur; a long-press does not also fire a tap. With
 * `shuffle`, the ten digits are re-permuted with Fisher–Yates whenever the
 * keyboard opens or `shuffle` changes. Sidebar Confirm calls `onConfirm`
 * unless `confirmDisabled`. `disabled` dims the panel to 45% and blocks all
 * interaction.
 *
 * NSH deviations are documented in `docs-site/src/content/api/number-keyboard.*.md`:
 * no haptic/sound engine (`haptic`/`sound` are accepted as no-ops), no Motion
 * slide/opacity entrance animation or key-position shuffle spring (keys
 * reorder through keyed rendering), the inline panel hides/shows without a
 * collapse animation, and the backspace glyph is drawn locally because
 * `delete` is not in the bundled Lucide subset.
 */
import {
  Canvas,
  cleanup,
  effect,
  locale as nshLocale,
  Overlay,
  Path2D,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  NUMBER_KEYBOARD_BASE_DIGITS,
  NUMBER_KEYBOARD_HOLD_MS,
  NUMBER_KEYBOARD_REPEAT_MS,
  numberKeyboardLook,
  read,
  resolveNumberKeyboardBottomLeft,
  resolveNumberKeyboardCloseLabel,
  resolveNumberKeyboardConfirmLabel,
  resolveNumberKeyboardDeleteLabel,
  resolveNumberKeyboardDigits,
  resolveNumberKeyboardGroupLabel,
  shouldShowNumberKeyboardHeader,
  type Live,
  type NumberKeyboardBottomLeft,
  type ToneNumberKeyboardMode,
} from "../looks";
import { ToneIcon } from "../icons";

export type { NumberKeyboardBottomLeft, ToneNumberKeyboardMode };

export interface ToneNumberKeyboardProps {
  /** Visibility of the pad (`true` default): the docked overlay when open, or the inline panel. */
  open?: Live<boolean | undefined>;
  /** Close handler; shows the header close button and, in default mode without an extra key, the hide key. */
  onClose?: () => void;
  /** Fired whenever a digit or extra key is pressed. */
  onInput: (key: string) => void;
  /** Fired on backspace tap or repeated long-press hold. */
  onDelete?: () => void;
  /** Fired on sidebar Confirm press. */
  onConfirm?: () => void;
  /** `"default"` 3-column pad; `"sidebar"` adds a right-hand Delete + Confirm column. */
  mode?: Live<ToneNumberKeyboardMode | undefined>;
  /** Bottom-left extra key (default `"."`); pass `null` or `""` to hide. */
  extraKey?: Live<string | null | undefined>;
  /** Randomize the ten digit positions whenever the keyboard opens / this changes. */
  shuffle?: Live<boolean | undefined>;
  /** Optional header title (also the default group label). */
  title?: Live<string | undefined>;
  /** Confirm CTA label override (default "Done" / "完成"). */
  confirmLabel?: Live<string | undefined>;
  /** Disable the sidebar Confirm CTA. */
  confirmDisabled?: Live<boolean | undefined>;
  /** Render in flow (unmounts when `open` is false) instead of docking to the bottom overlay. */
  inline?: Live<boolean | undefined>;
  /** Dim and block all interaction on the keyboard. */
  disabled?: Live<boolean | undefined>;
  /** Accepted for parity; NSH has no haptic engine. */
  haptic?: Live<boolean | undefined>;
  /** Accepted for parity; NSH has no sound engine. */
  sound?: Live<boolean | undefined>;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  class?: string;
  className?: string;
  /** Group label override; defaults to `title` or "Number keyboard" / "数字键盘". */
  accessibilityLabel?: string | null;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
  /** Root testID; parts `${testID}-overlay`, `-header`, `-title`, `-close`, `-grid`, `-row-4`, `-sidebar-left`, `-sidebar-right`, `-key-${digit}`, `-key-${digit}-text`, `-key-extra`, `-key-close`, `-key-spacer`, `-key-delete`, `-key-confirm`, `-key-confirm-text`. */
  testID?: string;
}

/** Backspace glyph on the 24 × 24 grid (Lucide "delete" geometry), stroked at 1.5. */
function DeleteGlyph(props: { size: number; tint: string; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      style={{ width: props.size, height: props.size, pointerEvents: "none" }}
      draw={(cx: any, { width }: { width: number }) => {
        const scale = width / 24;
        cx.scale(scale, scale);
        cx.strokeStyle = props.tint;
        cx.lineWidth = 1.5;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke(
          new Path2D(
            "M10 5a2 2 0 0 0-1.344.519l-6.524 5.584a1 1 0 0 0 0 1.794l6.524 5.584A2 2 0 0 0 10 19h9a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z",
          ),
        );
        cx.stroke(new Path2D("m12 9 6 6"));
        cx.stroke(new Path2D("m18 9-6 6"));
      }}
    />
  );
}

export function ToneNumberKeyboard(props: ToneNumberKeyboardProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const open = () => read(props.open) ?? true;
  const inline = () => !!read(props.inline);
  const disabled = () => !!read(props.disabled);
  const mode = (): ToneNumberKeyboardMode => read(props.mode) ?? "default";
  const locale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const title = () => read(props.title);
  const extraKey = () => {
    const value = read(props.extraKey);
    return value === undefined ? "." : value;
  };
  const hasExtra = () => Boolean(extraKey());
  const hasClose = () => typeof props.onClose === "function";
  const shuffle = () => !!read(props.shuffle);
  const confirmDisabled = () => !!read(props.confirmDisabled);
  const bottomLeft = (): NumberKeyboardBottomLeft =>
    resolveNumberKeyboardBottomLeft(extraKey(), hasClose());
  const showHeader = () => shouldShowNumberKeyboardHeader(title(), hasClose());
  const groupLabel = () => resolveNumberKeyboardGroupLabel(locale(), title());
  const closeLabel = () => resolveNumberKeyboardCloseLabel(locale());
  const resolvedAccessibilityLabel = () => {
    const override = props.accessibilityLabel;
    if (override === null) return undefined;
    return override !== undefined ? override : groupLabel();
  };
  const deleteLabel = () => resolveNumberKeyboardDeleteLabel(locale());
  const confirmLabel = () =>
    resolveNumberKeyboardConfirmLabel(locale(), read(props.confirmLabel));

  const look = numberKeyboardLook({
    mode,
    inline,
    disabled,
    confirmDisabled,
    style: props.style,
  });

  const digits = signal<string[]>([...NUMBER_KEYBOARD_BASE_DIGITS]);
  const contentWidth = signal(0);
  const hoveredClose = signal<"header-close" | "key-close" | null>(null);

  const rowDigits = (row: number) => digits().slice(row * 3, row * 3 + 3);
  const lastDigit = () => digits()[9] ?? "0";

  effect(() => {
    if (open()) {
      digits.set(resolveNumberKeyboardDigits(shuffle()));
    }
  });

  let holdTimeout: ReturnType<typeof setTimeout> | undefined;
  let holdInterval: ReturnType<typeof setInterval> | undefined;
  let longPressFired = false;

  const clearHoldTimers = () => {
    if (holdTimeout !== undefined) {
      clearTimeout(holdTimeout);
      holdTimeout = undefined;
    }
    if (holdInterval !== undefined) {
      clearInterval(holdInterval);
      holdInterval = undefined;
    }
  };
  const cancelHold = () => {
    clearHoldTimers();
    longPressFired = false;
  };
  cleanup(() => clearHoldTimers());

  const handleKeyPress = (key: string) => {
    if (disabled()) return;
    props.onInput(key);
  };
  const handleDeleteStart = () => {
    if (disabled() || !props.onDelete) return;
    longPressFired = false;
    clearHoldTimers();
    holdTimeout = setTimeout(() => {
      holdTimeout = undefined;
      if (disabled() || !props.onDelete) return;
      longPressFired = true;
      props.onDelete?.();
      holdInterval = setInterval(() => {
        if (disabled() || !props.onDelete) {
          clearHoldTimers();
          return;
        }
        props.onDelete?.();
      }, NUMBER_KEYBOARD_REPEAT_MS);
    }, NUMBER_KEYBOARD_HOLD_MS);
  };
  const handleDeletePress = () => {
    clearHoldTimers();
    if (longPressFired) {
      longPressFired = false;
      return;
    }
    if (disabled() || !props.onDelete) return;
    props.onDelete();
  };
  const handleConfirm = () => {
    if (confirmDisabled() || disabled()) return;
    props.onConfirm?.();
  };
  const handleClose = () => {
    if (disabled()) return;
    props.onClose?.();
  };

  const renderDigitKey = (
    digit: () => string,
    span: () => number = () => 1,
    fitWidth: () => number = () => 0,
  ): JSX.Element => (
    <View
      testID={base(`key-${digit()}`)}
      role="button"
      focusable={!disabled()}
      onPress={() => handleKeyPress(digit())}
      style={look.keySpanStyle(span(), fitWidth())}
      activeStyle={look.keyActiveStyle}
      focusVisibleStyle={look.keyFocusVisibleStyle}
    >
      <Text testID={base(`key-${digit()}-text`)} style={look.keyTextStyle}>
        {digit()}
      </Text>
    </View>
  );

  const renderExtraKey = (sidebar: boolean): JSX.Element => (
    <View
      testID={base("key-extra")}
      role="button"
      focusable={!disabled()}
      onPress={() => handleKeyPress(extraKey() ?? "")}
      style={sidebar ? look.keyStyle : look.extraKeyStyle}
      hoverStyle={sidebar ? undefined : look.flatKeyHoverStyle}
      activeStyle={look.keyActiveStyle}
      focusVisibleStyle={sidebar ? look.keyFocusVisibleStyle : look.flatKeyFocusVisibleStyle}
    >
      <Text testID={base("key-extra-text")} style={look.keyTextStyle}>
        {extraKey() ?? ""}
      </Text>
    </View>
  );

  const renderDeleteKey = (sidebar: boolean): JSX.Element => (
    <View
      testID={base("key-delete")}
      role="button"
      focusable={!disabled()}
      accessibilityLabel={deleteLabel()}
      onPressDown={handleDeleteStart}
      onPressUp={() => clearHoldTimers()}
      onMouseLeave={() => cancelHold()}
      onBlur={() => cancelHold()}
      onPress={handleDeletePress}
      style={sidebar ? look.sidebarDeleteKeyStyle : look.deleteKeyStyle}
      hoverStyle={sidebar ? undefined : look.flatKeyHoverStyle}
      activeStyle={look.keyActiveStyle}
      focusVisibleStyle={sidebar ? look.keyFocusVisibleStyle : look.flatKeyFocusVisibleStyle}
    >
      <DeleteGlyph
        testID={base("key-delete-glyph")}
        size={19}
        tint={look.deleteIconTint}
      />
    </View>
  );

  const renderBottomCloseKey = (): JSX.Element => (
    <View
      testID={base("key-close")}
      role="button"
      focusable={!disabled()}
      accessibilityLabel={closeLabel()}
      onPress={handleClose}
      onMouseEnter={() => hoveredClose.set("key-close")}
      onMouseLeave={() => {
        if (hoveredClose() === "key-close") hoveredClose.set(null);
      }}
      style={look.extraKeyStyle}
      hoverStyle={look.flatKeyHoverStyle}
      activeStyle={look.keyActiveStyle}
      focusVisibleStyle={look.flatKeyFocusVisibleStyle}
    >
      <ToneIcon
        name="chevron-down"
        size={19}
        tint={look.closeIconTint(hoveredClose() === "key-close")}
      />
    </View>
  );

  const renderHeaderClose = (): JSX.Element => (
    <View
      testID={base("close")}
      role="button"
      focusable={!disabled()}
      accessibilityLabel={closeLabel()}
      onPress={handleClose}
      onMouseEnter={() => hoveredClose.set("header-close")}
      onMouseLeave={() => {
        if (hoveredClose() === "header-close") hoveredClose.set(null);
      }}
      style={look.closeButtonStyle}
      hoverStyle={look.closeButtonHoverStyle}
      focusVisibleStyle={look.closeButtonFocusVisibleStyle}
    >
      <ToneIcon
        name="chevron-down"
        size={16}
        tint={look.closeIconTint(hoveredClose() === "header-close")}
      />
    </View>
  );

  const renderConfirmKey = (): JSX.Element => (
    <View
      testID={base("key-confirm")}
      role="button"
      focusable={!confirmDisabled() && !disabled()}
      disabled={confirmDisabled()}
      accessibilityState={{ disabled: confirmDisabled() }}
      onPress={handleConfirm}
      style={look.confirmKeyStyle}
      hoverStyle={look.confirmHoverStyle}
      activeStyle={look.confirmActiveStyle}
      focusVisibleStyle={look.confirmFocusVisibleStyle}
    >
      <Text testID={base("key-confirm-text")} style={look.confirmTextStyle}>
        {confirmLabel()}
      </Text>
    </View>
  );

  const renderDigitRow = (row: number): JSX.Element => (
    <View testID={base(`row-${row + 1}`)} style={look.rowStyle}>
      <Each of={rowDigits(row)} key={(digit) => digit}>
        {(digit) => renderDigitKey(digit)}
      </Each>
    </View>
  );

  const renderDefaultGrid = (): JSX.Element => (
    <>
      {renderDigitRow(0)}
      {renderDigitRow(1)}
      {renderDigitRow(2)}
      <View testID={base("row-4")} style={look.rowStyle}>
        <If when={bottomLeft() === "extra"}>{() => renderExtraKey(false)}</If>
        <If when={bottomLeft() === "close"}>{() => renderBottomCloseKey()}</If>
        <If when={bottomLeft() === "spacer"}>
          {() => <View testID={base("key-spacer")} style={look.spacerStyle} />}
        </If>
        {renderDigitKey(() => lastDigit())}
        {renderDeleteKey(false)}
      </View>
    </>
  );

  const renderSidebarGrid = (): JSX.Element => (
    <>
      <View testID={base("sidebar-left")} style={look.sidebarLeftStyle(contentWidth())}>
        {renderDigitRow(0)}
        {renderDigitRow(1)}
        {renderDigitRow(2)}
        <View testID={base("row-4")} style={look.rowStyle}>
          <If
            when={hasExtra()}
            else={renderDigitKey(() => lastDigit())}
          >
            {() => (
              <>
                {renderDigitKey(() => lastDigit(), () => 2, () => contentWidth())}
                {renderExtraKey(true)}
              </>
            )}
          </If>
        </View>
      </View>
      <View testID={base("sidebar-right")} style={look.sidebarRightStyle(contentWidth())}>
        {renderDeleteKey(true)}
        {renderConfirmKey()}
      </View>
    </>
  );

  const renderPanel = (): JSX.Element => (
    <View
      testID={props.testID}
      role="group"
      disabled={disabled()}
      accessibilityLabel={resolvedAccessibilityLabel()}
      accessibilityState={{ disabled: disabled() }}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <If when={showHeader()}>
        {() => (
          <View testID={base("header")} style={look.headerStyle}>
            <Text testID={base("title")} style={look.titleStyle}>
              {title() ?? ""}
            </Text>
            <If when={hasClose()}>{() => renderHeaderClose()}</If>
          </View>
        )}
      </If>
      <View
        testID={base("grid")}
        style={look.gridStyle}
        onLayout={(e) => {
          const width = e.bounds.size.width;
          if (Number.isFinite(width) && width > 0) contentWidth.set(width);
        }}
      >
        <If when={mode() === "sidebar"}>{() => renderSidebarGrid()}</If>
        <If when={mode() !== "sidebar"}>{() => renderDefaultGrid()}</If>
      </View>
    </View>
  );

  return (
    <>
      <If when={inline()}>
        {() => <If when={open()}>{() => renderPanel()}</If>}
      </If>
      <If when={!inline()}>
        {() => (
          <If when={open()}>
            {() => (
              <Overlay testID={base("overlay")} style={look.overlayStyle}>
                {renderPanel()}
              </Overlay>
            )}
          </If>
        )}
      </If>
    </>
  );
}

export const NumberKeyboard = ToneNumberKeyboard;
export type NumberKeyboardProps = ToneNumberKeyboardProps;
export default ToneNumberKeyboard;
