/**
 * ToneRating — Tone UI's monochrome-first 1.5pt geometric star / circle
 * rating primitive on NSH Views + Canvas.
 *
 * Interactive ratings expose a `radiogroup` of `radio` items with roving
 * keyboard navigation (arrows, Home/End, digits, Space/Enter), pointer
 * half-step selection when `allowHalf`, hover preview (value and tier label
 * update live), clearable reset, controlled/uncontrolled values and
 * readOnly/disabled/error states. Glyphs are drawn with NSH Canvas paths
 * (stroke at 32% alpha when empty, solid fill for full, clipped left half
 * for half). The optional value readout shows a tabular `x.x / max` and the
 * tier label; errors render an alert row with a 12pt icon. Tone's motion
 * spring pulse, digit roll and label slide and its form-context wiring are
 * not reproduced; see the API docs for the differences.
 */
import {
  Canvas,
  Path2D,
  signal,
  Text,
  View,
  type KeyEvent,
  type MouseEvent,
  type PressEvent,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  alphaOf,
  clampRatingScore,
  ratingLook,
  read,
  safeRatingMax,
  toneColor,
  type Live,
  type ToneRatingShape,
  type ToneRatingSize,
  type ToneRatingTone,
} from "../looks";
import { ToneIcon } from "../icons";

export interface ToneRatingProps {
  /** Controlled rating value (`0..max`, supports `.5` when `allowHalf`). */
  value?: number;
  /** Uncontrolled initial rating value (default `0`). */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Maximum rating count (default `5`, clamped 1..10). */
  max?: number;
  /** Allow half-step increments (`0.5`) via left-half press and keyboard arrows (default `false`). */
  allowHalf?: boolean;
  /** Pressing the current score resets it to `0` (default `false`). */
  clearable?: boolean;
  /** Geometric glyph: 1.5pt `star` (default) or `circle`. */
  shape?: ToneRatingShape;
  /** Ink tone: restrained `default` ink (default), `accent` or `warning`. */
  tone?: ToneRatingTone;
  size?: ToneRatingSize;
  /** Show a tabular `x / max` readout beside the glyphs. */
  showValue?: boolean;
  /** Tier labels indexed from score 1 (e.g. `["Poor", "Fair", "Good", "Great", "Excellent"]`). */
  labels?: ReadonlyArray<string>;
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Kept for Tone API parity; NSH has no hidden form field. */
  name?: string;
  /** Error message string (shows an alert row) or boolean (marks invalid). */
  error?: string | boolean | null;
  locale?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  accessibilityDescription?: string | null;
  className?: string;
  class?: string;
  style?: Live<ViewStyle | undefined>;
  testID?: string;
}

type FillState = "empty" | "half" | "full";

const STAR_PATH =
  "M12 2.6l2.82 5.71 6.3.92-4.56 4.44 1.08 6.27L12 16.98l-5.64 2.96 1.08-6.27-4.56-4.44 6.3-.92L12 2.6z";

function drawRatingGlyph(
  cx: any,
  px: number,
  shape: ToneRatingShape,
  fillState: FillState,
  tint: string
) {
  if (px <= 0) return;
  cx.save();
  cx.scale(px / 24, px / 24);
  cx.lineWidth = (1.5 * 24) / px;
  cx.lineCap = "round";
  cx.lineJoin = "round";
  const star = shape === "star" ? new Path2D(STAR_PATH) : null;
  const traceCircle = () => {
    cx.beginPath();
    cx.arc(12, 12, 8.5, 0, Math.PI * 2);
  };
  if (fillState === "empty") {
    cx.strokeStyle = alphaOf(tint, 0.32);
    if (star) cx.stroke(star);
    else {
      traceCircle();
      cx.stroke();
    }
  } else {
    cx.strokeStyle = tint;
    cx.fillStyle = tint;
    if (fillState === "full") {
      if (star) {
        cx.fill(star);
        cx.stroke(star);
      } else {
        traceCircle();
        cx.fill();
        cx.stroke();
      }
    } else {
      if (star) cx.stroke(star);
      else {
        traceCircle();
        cx.stroke();
      }
      cx.save();
      cx.beginPath();
      cx.rect(0, 0, 12, 24);
      cx.clip();
      if (star) cx.fill(star);
      else {
        traceCircle();
        cx.fill();
      }
      cx.restore();
    }
  }
  cx.restore();
}

