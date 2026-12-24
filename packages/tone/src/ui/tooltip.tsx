/**
 * ToneTooltip — Tone UI's tooltip on `nsh/base` `Tooltip`.
 *
 * Wraps a trigger element in a shrink-wrapped view whose `tooltip` prop is
 * the base `Tooltip`: the pointer resting on the trigger (after `delay`) or
 * the keyboard moving focus to it shows Tone's tooltip surface
 * (`tooltipLook`: popover paper, 1pt edge, 6pt corners, soft shadow) with a
 * label and optional shortcut hint, or rich custom content. Touch screens
 * show it only when the app opens it (`open`).
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import { Tooltip, type OpenChangeReason } from "nsh/base";
import {
  read,
  tooltipLook,
  tooltipNote,
  tooltipText,
  type Live,
} from "../looks";

export type ToneTooltipPlacement = "top" | "bottom" | "left" | "right";

export interface ToneTooltipProps {
  /** The trigger element the tooltip describes (button, icon, etc.). */
  children: JSX.Element;
  /** Text shown in the bubble (unless `content` replaces it). */
  label?: string;
  /** Custom bubble content replacing `label`/`shortcut`. */
  content?: JSX.Element;
  /** Keyboard shortcut hint shown after the label (e.g. `"⌘K"`). */
  shortcut?: string;
  /** Controlled visibility; without it the tooltip owns it. */
  open?: boolean;
  /** Shown at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Side of the trigger the bubble goes on (default `"top"`, flips when no room). */
  placement?: ToneTooltipPlacement;
  /** Alignment along that side (default `"center"`). */
  align?: "start" | "center" | "end";
  /** Gap between trigger and bubble (default `6`). */
  offset?: number;
  /** Distance kept from the safe-area edges (default `8`). */
  margin?: number;
  /** Milliseconds the pointer rests before it shows (default base `500`; focus shows at once). */
  delay?: number;
  /** Never show (neither pointer nor focus; the app's `open` still shows if set). */
  disabled?: boolean;
  /** Multi-line rich layout (`tooltipLook({ rich: true })`): column, 10pt padding. */
  rich?: boolean;
  /** It opened or closed (hover or focus), with why. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  /** It is shown. */
  onOpen?: () => void;
  /** It is gone. */
  onClose?: () => void;
  /** Trigger wrapper id; the bubble is `${testID}`, label text `${testID}-label`. */
  testID?: string;
  /** Trigger wrapper style (default shrink-wraps the trigger with `alignSelf: "flex-start"`). */
  wrapperStyle?: ViewStyle;
  /** Extra bubble style over `tooltipLook`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

/**
 * ToneTooltip: attaches a Tone-styled tooltip bubble to its child trigger
 * through `nsh/base` `Tooltip`.
 */
export function ToneTooltip(props: ToneTooltipProps) {
  // Evaluated inside JSX so the colours re-read when the theme changes.
  const bubbleStyle = (): ViewStyle => ({
    ...tooltipLook({ rich: !!props.rich }),
    ...(read(props.style) ?? {}),
  });

  return (
    <View
      testID={props.testID ? `${props.testID}-trigger` : undefined}
      style={{ alignSelf: "flex-start", ...props.wrapperStyle }}
      tooltip={
        <Tooltip
          open={props.open}
          defaultOpen={props.defaultOpen}
          placement={props.placement ?? "top"}
          align={props.align ?? "center"}
          offset={props.offset ?? 6}
          margin={props.margin ?? 8}
          delay={props.delay ?? 500}
          disabled={props.disabled}
          onOpenChange={props.onOpenChange}
          onOpen={props.onOpen}
          onClose={props.onClose}
          style={{ transitionProperty: "opacity", transitionDuration: 120, transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
          startingStyle={{ opacity: 0 }}
          endingStyle={{ opacity: 0 }}
        >
          <View testID={props.testID} class={props.class} style={bubbleStyle()}>
            {props.content ?? (
              <>
                {props.label !== undefined ? (
                  <Text testID={props.testID ? `${props.testID}-label` : undefined} style={tooltipText()}>
                    {props.label}
                  </Text>
                ) : null}
                {props.shortcut !== undefined ? <Text style={tooltipNote()}>{props.shortcut}</Text> : null}
              </>
            )}
          </View>
        </Tooltip>
      }
    >
      {props.children}
    </View>
  );
}

export default ToneTooltip;
