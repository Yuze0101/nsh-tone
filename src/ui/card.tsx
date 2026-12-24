/**
 * ToneCard — Tone UI's card surface on a plain View (or base Button when
 * pressable), built from `looks/surface.ts`.
 *
 * Four surfaces: `raised` (default paper + shadowCard), `outline` (hairline,
 * no shadow), `subtle` (recessed paper), `ghost` (transparent, no border or
 * shadow, hover fill when pressable). A header row takes an optional 36pt
 * icon tile, `title` (15pt/600 ink) and `description` (13pt muted) with
 * trailing `actions`; `children` are the body; an optional `footer` sits
 * below an optional hairline (`footerDivider`, default true). With `onPress`
 * the whole card becomes a focusable button with hover edge/shadow
 * (`shadowSm`), 0.99 press scale and 45% disabled.
 */
import { Button } from "nsh/base";
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  cardDescriptionStyle,
  cardFooterStyle,
  cardHeaderStyle,
  cardIconTileStyle,
  cardLook,
  cardTitleStyle,
  dividerStyle,
  read,
  toneColor,
  type Live,
  type ToneCardVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneCardVariant };

export interface ToneCardProps {
  /** Body content between the header and footer. */
  children?: JSX.Element;
  /** Surface recipe: `raised` (default), `outline`, `subtle`, `ghost`. */
  variant?: Live<ToneCardVariant | undefined>;
  /** Inner padding in points (default `metrics.cardP`, 20). */
  padding?: Live<number | undefined>;
  /** Header title (15pt, 600, ink). */
  title?: string;
  /** Header description under the title (13pt, muted). */
  description?: string;
  /** Leading icon in a 36pt muted tile. */
  icon?: ToneIconName;
  /** Trailing header element (badge, menu button, switch, ...). */
  actions?: JSX.Element;
  /** Footer area below the body. */
  footer?: JSX.Element;
  /** Hairline above the footer (default true). */
  footerDivider?: boolean;
  /** Makes the whole card a pressable button with hover/press/focus states. */
  onPress?: () => void;
  /** Disabled pressable card: dimmed and refuses presses. */
  disabled?: boolean;
  /** Reader name for a pressable card when its content is not enough. */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneCard(props: ToneCardProps) {
  const interactive = () => props.onPress !== undefined;
  const look = cardLook({
    variant: () => read(props.variant) as ToneCardVariant | undefined,
    padding: () => read(props.padding),
    interactive,
    style: props.style,
  });

  const header = () => {
    const hasHeader = props.title !== undefined || props.description !== undefined || props.icon !== undefined || props.actions !== undefined;
    if (!hasHeader) return null;
    return (
      <View testID={props.testID ? `${props.testID}-header` : undefined} style={cardHeaderStyle()}>
        {props.icon !== undefined ? (
          <View testID={props.testID ? `${props.testID}-icon` : undefined} style={cardIconTileStyle()}>
            <ToneIcon name={props.icon} size={18} tint={toneColor("tone-ink")} />
          </View>
        ) : null}
        {props.title !== undefined || props.description !== undefined ? (
          <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
            {props.title !== undefined ? (
              <Text testID={props.testID ? `${props.testID}-title` : undefined} style={cardTitleStyle()}>{props.title}</Text>
            ) : null}
            {props.description !== undefined ? (
              <Text testID={props.testID ? `${props.testID}-description` : undefined} style={cardDescriptionStyle()}>{props.description}</Text>
            ) : null}
          </View>
        ) : (
          <View style={{ flexGrow: 1 }} />
        )}
        {props.actions !== undefined ? <View style={{ flexShrink: 0 }}>{props.actions}</View> : null}
      </View>
    );
  };

  const footer = () => {
    if (props.footer === undefined) return null;
    return (
      <>
        {props.footerDivider !== false ? (
          <View testID={props.testID ? `${props.testID}-divider` : undefined} style={dividerStyle()} />
        ) : null}
        <View testID={props.testID ? `${props.testID}-footer` : undefined} style={cardFooterStyle()}>
          {props.footer}
        </View>
      </>
    );
  };

  if (interactive()) {
    return (
      <Button
        testID={props.testID}
        class={props.class}
        style={look.style}
        hoverStyle={look.hoverStyle}
        activeStyle={look.activeStyle}
        focusVisibleStyle={look.focusVisibleStyle}
        disabledStyle={look.disabledStyle}
        disabled={props.disabled}
        onPress={props.onPress}
        accessibilityLabel={props.accessibilityLabel ?? undefined}
      >
        {header()}
        {props.children}
        {footer()}
      </Button>
    );
  }

  return (
    <View
      testID={props.testID}
      class={props.class}
      style={look.style}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
    >
      {header()}
      {props.children}
      {footer()}
    </View>
  );
}

export default ToneCard;