function RatingGlyph(props: {
  shape: ToneRatingShape;
  fillState: FillState;
  tint: string;
  px: number;
}) {
  return (
    <Canvas
      style={{ width: props.px, height: props.px, pointerEvents: "none" }}
      draw={(cx, size) => {
        drawRatingGlyph(cx, size.width, props.shape, props.fillState, props.tint);
      }}
    />
  );
}

export function ToneRating(props: ToneRatingProps) {
  const uncontrolled = signal(
    clampRatingScore(props.defaultValue ?? 0, safeRatingMax(props.max), !!props.allowHalf)
  );
  const hoverValue = signal<number | null>(null);
  const itemRefs: (ViewRef | undefined)[] = [];

  const zh = () => (props.locale ?? "en").toLowerCase().startsWith("zh");
  const safeMax = () => safeRatingMax(props.max);
  const allowHalf = () => !!props.allowHalf;
  const step = () => (allowHalf() ? 0.5 : 1);
  const disabled = () => !!props.disabled;
  const interactive = () => !props.readOnly && !disabled();
  const currentValue = () =>
    clampRatingScore(
      props.value !== undefined ? props.value : uncontrolled(),
      safeMax(),
      allowHalf()
    );
  const displayValue = () => {
    const hover = hoverValue();
    return hover !== null ? hover : currentValue();
  };
  const fillStateFor = (index: number): FillState => {
    const value = displayValue();
    if (value >= index) return "full";
    if (allowHalf() && value >= index - 0.5) return "half";
    return "empty";
  };
  const isChecked = (index: number) =>
    currentValue() === index || (allowHalf() && currentValue() === index - 0.5);
  const activeTierLabel = () => {
    const labels = read(props.labels);
    const value = displayValue();
    if (!labels || labels.length === 0 || value <= 0) return undefined;
    return labels[Math.min(labels.length - 1, Math.ceil(value) - 1)];
  };
  const errorMessage = () =>
    typeof props.error === "string" && props.error.length > 0 ? props.error : undefined;
  const hasError = () => Boolean(props.error);
  const ariaLabel = () => props.accessibilityLabel ?? props["aria-label"] ?? null;
  const ariaLabelledBy = () => props["aria-labelledby"];
  const describedBy = () => props["aria-describedby"] ?? props.accessibilityHint ?? undefined;
  const groupLabel = (): string | undefined => {
    const explicit = ariaLabel();
    if (explicit) return explicit;
    if (ariaLabelledBy()) return undefined;
    const max = safeMax();
    const value = currentValue();
    if (props.readOnly) {
      return zh() ? `评分 ${value} / ${max}` : `Rated ${value} out of ${max}`;
    }
    return zh() ? "评分" : "Rating";
  };
  const itemAriaLabel = (index: number) => {
    const max = safeMax();
    const tier = read(props.labels)?.[index - 1];
    const halfChecked = allowHalf() && currentValue() === index - 0.5;
    const announced = halfChecked ? index - 0.5 : index;
    if (tier) return `${announced} / ${max} (${tier})`;
    return zh() ? `${announced} 分（共 ${max} 分）` : `${announced} out of ${max}`;
  };
  const valueText = () => (allowHalf() ? displayValue().toFixed(1) : String(displayValue()));

  const look = ratingLook({
    size: () => read(props.size),
    tone: () => read(props.tone),
    interactive,
    disabled,
    error: hasError,
    labels: () => read(props.labels),
    style: () => read(props.style),
  });

  const commitScore = (next: number) => {
    if (!interactive()) return;
    const sanitized = clampRatingScore(next, safeMax(), allowHalf());
    const resolved = props.clearable && sanitized === currentValue() ? 0 : sanitized;
    if (resolved === currentValue()) return;
    if (props.value === undefined) uncontrolled.set(resolved);
    props.onChange?.(resolved);
  };

  const pointerScore = (x: number, index: number) => {
    if (!allowHalf()) return index;
    return x < look.itemSize / 2 ? index - 0.5 : index;
  };

  const focusByScore = (score: number) => {
    const max = safeMax();
    const idx = Math.max(0, Math.min(max - 1, Math.ceil(score) - 1));
    itemRefs[idx]?.focus();
  };

  const handleItemPress = (index: number, e: PressEvent) => {
    if (!interactive()) return;
    const score = allowHalf() && e.clickCount > 0 ? pointerScore(e.position.x, index) : index;
    commitScore(score);
  };

  const previewAt = (index: number, e: MouseEvent) => {
    if (!interactive()) return;
    hoverValue.set(pointerScore(e.position.x, index));
  };

  const handleKeyDown = (e: KeyEvent, index: number) => {
    if (!interactive()) return;
    const max = safeMax();
    const current = currentValue();
    const stp = step();
    const go = (next: number) => {
      commitScore(next);
      focusByScore(next);
    };
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      go(Math.min(max, current + stp));
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      const min = props.clearable ? 0 : stp;
      go(Math.max(min, current - stp));
      return;
    }
    if (e.key === "Home") {
      go(props.clearable ? 0 : stp);
      return;
    }
    if (e.key === "End") {
      go(max);
      return;
    }
    if (e.key.length === 1 && e.key >= "0" && e.key <= "9") {
      const n = Number(e.key);
      if (n === 0 && props.clearable) {
        commitScore(0);
      } else if (n >= 1 && n <= max) {
        commitScore(n);
        focusByScore(n);
      }
    }
  };

  const max = safeMax();
  const items: any[] = [];
  for (let index = 1; index <= max; index++) {
    if (props.readOnly) {
      items.push(
        <View
          testID={props.testID ? `${props.testID}-item-${index}` : undefined}
          style={look.readOnlyGlyphStyle}
        >
          <RatingGlyph
            shape={read(props.shape, "star") as ToneRatingShape}
            fillState={fillStateFor(index)}
            tint={look.tint}
            px={look.glyphSize}
          />
        </View>
      );
    } else {
      items.push(
        <View
          testID={props.testID ? `${props.testID}-item-${index}` : undefined}
          ref={(node: ViewRef) => {
            itemRefs[index - 1] = node;
          }}
          focusable={interactive()}
          disabled={disabled()}
          role="radio"
          accessibilityLabel={itemAriaLabel(index)}
          accessibilityState={{ checked: isChecked(index), disabled: disabled() }}
          onPress={(e: PressEvent) => handleItemPress(index, e)}
          onMouseEnter={(e: MouseEvent) => previewAt(index, e)}
          onMouseMove={(e: MouseEvent) => previewAt(index, e)}
          onMouseLeave={() => {
            if (interactive()) hoverValue.set(null);
          }}
          onKeyDown={(e: KeyEvent) => handleKeyDown(e, index)}
          style={look.itemStyle}
          hoverStyle={look.itemHoverStyle}
          activeStyle={look.itemActiveStyle}
          focusVisibleStyle={look.itemFocusVisibleStyle}
        >
          <RatingGlyph
            shape={read(props.shape, "star") as ToneRatingShape}
            fillState={fillStateFor(index)}
            tint={look.tint}
            px={look.glyphSize}
          />
        </View>
      );
    }
  }

  return (
    <View
      testID={props.testID}
      nativeID={props.id}
      class={props.class ?? props.className}
      style={look.rootStyle}
    >
      <View style={look.rowStyle}>
        <View
          testID={props.testID ? `${props.testID}-group` : undefined}
          role={props.readOnly ? "image" : "radiogroup"}
          accessibilityLabel={groupLabel() ?? undefined}
          accessibilityDescription={
            errorMessage() ?? describedBy() ?? props.accessibilityDescription ?? undefined
          }
          accessibilityState={{ disabled: disabled(), invalid: hasError() }}
          onMouseLeave={() => {
            if (interactive()) hoverValue.set(null);
          }}
          style={look.groupStyle}
        >
          {items}
        </View>
        {(props.showValue || activeTierLabel()) && (
          <View style={look.valueRowStyle}>
            {props.showValue ? (
              <View style={look.valueGroupStyle}>
                <Text testID={props.testID ? `${props.testID}-value` : undefined} style={look.valueStyle}>
                  {valueText()}
                </Text>
                <Text style={look.maxStyle}>{` / ${safeMax()}`}</Text>
              </View>
            ) : null}
            {read(props.labels) ? (
              <View style={look.labelWrapStyle}>
                {activeTierLabel() ? (
                  <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle}>
                    {activeTierLabel()}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        )}
      </View>
      {errorMessage() ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          nativeID={props.id ? `${props.id}-err` : undefined}
          style={look.errorRowStyle}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={look.errorTextStyle}>{errorMessage()}</Text>
        </View>
      ) : null}
    </View>
  );
}

export type { ToneRatingShape, ToneRatingSize, ToneRatingTone };
export const Rating = ToneRating;
export type RatingProps = ToneRatingProps;
export type RatingSize = ToneRatingSize;
export type RatingShape = ToneRatingShape;
export type RatingTone = ToneRatingTone;
export default ToneRating;
