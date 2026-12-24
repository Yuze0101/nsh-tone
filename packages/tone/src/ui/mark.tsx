/**
 * ToneMark + ToneSealDot — Tone UI's Brand House emblem (Monolith T /
 * 分体丁字: architectural Swiss T with a centered stem and detached right
 * accent cap) in `surface` and `mono` variants, plus the semantic status /
 * accent indicator dot with optional ping pulse, surface cutout ring and
 * standalone status label. Tone draws the mark as SVG; NSH draws the same
 * geometry on a `Canvas` with `Path2D` / `roundRect` fills, coloured by
 * `tone-*` tokens (reactive to theme / appearance changes). Everything lives
 * in `looks/mark.ts`.
 */
import { Canvas, Path2D, reduceMotion, View, type ViewStyle } from "nsh";
import {
  MARK_SQUIRCLE_PATH,
  MARK_T_BODY_PATH,
  MARK_VIEWBOX,
  markLook,
  read,
  sealDotLook,
  type Live,
  type ToneMarkVariant,
  type ToneSealDotSize,
  type ToneSealDotTone,
} from "../looks";

export type { ToneMarkVariant, ToneSealDotSize, ToneSealDotTone };

export interface ToneMarkProps {
  /** `surface` (default; borderless ink + accent mark) or `mono` (inverted squircle container). */
  variant?: Live<ToneMarkVariant | undefined>;
  /** Mark edge length in points (default 28, Tone's `h-7 w-7`). */
  size?: Live<number | undefined>;
  /** Optional accessible label when the mark stands alone without adjacent brand text. */
  title?: string | null;
  /** Alias for `title`. */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  className?: string;
  /** Extra root styles (merged last; may override size). */
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

export interface ToneSealDotProps {
  /** Semantic status tone (default `accent`); `danger` aliases `destructive`. */
  tone?: Live<ToneSealDotTone | undefined>;
  /** `sm` 6 (default), `md` 8 or `lg` 10; a positive number is also accepted. */
  size?: Live<ToneSealDotSize | number | undefined>;
  /** Subtle live-status ping ring (dropped under reduced motion, default `false`). */
  pulse?: Live<boolean | undefined>;
  /** Surface cutout ring for overlaying cleanly on avatars or thumbnails (default `false`). */
  ring?: Live<boolean | undefined>;
  /** Accessible status label when rendered standalone without adjacent text. */
  label?: string | null;
  /** Alias for `label`. */
  accessibilityLabel?: string | null;
  class?: string;
  className?: string;
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

function drawMark(
  cx: any,
  width: number,
  height: number,
  variant: ToneMarkVariant,
  surfaceInk: string,
  surfaceAccent: string,
  monoShell: string,
  monoInk: string,
  monoAccent: string
) {
  const side = Math.min(width, height);
  if (!(side > 0)) return;
  const left = (width - side) / 2;
  const top = (height - side) / 2;
  cx.save();
  cx.translate(left, top);
  cx.scale(side / MARK_VIEWBOX, side / MARK_VIEWBOX);
  if (variant === "mono") {
    cx.save();
    cx.translate(1, 1);
    cx.fillStyle = monoShell;
    cx.fill(new Path2D(MARK_SQUIRCLE_PATH));
    cx.restore();
    cx.save();
    cx.translate(3.84, 3.84);
    cx.scale(0.76, 0.76);
    cx.fillStyle = monoInk;
    cx.fill(new Path2D(MARK_T_BODY_PATH));
    cx.fillStyle = monoAccent;
    cx.beginPath();
    cx.roundRect(21.5, 6, 6.5, 6, 1.5);
    cx.fill();
    cx.restore();
  } else {
    cx.fillStyle = surfaceInk;
    cx.fill(new Path2D(MARK_T_BODY_PATH));
    cx.fillStyle = surfaceAccent;
    cx.beginPath();
    cx.roundRect(21.5, 6, 6.5, 6, 1.5);
    cx.fill();
  }
  cx.restore();
}

/** Tone UI Brand House emblem: surface ink + accent cap, or monochrome squircle. */
export function ToneMark(props: ToneMarkProps) {
  const look = markLook({
    variant: () => read(props.variant),
    size: () => read(props.size),
    style: () => read(props.style),
  });
  const label = () => {
    const raw = props.title ?? props.accessibilityLabel;
    return raw && raw.length > 0 ? raw : null;
  };
  return (
    <Canvas
      testID={props.testID}
      class={props.className ?? props.class}
      style={look.rootStyle}
      accessible={label() != null}
      role={label() != null ? "image" : undefined}
      accessibilityLabel={label() ?? undefined}
      draw={(cx: any, { width, height }: { width: number; height: number }) => {
        drawMark(
          cx,
          width,
          height,
          look.variant,
          look.surfaceInk,
          look.surfaceAccent,
          look.monoShell,
          look.monoInk,
          look.monoAccent
        );
      }}
    />
  );
}

/** Semantic status / accent indicator dot with optional ping pulse and cutout ring. */
export function ToneSealDot(props: ToneSealDotProps) {
  const look = sealDotLook({
    tone: () => read(props.tone),
    size: () => read(props.size),
    pulse: () => read(props.pulse),
    ring: () => read(props.ring),
    style: () => read(props.style),
  });
  const statusLabel = () => {
    const raw = props.label ?? props.accessibilityLabel;
    return raw && raw.length > 0 ? raw : null;
  };
  const pulseActive = () => look.pulseEnabled && !reduceMotion();
  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      style={look.rootStyle}
      accessible={statusLabel() != null}
      role={statusLabel() != null ? "status" : undefined}
      accessibilityLabel={statusLabel() ?? undefined}
    >
      <View
        testID={props.testID ? `${props.testID}-pulse` : undefined}
        class={pulseActive() ? "animate-ping" : undefined}
        style={{ ...look.pulseStyle, display: pulseActive() ? "flex" : "none" }}
      />
      <View testID={props.testID ? `${props.testID}-dot` : undefined} style={look.dotStyle} />
    </View>
  );
}

export type MarkProps = ToneMarkProps;
export const Mark = ToneMark;
export default ToneMark;
