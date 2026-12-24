import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneButtonGroup,
  ToneMotionRoot,
  useLookAxis,
  type ToneMotionMode,
} from "nsh-tone";

const MODES: ToneMotionMode[] = ["full", "reduced", "instant"];

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));
const active = () => String(token("tone-bg-active"));
const accent = () => String(token("tone-accent"));

function MotionBody(props: {
  mode: ReturnType<typeof signal<ToneMotionMode>>;
  shown: ReturnType<typeof signal<boolean>>;
}) {
  const axis = useLookAxis();
  const motion = axis.motion;
  const transition = () => motion.transition({ durationMs: 220, easing: "out" });
  const status = () =>
    `tier ${motion.mode()} · state ${motion.state().mode} · ${transition().durationMs}ms · ${transition().easingCss} · sample ${props.shown() ? "shown" : "hidden"}`;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneButtonGroup testID="demo-motion-tiers" size="sm" accessibilityLabel="Motion tier">
          {MODES.map((m) => (
            <ToneButton
              testID={`demo-motion-tier-${m}`}
              label={m === "full" ? "Full" : m === "reduced" ? "Reduced" : "Instant"}
              variant="ghost"
              size="sm"
              selected={props.mode() === m}
              onPress={() => props.mode.set(m)}
            />
          ))}
        </ToneButtonGroup>
        <ToneButton
          testID="demo-motion-toggle"
          label={props.shown() ? "Hide sample" : "Show sample"}
          variant="secondary"
          size="sm"
          onPress={() => props.shown.set(!props.shown())}
        />
      </View>
      <View
        testID="demo-motion-sample"
        style={{
          height: 64,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: surface(),
          padding: 12,
          justifyContent: "center",
          gap: 8,
          opacity: props.shown() ? 1 : 0.35,
          scale: props.shown() ? 1 : 0.94,
          ...motion.style("opacity, transform", { durationMs: 220, easing: "out" }),
        }}
      >
        <View
          style={{
            width: 40,
            height: 6,
            borderRadius: 3,
            backgroundColor: accent(),
            ...motion.style("opacity", { durationMs: 220 }),
          }}
        />
        <View style={{ height: 1, backgroundColor: border() }} />
        <View
          style={{
            width: 140,
            height: 8,
            borderRadius: 4,
            backgroundColor: active(),
            ...motion.style("opacity", { durationMs: 220 }),
          }}
        />
      </View>
      <Text testID="demo-motion-status" style={{ fontSize: 12, color: inkMuted() }}>
        {status()}
      </Text>
    </View>
  );
}

/**
 * Gallery demo for `motion-root` (ToneMotionRoot): a local three-tier motion
 * boundary (full / reduced / instant) with a sample card whose transition
 * styles follow the resolved tier, plus live status readout.
 */
export function MotionRootDemo() {
  const mode = signal<ToneMotionMode>("full");
  const shown = signal(true);
  return (
    <View testID="demo-motion-root" style={{ gap: 10 }}>
      <ToneMotionRoot motion={mode()}>
        <MotionBody mode={mode} shown={shown} />
      </ToneMotionRoot>
      <Text testID="demo-motion-note" style={{ fontSize: 12, color: ink() }}>
        {`Boundary renders no wrapper · requested ${mode()}`}
      </Text>
    </View>
  );
}
