/**
 * ToneHoverCard — Tone UI's hover preview card on `nsh/base` `HoverCard`.
 *
 * Wraps a trigger in the base hover card, which on desktops opens after the
 * pointer rests on the trigger (`openDelay`), stays while the pointer is on
 * the trigger or the card, and closes `closeDelay` after the pointer leaves
 * both; Escape and a press outside close it at once. On touch screens a
 * press on the trigger toggles it. The card is Tone's larger popover paper
 * (`hoverCardLook`: 256pt wide by default, 16pt corners, hairline edge,
 * matte shadow) with a scrollable body capped at 360pt.
 */
import { Scroll, signal, View, type JSX, type ViewStyle } from "nsh";
import { HoverCard, type OpenChangeReason } from "nsh/base";
import { hoverCardLook, read, type Live } from "../looks";

export type ToneHoverCardPlacement = "top" | "bottom" | "left" | "right";
export type ToneHoverCardAlign = "start" | "center" | "end";

export interface ToneHoverCardProps {
  /** What it previews: resting the pointer on it opens the card (a press on touch screens), and the card is placed against it. */
  trigger: JSX.Element;
  /** Card content, shown on each opening. */
  children: JSX.Element;
  /** Controlled visibility; without it the card owns state (from `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Milliseconds the pointer rests on the trigger before opening (default 160). */
  openDelay?: number;
  /** Milliseconds the pointer is away from both trigger and card before closing (default 140). */
  closeDelay?: number;
  /** Side of the trigger the card goes on (default `"bottom"`, flips when only the other has room). */
  placement?: ToneHoverCardPlacement;
  /** Alignment along that side (default `"start"`). */
  align?: ToneHoverCardAlign;
  /** Gap between the trigger and the card (default `6`). */
  offset?: number;
  /** Distance kept from the safe-area edges (default `8`). */
  margin?: number;
  /** Card width in points (default 256). */
  width?: number;
  /** Body scroll height cap in points (default 360). */
  maxHeight?: number;
  /** Wrap content in a height-capped scroll area (default true). */
  scrollable?: boolean;
  /** It asks to open or close, with why (`hover`, `triggerPress`, `pressOutside`, `cancel`). */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone (also when the app closed it). */
  onClose?: () => void;
  /** The popup was placed: side, frame and room. */
  onPosition?: (e: { placement: ToneHoverCardPlacement; bounds: unknown; available: unknown }) => void;
  /** Card id; body `${testID}-body`. */
  testID?: string;
  /** Accessible label on the card. */
  accessibilityLabel?: string;
  /** Extra card style over `hoverCardLook`. */
  style?: Live<ViewStyle | undefined>;
  /** Extra body style over the capped scroll area. */
  bodyStyle?: ViewStyle;
  class?: string;
}

/**
 * ToneHoverCard: a rich hover preview card wrapping `nsh/base` `HoverCard`
 * with Tone's paper surface and a height-capped scrollable body.
 */
export function ToneHoverCard(props: ToneHoverCardProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  // Evaluated inside JSX so the colours re-read when the theme changes.
  const look = () => hoverCardLook({ width: props.width, maxHeight: props.maxHeight, style: props.style });

  return (
    <HoverCard
      open={open()}
      trigger={props.trigger}
      openDelay={props.openDelay ?? 160}
      closeDelay={props.closeDelay ?? 140}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "start"}
      offset={props.offset ?? 6}
      margin={props.margin ?? 8}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.(e);
      }}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onPosition={props.onPosition as never}
      popupStyle={{
        transitionProperty: "opacity, transform",
        transitionDuration: 160,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      }}
      popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
    >
      <View
        testID={props.testID}
        class={props.class}
        accessibilityLabel={props.accessibilityLabel}
        style={look().cardStyle}
      >
        {props.scrollable !== false ? (
          <Scroll
            testID={id("body")}
            scrollbar={false}
            style={{ ...look().bodyStyle, ...(read(props.bodyStyle) ?? {}) }}
            contentStyle={look().bodyContentStyle}
          >
            {props.children}
          </Scroll>
        ) : (
          <View
            testID={id("body")}
            style={{ ...look().bodyStyle, ...(read(props.bodyStyle) ?? {}) }}
          >
            {props.children}
          </View>
        )}
      </View>
    </HoverCard>
  );
}

export default ToneHoverCard;
