/**
 * ToneAspectRatio — Tone UI's responsive fixed-ratio frame on NSH View.
 *
 * Native `aspectRatio` (width ÷ height) with `width: 100%`, `minWidth: 0`,
 * `overflow: hidden` and `position: relative`, optional `rounded` (none /
 * sm / md / lg / xl from the radius ladder), and `style` merged last for
 * borders, backgrounds or ratio overrides. Tone's `fit` helper (CSS
 * `object-cover` / `object-contain` on direct img/video children) cannot
 * be applied through descendant selectors on NSH; pass
 * `aspectRatioFitStyle(fit)` to the child Image/Video style instead.
 */
import { View, type JSX, type ViewStyle } from "nsh";
import {
  aspectRatioLook,
  read,
  type Live,
  type ToneAspectRatioFit,
  type ToneAspectRatioRounded,
} from "../looks";

export interface ToneAspectRatioProps {
  /** Width divided by height (e.g. 16/9, 4/3, 1); default 16/9; invalid values fall back to 16/9. */
  ratio?: Live<number | undefined>;
  /** Corner radius from the Tone radius ladder; default `none`. */
  rounded?: Live<ToneAspectRatioRounded | undefined>;
  /** Tone parity helper: pair with `aspectRatioFitStyle(fit)` on direct Image/Video children. */
  fit?: Live<ToneAspectRatioFit | undefined>;
  children?: JSX.Element;
  /** Extra classes appended to the frame. */
  class?: string;
  className?: string;
  /** More style (border, background, margin, ratio override), over the look's. */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
  accessibilityLabel?: string | null;
}

export function ToneAspectRatio(props: ToneAspectRatioProps) {
  const ratio = () => read(props.ratio);
  const rounded = () => (read(props.rounded, "none") ?? "none") as ToneAspectRatioRounded;
  const look = aspectRatioLook({
    ratio,
    rounded,
    style: () => read(props.style),
  });
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      class={props.class ?? props.className}
      style={look.rootStyle}
    >
      {props.children}
    </View>
  );
}

export const AspectRatio = ToneAspectRatio;
export type AspectRatioProps = ToneAspectRatioProps;
export default ToneAspectRatio;
