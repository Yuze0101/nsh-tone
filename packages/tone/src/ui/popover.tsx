/**
 * TonePopover — Tone UI's anchored popover on `nsh/base` `Popover`.
 *
 * A floating popover-paper card (`popoverLook`: hairline edge, 10pt corners,
 * popover shadow) anchored to a trigger: the base popover places it on the
 * requested side (flipping when only the other has room), toggles it from
 * the trigger, closes it on an outside press or Escape, and reports
 * placement. The card adds an optional title/description header, an optional
 * close button, body content and a trailing footer row.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Popover, type OpenChangeReason } from "nsh/base";
import {
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  read,
  type Live,
} from "../looks";
import { ToneButton } from "./button";

export type TonePopoverPlacement = "top" | "bottom" | "left" | "right";
export type TonePopoverAlign = "start" | "center" | "end";

export interface TonePopoverProps {
  /** The element that toggles the popover; the popup is placed against it. */
  trigger: JSX.Element;
  /** Body content of the popup card. */
  children?: JSX.Element;
  /** Controlled visibility; without it the popover owns state (from `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Side of the trigger the popup goes on (default `"bottom"`, flips when no room). */
  placement?: TonePopoverPlacement;
  /** Alignment along that side (default `"center"`). */
  align?: TonePopoverAlign;
  /** Gap between the trigger and the popup (default `8`). */
  offset?: number;
  /** Distance kept from the safe-area edges (default `8`). */
  margin?: number;
  /** Card width in points (default content width). */
  width?: number;
  /** Tighter padding and gap for a small menu-like card. */
  compact?: boolean;
  /** Header title above the body. */
  title?: string;
  /** Supporting copy under the title. */
  description?: string;
  /** Footer content in a trailing-aligned row. */
  footer?: JSX.Element;
  /** Show the header close button (default false). */
  showClose?: boolean;
  /** Accessible name of the close button (default `"Close"`). */
  closeLabel?: string;
  /** Escape and the Android back button close it (default true). */
  closeOnEscape?: boolean;
  /** A press outside closes it (default true). */
  closeOnPressOutside?: boolean;
  /** It opened or closed (trigger, outside press, Escape or close button); follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone. */
  onClose?: () => void;
  /** The user tried to close it (Escape, back, outside press), allowed or not. */
  onCancel?: () => void;
  /** The popup was placed: side, frame and room. */
  onPosition?: (e: { placement: TonePopoverPlacement; bounds: unknown; available: unknown }) => void;
  /** Popup card id; title `${testID}-title`, description `${testID}-description`, close `${testID}-close`, footer `${testID}-footer`. */
  testID?: string;
  /** Extra card style over `popoverLook`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

/**
 * TonePopover: an anchored floating card wrapping `nsh/base` `Popover` with
 * Tone's popover surface, optional title/description header, footer and a
 * close button.
 */
export function TonePopover(props: TonePopoverProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());

  const requestClose = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };

  // Evaluated inside JSX so the colours re-read when the theme changes.
  const cardStyle = (): ViewStyle => ({
    ...popoverLook({ compact: props.compact, width: props.width, style: props.style }),
  });

  const hasHeader = () => props.title !== undefined || props.description !== undefined || !!props.showClose;

  return (
    <Popover
      open={open()}
      trigger={props.trigger}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "center"}
      offset={props.offset ?? 8}
      margin={props.margin ?? 8}
      closeOnEscape={props.closeOnEscape}
      closeOnPressOutside={props.closeOnPressOutside}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.(e);
      }}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={props.onPosition as never}
      popupStyle={{
        transitionProperty: "opacity, transform",
        transitionDuration: 160,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      }}
      popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
    >
      <View testID={props.testID} class={props.class} style={cardStyle()}>
        {hasHeader() ? (
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
            <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
              {props.title !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-title` : undefined} style={popoverTitleStyle()}>
                  {props.title}
                </Text>
              ) : null}
              {props.description !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-description` : undefined} style={popoverDescriptionStyle()}>
                  {props.description}
                </Text>
              ) : null}
            </View>
            {props.showClose ? (
              <ToneButton
                testID={props.testID ? `${props.testID}-close` : undefined}
                variant="ghost"
                size="icon-xs"
                icon="x"
                accessibilityLabel={props.closeLabel ?? "Close"}
                onPress={requestClose}
              />
            ) : null}
          </View>
        ) : null}
        {props.children}
        {props.footer !== undefined ? (
          <View
            testID={props.testID ? `${props.testID}-footer` : undefined}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 }}
          >
            {props.footer}
          </View>
        ) : null}
      </View>
    </Popover>
  );
}

export default TonePopover;
