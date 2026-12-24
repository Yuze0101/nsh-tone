/**
 * ToneConfirmDialog — Tone UI's confirmation alertdialog on `nsh/base`
 * `Dialog` with the look from `looks/confirm-dialog.ts` and the dialog paper
 * from `looks/overlay.ts`.
 *
 * A compact modal (role `"alertdialog"`, no header close button) with an
 * optional leading icon tile (danger soft + triangle-alert for destructive
 * confirmations), title/description/optional details body, and a
 * trailing-aligned Cancel + Confirm footer. Controlled or internal open
 * state; Cancel, Escape and the Configured backdrop/swipe dismiss paths fire
 * `onCancel`, Confirm fires `onConfirm` then `onOpenChange({ open: false,
 * reason: "confirm" })`. Backdrop click and swipe are off by default so a
 * destructive choice needs an explicit action.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Dialog, type DialogChangeReason } from "nsh/base";
import {
  backdropStyle,
  confirmDialogLook,
  dialogCard,
  dialogTextStyle,
  dialogTitleStyle,
  read,
  type Live,
  type ToneButtonVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type ToneConfirmDialogSize = "sm" | "md" | "lg";
export type ToneConfirmDialogReason = DialogChangeReason | "confirm";

export interface ToneConfirmDialogProps {
  /** Controlled visibility; without it the dialog owns its state (starts closed unless `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Dialog title; also the accessible name unless `accessibilityLabel` is set. */
  title: string;
  /** Supporting message under the title; also the accessible description unless `accessibilityDescription` is set. */
  description?: string;
  /** Extra detail content between header and footer (for example a list of affected items). */
  children?: JSX.Element;
  /** Confirm button label (default `"Confirm"`). */
  confirmLabel?: string;
  /** Cancel button label (default `"Cancel"`). */
  cancelLabel?: string;
  /** Style the confirm action as dangerous and show the danger icon tile by default. */
  destructive?: boolean;
  /** Override the confirm button variant (default `destructive` when `destructive`, else `primary`). */
  confirmVariant?: ToneButtonVariant;
  /** Cancel button variant (default `"ghost"`). */
  cancelVariant?: ToneButtonVariant;
  /** Show the Cancel button (default true). */
  showCancel?: boolean;
  /** Icon in the 36pt header tile; defaults to `"triangle-alert"` when destructive, otherwise no tile. `null` hides it. */
  icon?: ToneIconName | null;
  /** Show a spinner on Confirm and refuse further confirm presses (dialog stays open). */
  loading?: boolean;
  /** Disable the Confirm button. */
  disabled?: boolean;
  /** Card width: sm 360 (default) / md 440 / lg 560pt. */
  size?: ToneConfirmDialogSize;
  /** Escape and the Android back button request cancel (default true). */
  closeOnEscape?: boolean;
  /** Backdrop press requests cancel (default false for confirmations). */
  closeOnBackdropPress?: boolean;
  /** Swiping down requests cancel (default false for confirmations). */
  closeOnSwipe?: boolean;
  /** Focus the first control (Cancel, or Confirm when Cancel is hidden) when opened (default true). */
  autoFocus?: boolean;
  /** Entrance/exit motion (default `"fade"`). */
  animation?: "slide" | "fade" | "none";
  /** iOS sheet presentation (ignored on desktop/web). */
  presentation?: "fullScreen" | "pageSheet" | "formSheet";
  /** Called after the dialog finished appearing. */
  onOpen?: () => void;
  /** Called after the dialog went away. */
  onClose?: () => void;
  /** The user cancelled: Cancel button, Escape, Android back, or an attempted backdrop/swipe dismiss. */
  onCancel?: () => void;
  /** The user pressed the confirm action (disabled/loading presses do not call it). */
  onConfirm?: () => void;
  /** Close requested (Cancel/Escape/backdrop/swipe) or confirmed; follow with `open` when controlled. */
  onOpenChange?: (event: { open: boolean; reason: ToneConfirmDialogReason }) => void;
  /** Reader name for the dialog (defaults to `title`). */
  accessibilityLabel?: string;
  /** Reader description for the dialog (defaults to `description`). */
  accessibilityDescription?: string;
  testID?: string;
  backdropTestID?: string;
  /** Extra card style over `dialogCard`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra style for the base dialog popup view that centers the card. */
  overlayStyle?: ViewStyle;
  /** Extra backdrop style over `tone-scrim`. */
  backdropStyle?: ViewStyle;
}

