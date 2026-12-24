import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  MotionRoot,
  ToneButton,
  ToneButtonGroup,
  ToneMotionRoot,
  ToneThemeScope,
  useLookAxis,
  type ToneMotionMode,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));

function MotionProbe(props: { id: string; label: string }) {
  const axis = useLookAxis();
  const motion = axis.motion;
  const t = () => motion.transition({ durationMs: 200, easing: "out" });
  const s = () => motion.style("opacity");
  return (
    <View testID={props.id} style={{ gap: 2 }}>
      <Text testID={`${props.id}-label`} style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
        {props.label}
      </Text>
      <Text testID={`${props.id}-state`} style={{ fontSize: 12, color: inkMuted() }}>
        {`mode=${motion.mode()} state=${motion.state().mode} reduced=${motion.state().reduced} instant=${motion.state().instant} sys=${motion.state().systemReduce} dur=${t().durationMs} ease=${t().easingCss} style=${s().transitionDuration}`}
      </Text>
    </View>
  );
}

const MODES: ToneMotionMode[] = ["full", "reduced", "instant"];

function MotionRootFixture() {
  const mode = signal<ToneMotionMode>("full");
  return (
    <View testID="motion-fixture" style={{ width: 900, padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: 600 }}>Motion roots</Text>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Text testID="motion-before">Before</Text>
        <ToneMotionRoot>
          <Text testID="motion-inside">Inside</Text>
        </ToneMotionRoot>
        <Text testID="motion-after">After</Text>
      </View>
      <View style={{ gap: 8 }}>
        <ToneMotionRoot motion="reduced">
          <MotionProbe id="probe-default" label="default inherit" />
        </ToneMotionRoot>
        <MotionRoot motion="full">
          <MotionProbe id="probe-alias" label="alias" />
        </MotionRoot>
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButtonGroup testID="motion-modes" size="sm" accessibilityLabel="Motion tier">
          {MODES.map((m) => (
            <ToneButton
              testID={`motion-mode-${m}`}
              label={m === "full" ? "Full" : m === "reduced" ? "Reduced" : "Instant"}
              variant="ghost"
              size="sm"
              selected={mode() === m}
              onPress={() => mode.set(m)}
            />
          ))}
        </ToneButtonGroup>
        <Text testID="motion-mode-readout" style={{ fontSize: 12, color: inkMuted() }}>
          {`requested=${mode()}`}
        </Text>
      </View>
      <ToneMotionRoot motion={mode()}>
        <MotionProbe id="probe-live" label="live root" />
      </ToneMotionRoot>
      <ToneMotionRoot motion="reduced">
        <View style={{ gap: 8 }}>
          <MotionProbe id="probe-outer" label="outer reduced" />
          <ToneMotionRoot motion="full">
            <MotionProbe id="probe-inner" label="inner full" />
          </ToneMotionRoot>
          <ToneMotionRoot motion="instant">
            <MotionProbe id="probe-inner-instant" label="inner instant" />
          </ToneMotionRoot>
        </View>
      </ToneMotionRoot>
      <ToneThemeScope motion="instant">
        <ToneMotionRoot>
          <MotionProbe id="probe-scope" label="scope instant" />
        </ToneMotionRoot>
      </ToneThemeScope>
      <ToneMotionRoot motion="full">
        <Text testID="motion-plain">plain child</Text>
        <Text testID="motion-plain-2">second child</Text>
      </ToneMotionRoot>
    </View>
  );
}

mount(() => <Window id="main"><MotionRootFixture /></Window>);
