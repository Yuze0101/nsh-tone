/**
 * ToneStatefulButton — Tone UI's multi-state action button on `nsh/base`
 * `Button` (`ToneButton`, bucket A).
 *
 * Drives an async `onPress` through `idle → loading → success | error`:
 * while the returned promise is open the button shows `loadingLabel`
 * (default `"<label>…"`) and ToneButton's spinner and refuses presses; when
 * it resolves the button flips to `successLabel` ("Done") with a check icon,
 * and when it rejects (or `onPress` throws) to `errorLabel` ("Try again")
 * with a circle-x icon. Success/error reset to idle after `duration`
 * (default 1600ms). A press returning a non-promise stays idle (plain
 * click); pass controlled `state` to render a state directly without
 * internal transitions.
 */
import { cleanup, signal, type ViewStyle } from "nsh";
import { ToneButton } from "./button";
import { read, type Live, type ToneButtonSize, type ToneButtonVariant } from "../looks";
import type { ToneIconName } from "../icons";

export type ToneButtonState = "idle" | "loading" | "success" | "error";

export interface ToneStatefulButtonProps {
  /** Idle label (also the base of the default loading label). */
  label: string;
  /** Label while the action promise is pending (default `"<label>…"`). */
  loadingLabel?: string;
  /** Label after the action resolves (default "Done"). */
  successLabel?: string;
  /** Label after the action rejects or throws (default "Try again"). */
  errorLabel?: string;
  /** Optional idle leading icon. */
  icon?: ToneIconName;
  /** Leading icon after success (default "check"). */
  successIcon?: ToneIconName;
  /** Leading icon after failure (default "circle-x"). */
  errorIcon?: ToneIconName;
  /** Idle/loading ToneButton variant (default "primary"). */
  variant?: Live<ToneButtonVariant | undefined>;
  /** Optional variant override for the success state (default: `variant`). */
  successVariant?: Live<ToneButtonVariant | undefined>;
  /** Optional variant override for the error state (default: `variant`). */
  errorVariant?: Live<ToneButtonVariant | undefined>;
  /** ToneButton size (default "md"). */
  size?: Live<ToneButtonSize | undefined>;
  /** Controlled visual state; when set, the component does not manage transitions or timers. */
  state?: Live<ToneButtonState | undefined>;
  /** Milliseconds success/error stays before returning to idle (default 1600; positive finite). */
  duration?: Live<number | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Stretch to the row width. */
  fullWidth?: boolean;
  /** Press handler (or async action). A returned promise drives loading → success/error. */
  onPress?: () => void | Promise<unknown>;
  /** Called with the resolved value after an async success. */
  onSuccess?: (value: unknown) => void;
  /** Called with the rejection/throw reason. */
  onError?: (reason: unknown) => void;
  /** Called on each internal state change (controlled `state` changes are not reported). */
  onStateChange?: (state: ToneButtonState) => void;
  /** Screen-reader name; defaults to the current visible label. */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  /** Extra root style (margin, flex, width). */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended after the look's. */
  class?: string;
  testID?: string;
}

const DEFAULT_DURATION = 1600;

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

export function ToneStatefulButton(props: ToneStatefulButtonProps) {
  const internal = signal<ToneButtonState>("idle");
  const pending = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  cleanup(() => {
    disposed = true;
    clearTimer();
  });

  const controlled = () => read(props.state) !== undefined;
  const currentState = (): ToneButtonState => read(props.state) ?? internal();
  const duration = () => {
    const raw = read(props.duration);
    return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_DURATION;
  };

  const applyState = (next: ToneButtonState) => {
    if (disposed) return;
    clearTimer();
    const previous = internal();
    internal.set(next);
    if (next === "success" || next === "error") {
      timer = setTimeout(() => {
        timer = undefined;
        if (disposed) return;
        if (internal() === next) {
          internal.set("idle");
          props.onStateChange?.("idle");
        }
      }, duration());
    }
    if (previous !== next) props.onStateChange?.(next);
  };

  const fail = (reason: unknown) => {
    applyState("error");
    props.onError?.(reason);
  };

  const onPress = () => {
    if (controlled()) {
      if (read(props.disabled) || currentState() === "loading") return;
      props.onPress?.();
      return;
    }
    if (pending() || internal() === "loading" || read(props.disabled)) return;
    let result: void | Promise<unknown>;
    try {
      result = props.onPress?.();
    } catch (reason) {
      fail(reason);
      return;
    }
    if (!isPromiseLike(result)) return;
    pending.set(true);
    applyState("loading");
    Promise.resolve(result).then(
      (value) => {
        pending.set(false);
        if (disposed) return;
        applyState("success");
        props.onSuccess?.(value);
      },
      (reason) => {
        pending.set(false);
        if (disposed) return;
        fail(reason);
      }
    );
  };

  const variant = (): ToneButtonVariant => {
    const base = (read(props.variant) ?? "primary") as ToneButtonVariant;
    switch (currentState()) {
      case "success":
        return (read(props.successVariant) ?? base) as ToneButtonVariant;
      case "error":
        return (read(props.errorVariant) ?? base) as ToneButtonVariant;
      default:
        return base;
    }
  };

  const visibleLabel = (): string => {
    switch (currentState()) {
      case "loading":
        return props.loadingLabel ?? `${props.label}…`;
      case "success":
        return props.successLabel ?? "Done";
      case "error":
        return props.errorLabel ?? "Try again";
      default:
        return props.label;
    }
  };

  const icon = (): ToneIconName | undefined => {
    switch (currentState()) {
      case "success":
        return props.successIcon ?? "check";
      case "error":
        return props.errorIcon ?? "circle-x";
      case "loading":
        return props.icon;
      default:
        return props.icon;
    }
  };

  const loading = () => currentState() === "loading";
  const disabled = () => !!read(props.disabled);

  return (
    <ToneButton
      testID={props.testID}
      label={visibleLabel()}
      icon={icon()}
      variant={variant()}
      size={props.size ?? "md"}
      loading={loading()}
      disabled={disabled()}
      fullWidth={props.fullWidth}
      accessibilityLabel={props.accessibilityLabel ?? visibleLabel()}
      accessibilityHint={props.accessibilityHint}
      style={props.style}
      class={props.class}
      onPress={onPress}
    />
  );
}

export default ToneStatefulButton;