const CONFIRM_WIDTHS: Record<ToneConfirmDialogSize, number> = { sm: 360, md: 440, lg: 560 };

/**
 * ToneConfirmDialog: an alertdialog confirmation card over the Tone scrim
 * with optional icon tile, title/description/details and Cancel/Confirm.
 */
export function ToneConfirmDialog(props: ToneConfirmDialogProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const destructive = () => !!props.destructive;
  const iconName = (): ToneIconName | null => {
    if (props.icon === null) return null;
    if (props.icon !== undefined) return props.icon;
    return destructive() ? "triangle-alert" : null;
  };
  const width = () => CONFIRM_WIDTHS[props.size ?? "sm"];
  const confirmVariant = () => props.confirmVariant ?? (destructive() ? "destructive" : "primary");
  const cancelVariant = () => props.cancelVariant ?? "ghost";
  const look = confirmDialogLook({
    destructive,
    icon: () => iconName() !== null,
  });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const overlay: ViewStyle = {
    margin: "auto",
    maxWidth: "90%",
    ...props.overlayStyle,
  };
  const card = (): ViewStyle => ({
    ...dialogCard({ width: width() }),
    maxWidth: "100%",
    ...(read(props.style) ?? {}),
  });

  // Internal Cancel/Escape sets the uncontrolled state and reports the outcome.
  const cancel = () => {
    props.onCancel?.();
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };
  const confirm = () => {
    props.onConfirm?.();
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "confirm" });
  };
  const dialog = iconName();

  return (
    <Dialog
      testID={props.testID}
      open={open()}
      animation={props.animation ?? "fade"}
      role="alertdialog"
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      accessibilityDescription={props.accessibilityDescription ?? props.description}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={() => props.onCancel?.()}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.(e);
      }}
      style={overlay}
      backdropStyle={{ ...backdropStyle(), ...props.backdropStyle }}
      backdropTestID={props.backdropTestID}
      closeOnEscape={props.closeOnEscape ?? true}
      closeOnBackdropPress={props.closeOnBackdropPress ?? false}
      closeOnSwipe={props.closeOnSwipe ?? false}
      autoFocus={props.autoFocus ?? true}
      presentation={props.presentation}
    >
      <View testID={id("card")} class={props.class} style={card()}>
        <View testID={id("header")} style={look.headerStyle}>
          {dialog !== null ? (
            <View testID={id("icon")} style={look.iconTileStyle}>
              <ToneIcon name={dialog} size={18} tint={look.iconTint} />
            </View>
          ) : null}
          <View testID={id("copy")} style={look.copyStyle}>
            <Text testID={id("title")} style={dialogTitleStyle()}>
              {props.title}
            </Text>
            {props.description !== undefined ? (
              <Text testID={id("description")} style={dialogTextStyle()}>
                {props.description}
              </Text>
            ) : null}
          </View>
        </View>
        {props.children !== undefined ? (
          <View testID={id("body")} style={look.bodyStyle}>
            {props.children}
          </View>
        ) : null}
        <View testID={id("footer")} style={look.footerStyle}>
          {props.showCancel !== false ? (
            <ToneButton
              testID={id("cancel")}
              size="sm"
              variant={cancelVariant()}
              label={props.cancelLabel ?? "Cancel"}
              onPress={cancel}
            />
          ) : null}
          <ToneButton
            testID={id("confirm")}
            size="sm"
            variant={confirmVariant()}
            label={props.confirmLabel ?? "Confirm"}
            loading={props.loading}
            disabled={props.disabled}
            onPress={confirm}
          />
        </View>
      </View>
    </Dialog>
  );
}

export default ToneConfirmDialog;
