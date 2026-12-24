/**
 * ToneSkeleton — Tone UI's loading placeholder: pulsing muted blocks with a
 * shimmer sheen on a plain View (no base Skeleton; bucket B composite), with
 * the look in `looks/skeleton.ts`.
 *
 * Shapes: `text` (one or more lines, last line shortened), `rect`, `rounded`
 * and `circle`. Blocks pulse with Tailwind `animate-pulse` unless
 * `reduceMotion()` is on and can be turned off with `animation="none"`.
 * Decorative by default; an `accessibilityLabel` exposes the group as a busy
 * `progressbar`.
 */
import { reduceMotion, View, type ViewStyle } from "nsh";
import {
  read,
  skeletonLook,
  type Live,
  type ToneSkeletonAnimation,
  type ToneSkeletonRadius,
  type ToneSkeletonVariant,
  type ToneSkeletonWidth,
} from "../looks";

export type { ToneSkeletonAnimation, ToneSkeletonRadius, ToneSkeletonVariant, ToneSkeletonWidth };

export interface ToneSkeletonProps {
  /** Shape: `text` (default), `rect`, `rounded` or `circle`. */
  variant?: Live<ToneSkeletonVariant | undefined>;
  /** Text lines (1–12, default 1); ignored by other shapes. The last of several lines is 60% wide. */
  lines?: Live<number | undefined>;
  /** Circle diameter in points (default 40); other shapes ignore it. */
  size?: Live<number | undefined>;
  /** Explicit width in points or a CSS length (e.g. `"60%"`); defaults to filling the row. */
  width?: Live<ToneSkeletonWidth | undefined>;
  /** Explicit block height (text uses it as the line height); defaults: text 12, rect/rounded 48. */
  height?: Live<number | undefined>;
  /** Text line height in points (default 12); `height` takes precedence. */
  lineHeight?: Live<number | undefined>;
  /** Gap between text lines in points (default 8). */
  gap?: Live<number | undefined>;
  /** Corner radius: points or `sm` / `md` / `lg` / `pill`; defaults by shape (sm, rounded md, circle half). */
  radius?: Live<ToneSkeletonRadius | undefined>;
  /** `pulse` (default) or `none`. Pulse is dropped under reduced motion. */
  animation?: Live<ToneSkeletonAnimation | undefined>;
  /** Reader name: exposes the skeleton as a busy `progressbar` instead of decorative. */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra root styles. */
  style?: Live<ViewStyle | undefined>;
  /** Extra root classes. */
  class?: string;
}

export function ToneSkeleton(props: ToneSkeletonProps) {
  const look = skeletonLook({
    variant: () => read(props.variant) as ToneSkeletonVariant | undefined,
    lines: () => read(props.lines) as number | undefined,
    size: () => read(props.size) as number | undefined,
    width: () => read(props.width) as ToneSkeletonWidth | undefined,
    height: () => read(props.height) as number | undefined,
    lineHeight: () => read(props.lineHeight) as number | undefined,
    gap: () => read(props.gap) as number | undefined,
    radius: () => read(props.radius) as ToneSkeletonRadius | undefined,
    animation: () => read(props.animation) as ToneSkeletonAnimation | undefined,
  });
  const pulseClass = () => (look.animated && !reduceMotion() ? "animate-pulse" : "");
  const multiLine = () => look.variant === "text" && look.lineCount > 1;
  const named = props.accessibilityLabel != null;

  const a11y = named
    ? {
        accessible: true,
        role: "progressbar" as const,
        accessibilityLabel: props.accessibilityLabel ?? undefined,
        accessibilityState: { busy: true },
      }
    : { accessible: false };

  if (multiLine()) {
    const count = look.lineCount;
    const rootStyle = (): ViewStyle => ({
      flexDirection: "column",
      alignItems: "stretch",
      alignSelf: "stretch",
      gap: look.gap,
      ...(read(props.style) ?? {}),
    });
    return (
      <View testID={props.testID} class={props.class} style={rootStyle()} {...a11y}>
        {Array.from({ length: count }, (_, index) => (
          <View
            testID={props.testID ? `${props.testID}-line-${index}` : undefined}
            class={pulseClass()}
            style={look.blockStyle(index)}
          />
        ))}
      </View>
    );
  }

  const rootStyle = (): ViewStyle => ({ ...look.blockStyle(0), ...(read(props.style) ?? {}) });
  return (
    <View
      testID={props.testID}
      class={`${pulseClass()}${props.class ? ` ${props.class}` : ""}`.trim() || undefined}
      style={rootStyle()}
      {...a11y}
    />
  );
}

export default ToneSkeleton;
