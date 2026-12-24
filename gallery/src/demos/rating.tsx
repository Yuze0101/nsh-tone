import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneButtonGroup, ToneRating, type ToneRatingShape, type ToneRatingSize, type ToneRatingTone } from "nsh-tone";

const LABELS = ["Poor", "Fair", "Good", "Great", "Excellent"];
const SHAPES: ToneRatingShape[] = ["star", "circle"];
const TONES: ToneRatingTone[] = ["default", "accent", "warning"];
const SIZES: ToneRatingSize[] = ["sm", "md", "lg"];

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `rating` (ToneRating): an interactive rating with shape,
 * tone and size pickers plus half-step/clearable, readOnly, disabled and error
 * samples and a live status line.
 */
export function RatingDemo() {
  const score = signal(3);
  const shape = signal<ToneRatingShape>("star");
  const tone = signal<ToneRatingTone>("default");
  const size = signal<ToneRatingSize>("md");
  const half = signal(2.5);
  const status = () => `score ${score().toFixed(1)} · half ${half().toFixed(1)} · ${shape()} · ${tone()} · ${size()}`;
  return (
    <View testID="demo-rating" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButtonGroup testID="demo-rating-shapes" size="sm" accessibilityLabel="Glyph shape">
          {SHAPES.map((s) => (
            <ToneButton
              testID={`demo-rating-shape-${s}`}
              label={s === "star" ? "Star" : "Circle"}
              variant="ghost"
              size="sm"
              selected={shape() === s}
              onPress={() => shape.set(s)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-rating-tones" size="sm" accessibilityLabel="Tint tone">
          {TONES.map((t) => (
            <ToneButton
              testID={`demo-rating-tone-${t}`}
              label={t === "default" ? "Ink" : t === "accent" ? "Accent" : "Warn"}
              variant="ghost"
              size="sm"
              selected={tone() === t}
              onPress={() => tone.set(t)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-rating-sizes" size="sm" accessibilityLabel="Glyph size">
          {SIZES.map((s) => (
            <ToneButton
              testID={`demo-rating-size-${s}`}
              label={s.toUpperCase()}
              variant="ghost"
              size="sm"
              selected={size() === s}
              onPress={() => size.set(s)}
            />
          ))}
        </ToneButtonGroup>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <ToneRating
          testID="demo-rating-main"
          value={score()}
          onChange={score.set}
          shape={shape()}
          tone={tone()}
          size={size()}
          showValue
          labels={LABELS}
        />
        <ToneRating
          testID="demo-rating-half"
          allowHalf
          clearable
          defaultValue={half()}
          onChange={half.set}
          shape="star"
          size="md"
          showValue
          labels={LABELS}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <ToneRating testID="demo-rating-readonly" readOnly allowHalf value={4.5} showValue labels={LABELS} size="sm" tone="accent" />
        <ToneRating testID="demo-rating-disabled" disabled defaultValue={2} showValue size="sm" />
        <ToneRating testID="demo-rating-error" error="Please rate the service" defaultValue={0} size="sm" />
      </View>
      <Text testID="demo-rating-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}
