import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStepper, toneFontFamily } from "nsh-tone";

function StepperShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneStepper
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI workflow stepper · done / active / pending / error · horizontal / vertical
        </Text>
      </View>
      <ToneStepper
        testID="shot-st-basic"
        currentIndex={1}
        steps={[
          { id: "repo", label: "Repository", meta: "GitHub" },
          { id: "build", label: "Build", meta: "Vite 8" },
          { id: "deploy", label: "Deploy", meta: "Workers" },
        ]}
      />
      <ToneStepper
        testID="shot-st-status"
        currentIndex={1}
        steps={[
          { id: "repo", label: "Repository", meta: "Done" },
          { id: "build", label: "Build", meta: "Failed", status: "error" },
          { id: "review", label: "Review" },
          { id: "deploy", label: "Deploy", meta: "Workers" },
        ]}
      />
      <ToneStepper
        testID="shot-st-vertical"
        orientation="vertical"
        currentIndex={1}
        steps={[
          { id: "repo", label: "Repository", meta: "GitHub", description: "Pick a source" },
          { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
          { id: "deploy", label: "Deploy", meta: "Workers", status: "error", description: "Retry the upload" },
        ]}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StepperShot />
  </Window>
));
