/**
 * ToneFloatingBar — Tone UI's bottom selection/action dock on NSH Views.
 *
 * A pill surface on `floatingBarLook` (floating glass, pill corners) holding
 * an optional primary count pill with a supporting label, the caller's
 * action buttons and an optional ghost clear button. Entering rises 16pt and
 * scales from 0.96 on the snappy spring; exiting fades, drops 10pt and
 * scales to 0.97. Count changes run under NSH `LayoutAnimation` so the pill
 * and bar resize smoothly. `position="fixed"` docks it bottom-centre over the
 * window above the safe area and software keyboard; `dismissOnEscape` opts
 * into Escape calling `onClear` (off by default so non-modal bars don't
 * hijack Escape).
 */
import {
  cleanup,
  effect,
  keymap,
  LayoutAnimation,
  locale as nshLocale,
  Overlay,
  reduceMotion,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  floatingBarLook,
  read,
  type Live,
  type ToneFloatingBarPhase,
  type ToneFloatingBarPosition,
} from "../looks";
import { ToneButton } from "./button";

export interface ToneFloatingBarProps {
  /** Whether the bar is shown; false→true animates in and true→false animates out. */
  open: boolean;
  /** Selected item count in the primary pill (the count group hides while unset). */
  count?: number;
  /** Supporting copy beside the count (e.g. `"selected"` / `"项已选"`). */
  label?: string;
  /** Shows the ghost clear button and handles its presses (and Escape with `dismissOnEscape`). */
  onClear?: () => void;
  /** Opt-in Escape dismissal for floating selection bars (default false so non-modal bars don't hijack Escape). */
  dismissOnEscape?: boolean;
  /** Accessible name of the bar region (default `"Floating action bar"` / `"浮动操作栏"`). */
  ariaLabel?: string;
  /** Action buttons and other content after the count group. */
  children?: JSX.Element | JSX.Element[];
  /** Inline flow (default) or a fixed bottom-centred dock over the window. */
  position?: ToneFloatingBarPosition;
  /** Base bottom offset of a fixed dock in points (default 20); the safe area is added and the keyboard inset respected. */
  bottomOffset?: Live<number | undefined>;
  /** Locale for built-in copy; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name of the clear button (default `"Clear selection"` / `"清除选择"`). */
  clearLabel?: string;
  /** Extra style on the bar surface over the look's. */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes on the bar. */
  class?: string;
  className?: string;
  /** Bar id; suffixes: `-dock`, `-count`, `-count-value`, `-label`, `-content`, `-clear`. */
  testID?: string;
}

export function ToneFloatingBar(props: ToneFloatingBarProps) {
  const initiallyOpen = !!read(props.open as Live<boolean | undefined>, false);
  let prevOpen = initiallyOpen;
  let mountedValue = initiallyOpen;
  const mounted = signal(initiallyOpen);
  let phaseValue: ToneFloatingBarPhase = initiallyOpen ? "shown" : "hidden";
  const phase = signal<ToneFloatingBarPhase>(phaseValue);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const shownCount = signal<number | undefined>(props.count);

  const look = floatingBarLook({
    position: () => props.position,
    bottomOffset: props.bottomOffset,
    style: props.style,
  });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");
  const regionLabel = () => props.ariaLabel ?? (isZh() ? "浮动操作栏" : "Floating action bar");
  const clearLabel = () => props.clearLabel ?? (isZh() ? "清除选择" : "Clear selection");

  const setPhase = (next: ToneFloatingBarPhase) => {
    phaseValue = next;
    phase.set(next);
  };

  // Enter on open, exit before unmounting; the initial open state shows at rest.
  effect(() => {
    const isOpen = !!read(props.open as Live<boolean | undefined>, false);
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
      const entering = look.enterDurationMs > 0;
      timer = setTimeout(
        () => {
          timer = undefined;
          if (prevOpen) setPhase("shown");
        },
        entering ? 16 : 0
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

  // Opt-in Escape dismissal, rebound with the open state.
  effect(() => {
    const active =
      !!read(props.open as Live<boolean | undefined>, false) &&
      props.dismissOnEscape === true &&
      props.onClear !== undefined;
    if (!active) return;
    const unbind = keymap.bind(
      "escape",
      () => {
        props.onClear?.();
      },
      { when: "always", overFocused: true }
    );
    cleanup(unbind);
  });

  // Count changes animate the bar's resize with NSH's native layout animation.
  effect(() => {
    const next = props.count;
    if (next === shownCount()) return;
    if (!reduceMotion()) {
      LayoutAnimation.configureNext({
        duration: 240,
        update: { type: "spring", stiffness: 520, damping: 38, mass: 0.9 },
        create: { type: "easeOut", duration: 160, property: "opacity" },
        delete: { type: "easeOut", duration: 120, property: "opacity" },
      });
    }
    shownCount.set(next);
  });

  const bar = () => (
    <View
      testID={props.testID}
      role="region"
      accessibilityLabel={regionLabel()}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={{ ...look.barStyle, ...look.motionStyle(phase()) }}
    >
      {shownCount() !== undefined ? (
        <View testID={id("count")} style={look.countGroupStyle}>
          <View testID={id("count-pill")} style={look.countPillStyle}>
            <Text testID={id("count-value")} style={look.countTextStyle}>
              {String(shownCount())}
            </Text>
          </View>
          {props.label !== undefined ? (
            <Text testID={id("label")} style={look.labelStyle}>
              {props.label}
            </Text>
          ) : null}
        </View>
      ) : null}
      {props.children !== undefined ? (
        <View testID={id("content")} style={look.contentStyle}>
          {props.children}
        </View>
      ) : null}
      {props.onClear !== undefined ? (
        <ToneButton
          testID={id("clear")}
          variant="ghost"
          size="icon-sm"
          icon="x"
          accessibilityLabel={clearLabel()}
          onPress={() => props.onClear?.()}
          style={look.clearStyle}
        />
      ) : null}
    </View>
  );

  return (
    <>
      {mounted() ? (
        look.isFixed ? (
          <Overlay testID={id("dock")} style={look.dockStyle}>
            {bar()}
          </Overlay>
        ) : (
          bar()
        )
      ) : null}
    </>
  );
}

export const FloatingBar = ToneFloatingBar;
export type FloatingBarProps = ToneFloatingBarProps;
export type { ToneFloatingBarPhase, ToneFloatingBarPosition };
export default ToneFloatingBar;
