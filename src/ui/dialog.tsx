/**
 * ToneDialog — Tone UI's modal dialog on `nsh/base` `Dialog`.
 *
 * A centered popover-paper card (`dialogCard`: 16pt corners, hairline edge,
 * large matte shadow) over the Tone scrim, with a title/description header,
 * a ghost close button, the app's body and a trailing footer row. Wraps the
 * base dialog's modal semantics: focus trap and return, Escape/back/backdrop
 * cancel, `role="dialog"` or `"alertdialog"`, accessibility label and
 * description, controlled or internal open state.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Dialog, type DialogChangeReason } from "nsh/base";
import {
  backdropStyle,
  dialogCard,
  dialogTextStyle,
  dialogTitleStyle,
  read,
  type Live,
} from "../looks";
import { ToneButton } from "./button";

export type ToneDialogSize = "sm" | "md" | "lg";

export interface ToneDialogProps {
  /** Controlled visibility. Without it the dialog owns it (start closed unless `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Header title; also the dialog's accessible name unless `accessibilityLabel` is set. */
  title?: string;
  /** Supporting copy under the title; also the accessible description unless set. */
  description?: string;
  /** Dialog body between the header and the footer. */
  children?: JSX.Element;
  /** Footer content, laid out in a trailing-aligned row (typically Cancel/Confirm buttons). */
  footer?: JSX.Element;
  /** Card width: 360 / 440 / 560pt (clamped to the overlay's padding). */
  size?: ToneDialogSize;
  /** `"alertdialog"` for a confirmation or urgent message. */
  role?: "dialog" | "alertdialog";
  /** Show the header close button (default true). */
  showClose?: boolean;
  /** Accessible name of the close button (default `"Close"`). */
  closeLabel?: string;
  /** Escape and the Android back button close it (default true). */
  closeOnEscape?: boolean;
  /** A press on the backdrop closes it (default true). */
  closeOnBackdropPress?: boolean;
  /** Swiping a sheet down closes it (default true). */
  closeOnSwipe?: boolean;
  /** Initial keyboard focus goes to the first control (default true). */
  autoFocus?: boolean;
  /** Entrance motion (default `"fade"`). */
  animation?: "slide" | "fade" | "none";
  /** iOS sheet presentation (ignored on desktop/web). */
  presentation?: "fullScreen" | "pageSheet" | "formSheet";
  /** Called when it finished appearing. */
  onOpen?: () => void;
  /** Called when it went away. */
  onClose?: () => void;
  /** The user tried to dismiss it (Escape, back, backdrop press, swipe). */
  onCancel?: () => void;
  /** It closed, or the app asked to close it; follow with `open` when controlled. */
  onOpenChange?: (event: { open: boolean; reason: DialogChangeReason }) => void;
  accessibilityLabel?: string;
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

const WIDTHS: Record<ToneDialogSize, number> = { sm: 360, md: 440, lg: 560 };

/**
 * ToneDialog: a modal card over the Tone scrim with title/description/body/
 * footer slots and a close button, wrapping `nsh/base` `Dialog`.
 */
export function ToneDialog(props: ToneDialogProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const showClose = () => props.showClose ?? true;
  const width = () => WIDTHS[props.size ?? "md"];

  const requestClose = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };

  // The base dialog's popup view is centered in the modal layer with
  // `margin: "auto"`; the card sits inside it and shrinks on narrow screens.
  const overlay: ViewStyle = {
    margin: "auto",
    maxWidth: "90%",
    ...props.overlayStyle,
  };

  // Evaluated inside JSX so the colours re-read when the theme changes.
  const card = (): ViewStyle => ({
    ...dialogCard({ width: width() }),
    maxWidth: "100%",
    ...(read(props.style) ?? {}),
  });

  const hasHeader = () => props.title !== undefined || props.description !== undefined || showClose();

  return (
    <Dialog
      testID={props.testID}
      open={open()}
      animation={props.animation ?? "fade"}
      role={props.role ?? "dialog"}
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      accessibilityDescription={props.accessibilityDescription ?? props.description}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.(e);
      }}
      style={overlay}
      backdropStyle={{ ...backdropStyle(), ...props.backdropStyle }}
      backdropTestID={props.backdropTestID}
      closeOnEscape={props.closeOnEscape}
      closeOnBackdropPress={props.closeOnBackdropPress}
      closeOnSwipe={props.closeOnSwipe}
      autoFocus={props.autoFocus}
      presentation={props.presentation}
    >
      <View testID={props.testID ? `${props.testID}-card` : undefined} class={props.class} style={card()}>
        {hasHeader() ? (
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <View style={{ flexGrow: 1, flexShrink: 1, gap: 4 }}>
              {props.title !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-title` : undefined} style={dialogTitleStyle()}>
                  {props.title}
                </Text>
              ) : null}
              {props.description !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-description` : undefined} style={dialogTextStyle()}>
                  {props.description}
                </Text>
              ) : null}
            </View>
            {showClose() ? (
              <ToneButton
                testID={props.testID ? `${props.testID}-close` : undefined}
                variant="ghost"
                size="icon-sm"
                icon="x"
                accessibilityLabel={props.closeLabel ?? "Close"}
                onPress={requestClose}
              />
            ) : null}
          </View>
        ) : null}
        {props.children}
        {props.footer !== undefined ? (
          <View testID={props.testID ? `${props.testID}-footer` : undefined} style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
            {props.footer}
          </View>
        ) : null}
      </View>
    </Dialog>
  );
}

export default ToneDialog;
