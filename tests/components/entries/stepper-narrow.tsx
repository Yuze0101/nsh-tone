import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStepper } from "nsh-tone";

function StepperNarrowFixture() {
  return (
    <View testID="narrow-root" style={{ flex: 1, padding: 16, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>narrow stepper fixture</Text>
      <ToneStepper
        testID="st-narrow"
        currentIndex={2}
        steps={[
          { id: "one", label: "Repository setup" },
          { id: "two", label: "Build configuration" },
          { id: "three", label: "Preview deployment" },
          { id: "four", label: "Review changes" },
          { id: "five", label: "Production release" },
        ]}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StepperNarrowFixture />
  </Window>
));
