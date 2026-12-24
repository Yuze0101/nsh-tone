/**
 * ToneCopyButton — Tone UI's copy button on `nsh/base` `Button` + NSH
 * `Clipboard` (bucket A).
 *
 * Pressing copies `text` with `Clipboard.writeText`; on success the button
 * flips to the `copiedIcon` (check) and `copiedLabel` ("Copied") for
 * `duration` ms (default 1600, matching the gallery copy feedback), then
 * returns to idle. A failed or rejected write flips to `errorLabel`
 * ("Copy failed") with a circle-x icon for the same span. The label and icon
 * are announced through the button's changing accessible name; `label={null}`
 * keeps an icon-only button with a state-aware reader name.
 */
import { cleanup, Clipboard, signal, type ClipboardWrite, type ViewStyle } from "nsh";
import { ToneButton } from "./button";
import { read, type Live, type ToneButtonSize, type ToneButtonVariant } from "../looks";
import type { ToneIconName } from "../icons";

export type ToneCopyStatus = "idle" | "copied" | "error";

export interface ToneCopyButtonProps {
  /** Text written to the clipboard on press. */
  text: Live<string>;
  /** Visible label while idle (default "Copy"); `null` renders an icon-only button in every state. */
  label?: string | null;
  /** Visible label after a successful copy (default "Copied"). */
  copiedLabel?: string;
  /** Visible label after a failed copy (default "Copy failed"). */
  errorLabel?: string;
  /** Leading icon while idle (default "copy"). */
  icon?: ToneIconName;
  /** Leading icon after a successful copy (default "check"). */
  copiedIcon?: ToneIconName;
  /** ToneButton variant (default "secondary"). */
  variant?: Live<ToneButtonVariant | undefined>;
  /** ToneButton size (default "md"; pair `label={null}` with "icon" / "icon-*"). */
  size?: Live<ToneButtonSize | undefined>;
  /** Milliseconds the copied / error state stays (default 1600; positive finite, else default). */
  duration?: Live<number | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Stretch to the row width. */
  fullWidth?: boolean;
  /** Clipboard writer override (default `Clipboard.writeText`); `"failed"` or a rejection marks the error state. */
  writeText?: (text: string) => Promise<ClipboardWrite | void> | ClipboardWrite | void;
  /** Called with `text` after a successful copy. */
  onCopy?: (text: string) => void;
  /** Called when the clipboard write fails or rejects. */
  onError?: (reason: unknown) => void;
  /** Called on every status transition (idle → copied/error and back to idle). */
  onStatusChange?: (status: ToneCopyStatus) => void;
  /** Screen-reader name; defaults to the visible label, or "Copy"/"Copied"/"Copy failed" icon-only. */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  /** Extra root style (margin, flex, width). */
  style?: Live<ViewStyle | undefined>;
  /** Extra classes appended after the look's. */
  class?: string;
  testID?: string;
}

const DEFAULT_DURATION = 1600;

export function ToneCopyButton(props: ToneCopyButtonProps) {
  const status = signal<ToneCopyStatus>("idle");
  const pending = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const duration = () => {
    const raw = read(props.duration);
    return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_DURATION;
  };

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  cleanup(clearTimer);

  const applyStatus = (next: ToneCopyStatus) => {
    clearTimer();
    const previous = status();
    status.set(next);
    if (next !== "idle") {
      timer = setTimeout(() => {
        timer = undefined;
        status.set("idle");
        props.onStatusChange?.("idle");
      }, duration());
    }
    if (previous !== next) props.onStatusChange?.(next);
  };

  const onPress = () => {
    if (pending() || read(props.disabled)) return;
    const value = read(props.text, "");
    pending.set(true);
    const write = props.writeText ?? ((t: string) => Clipboard.writeText(t));
    Promise.resolve()
      .then(() => write(value))
      .then((result) => {
        if (result === "failed") throw new Error("clipboard write failed");
        applyStatus("copied");
        props.onCopy?.(value);
      })
      .catch((reason) => {
        applyStatus("error");
        props.onError?.(reason);
      })
      .then(() => {
        pending.set(false);
      });
  };

  const iconOnly = () => props.label === null;
  const visibleLabel = (): string | undefined => {
    if (iconOnly()) return undefined;
    switch (status()) {
      case "copied":
        return props.copiedLabel ?? "Copied";
      case "error":
        return props.errorLabel ?? "Copy failed";
      default:
        return props.label ?? "Copy";
    }
  };
  const stateName = (): string => {
    switch (status()) {
      case "copied":
        return props.copiedLabel ?? "Copied";
      case "error":
        return props.errorLabel ?? "Copy failed";
      default:
        return props.label ?? "Copy";
    }
  };
  const icon = (): ToneIconName => {
    switch (status()) {
      case "copied":
        return props.copiedIcon ?? "check";
      case "error":
        return "circle-x";
      default:
        return props.icon ?? "copy";
    }
  };

  return (
    <ToneButton
      testID={props.testID}
      label={visibleLabel()}
      icon={icon()}
      variant={props.variant ?? "secondary"}
      size={props.size ?? "md"}
      disabled={props.disabled}
      fullWidth={props.fullWidth}
      loading={pending()}
      accessibilityLabel={props.accessibilityLabel ?? stateName()}
      accessibilityHint={props.accessibilityHint}
      style={props.style}
      class={props.class}
      onPress={onPress}
    />
  );
}

export default ToneCopyButton;
