/**
 * ToneBadge — Tone UI's badge: a compact, non-interactive pill for status,
 * labels and counts on a plain `View` + `Text` (bucket B composite).
 *
 * `badgeLook` provides soft (translucent tone fill + semantic hairline),
 * solid (semantic solid fill + on-colour ink) and outline variants across
 * neutral / accent / success / warning / danger / info / ai tones; 18 / 22 /
 * 26pt sizes; pill or 6pt rounded shapes; an optional leading status dot,
 * leading icon, numeric `count` with `max` overflow ("99+"), or custom
 * children. Text uses the tone ink at 600 with tabular numerals.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  badgeLook,
  read,
  type Live,
  type ToneBadgeShape,
  type ToneBadgeSize,
  type ToneBadgeTone,
  type ToneBadgeVariant,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";

export type { ToneBadgeShape, ToneBadgeSize, ToneBadgeTone, ToneBadgeVariant };

export interface ToneBadgeProps {
  /** Text label; `count` is used when this is omitted. */
  label?: string;
  /** Numeric count; rendered as `max+` above `max`. */
  count?: number;
  /** Overflow ceiling for `count` (default 99). */
  max?: number;
  /** Custom content, taking precedence over `label` and `count`. */
  children?: JSX.Element;
  /** Tone family (default `neutral`). */
  tone?: Live<ToneBadgeTone | undefined>;
  /** `soft` (default), `solid`, `outline`. */
  variant?: Live<ToneBadgeVariant | undefined>;
  /** `sm` 18pt / `md` 22pt (default) / `lg` 26pt. */
  size?: Live<ToneBadgeSize | undefined>;
  /** `pill` (default) or `rounded` (6pt). */
  shape?: Live<ToneBadgeShape | undefined>;
  /** Leading 5–6pt status dot in the tone ink. */
  dot?: Live<boolean | undefined>;
  /** Leading Lucide icon (12 / 14 / 16pt by size), tinted with the tone ink. */
  icon?: ToneIconName;
  /** Reader label for an icon/dot-only badge or a richer description. */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

/** Formats a count with its overflow ceiling (e.g. `120` → `"99+"`). */
export function formatBadgeCount(count: number, max = 99): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const ceiling = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 99;
  return n > ceiling ? `${ceiling}+` : String(n);
}

export function ToneBadge(props: ToneBadgeProps) {
  const look = badgeLook({
    tone: () => read(props.tone) as ToneBadgeTone | undefined,
    variant: () => read(props.variant) as ToneBadgeVariant | undefined,
    size: () => read(props.size) as ToneBadgeSize | undefined,
    shape: () => read(props.shape) as ToneBadgeShape | undefined,
  });
  const dot = () => !!read(props.dot, false);
  const countText = () => (props.count !== undefined ? formatBadgeCount(props.count, props.max) : undefined);
  const rootStyle = (): ViewStyle => ({
    ...look.style,
    ...(read(props.style) ?? {}),
  });

  return (
    <View
      testID={props.testID}
      class={props.class}
      style={rootStyle()}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      accessible={props.accessibilityLabel != null ? true : undefined}
    >
      {dot() ? (
        <View
          testID={props.testID ? `${props.testID}-dot` : undefined}
          style={{
            width: look.dotSize,
            height: look.dotSize,
            borderRadius: look.dotSize / 2,
            backgroundColor: look.ink,
          }}
        />
      ) : null}
      {props.icon !== undefined ? (
        <ToneIcon name={props.icon} size={look.iconSize} tint={look.ink} />
      ) : null}
      {props.children !== undefined ? (
        props.children
      ) : props.label !== undefined ? (
        <Text style={look.textStyle}>{props.label}</Text>
      ) : props.count !== undefined ? (
        <Text style={look.textStyle}>{countText()}</Text>
      ) : null}
    </View>
  );
}

export default ToneBadge;
