/**
 * ToneSeparator — Tone UI's divider: a thin themed hairline on a plain View
 * (no base separator in `nsh/base`), horizontal or vertical, with three
 * weights (subtle / default / strong), adjustable thickness and an optional
 * centered label between two growing lines (horizontal).
 */
import { Text, View, type ViewStyle } from "nsh";
import {
  read,
  separatorLook,
  type Live,
  type ToneSeparatorOrientation,
  type ToneSeparatorTone,
} from "../looks";

export type { ToneSeparatorOrientation, ToneSeparatorTone };

export interface ToneSeparatorProps {
  /** `horizontal` (default) fills the width; `vertical` fills the parent's height. */
  orientation?: Live<ToneSeparatorOrientation | undefined>;
  /** Border weight: `subtle` (`tone-border-subtle`), `default` (`tone-border`), `strong` (`tone-border-strong`). */
  tone?: Live<ToneSeparatorTone | undefined>;
  /** Line thickness in points (default 1). */
  thickness?: Live<number | undefined>;
  /** Horizontal-only centered label between two lines (e.g. "or"). */
  label?: string;
  /** Reader label when the line itself carries meaning (groups the element). */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneSeparator(props: ToneSeparatorProps) {
  const vertical = () => read(props.orientation, "horizontal") === "vertical";
  const label = (): string | undefined => (!vertical() ? props.label : undefined);
  const look = separatorLook({
    orientation: () => read(props.orientation),
    tone: () => read(props.tone),
    thickness: () => read(props.thickness),
  });

  const rootStyle = (): ViewStyle => ({
    ...(label() !== undefined
      ? { flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "stretch" }
      : look.standaloneStyle),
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
      {label() !== undefined ? (
        <>
          <View testID={props.testID ? `${props.testID}-line-start` : undefined} style={look.lineStyle} />
          <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle}>{label()}</Text>
          <View testID={props.testID ? `${props.testID}-line-end` : undefined} style={look.lineStyle} />
        </>
      ) : null}
    </View>
  );
}

export default ToneSeparator;
