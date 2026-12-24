/**
 * ToneCollapsible — Tone UI's single disclosure section on `nsh/base`
 * `Collapsible`.
 *
 * A trigger button row (Tone label, optional 14pt chevron at start or end,
 * hover/pressed fills, focus ring, 45% disabled) flips a controlled or
 * internal open state; the content expands below it with the base's native
 * spring reveal and Tone panel padding. `variant="bordered"` wraps the root
 * in a paper card (1px border, 16pt corners, `tone-bg-surface`).
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button, Collapsible } from "nsh/base";
import {
  collapsibleChevronStyle,
  collapsibleLook,
  read,
  toneColor,
  type CollapsibleChevronSide,
  type CollapsibleVariant,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";

export interface ToneCollapsibleProps {
  /** Expanded (controlled). Omit and use `defaultOpen` for an internal state. */
  open?: boolean;
  /** Initially open while `open` is not set (default `false`). */
  defaultOpen?: boolean;
  /** The disclosure was asked to open or close with `next`. */
  onOpenChange?: (open: boolean) => void;
  /** No presses; the trigger dims to 45% and reads as disabled. */
  disabled?: boolean;
  /** `"plain"` (no frame) or `"bordered"` (16pt paper card with a 1px border). */
  variant?: CollapsibleVariant;
  /** Show the turning chevron (default `true`). */
  showChevron?: boolean;
  /** Chevron before (`"start"`) or after (`"end"`, default) the trigger. */
  chevronSide?: CollapsibleChevronSide;
  /** The trigger content: a string (styled by the Tone 14pt/500 ink label) or a JSX node. */
  trigger: JSX.Element | string;
  /** The panel content shown while open. It stays mounted across openings. */
  children?: JSX.Element;
  /** Animate open/close with the base spring reveal (default `true`). */
  reveal?: boolean;
  /** Accessible name of the trigger when its content is not enough. */
  accessibilityLabel?: string | null;
  /** Root id; trigger `${testID}-trigger`, content `${testID}-content`, chevron `${testID}-chevron`. */
  testID?: string;
  /** Extra root style over `collapsibleLook().rootStyle`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

/**
 * ToneCollapsible: a Tone-styled disclosure section with a trigger row,
 * optional chevron and spring-revealed panel.
 */
export function ToneCollapsible(props: ToneCollapsibleProps) {
  const internal = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internal());
  const disabled = () => !!props.disabled;
  const variant = () => props.variant ?? "plain";
  const look = collapsibleLook({ disabled, variant, style: props.style });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const toggle = () => {
    if (disabled()) return;
    const next = !open();
    if (props.open === undefined) internal.set(next);
    props.onOpenChange?.(next);
  };

  const chevron = props.showChevron === false ? null : (
    <View testID={id("chevron")} style={collapsibleChevronStyle(open)}>
      <ToneIcon
        name="chevron-down"
        size={14}
        tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
      />
    </View>
  );
  const side = () => props.chevronSide ?? "end";

  return (
    <Collapsible
      testID={props.testID}
      open={open()}
      reveal={read(props.reveal, true)}
      class={props.class}
      style={look.rootStyle}
      content={
        <View testID={id("content")} style={look.contentStyle}>
          {props.children}
        </View>
      }
    >
      <Button
        testID={id("trigger")}
        disabled={disabled()}
        expanded={open()}
        accessibilityLabel={props.accessibilityLabel}
        class="group"
        style={look.triggerStyle}
        hoverStyle={look.triggerHoverStyle}
        activeStyle={look.triggerActiveStyle}
        focusVisibleStyle={look.triggerFocusVisibleStyle}
        disabledStyle={look.triggerDisabledStyle}
        onPress={toggle}
      >
        {side() === "start" ? chevron : null}
        <View style={look.triggerBodyStyle}>
          {typeof props.trigger === "string" ? <Text style={look.labelStyle}>{props.trigger}</Text> : props.trigger}
        </View>
        {side() === "end" ? chevron : null}
      </Button>
    </Collapsible>
  );
}

export default ToneCollapsible;
