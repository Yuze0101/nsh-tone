import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneStepper } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `stepper` (ToneStepper): an interactive horizontal Repo →
 * Build → Deploy flow with step clicks and Previous/Next buttons, a vertical
 * stack showing a done/active/error trail with descriptions, and a static
 * Chinese horizontal trail.
 */
export function StepperDemo() {
  const step = signal(1);
  const last = signal("none");
  const go = (next: number, source: string) => {
    const clamped = Math.max(0, Math.min(2, next));
    step.set(clamped);
    last.set(source);
  };
  return (
    <View testID="demo-st-wrap" style={{ gap: 12, alignItems: "stretch" }}>
      <ToneStepper
        testID="demo-st-h"
        currentIndex={step()}
        onStepClick={(i) => go(i, ["Repo", "Build", "Deploy"][i] ?? "step")}
        steps={[
          { id: "repo", label: "Repo", meta: "GitHub" },
          { id: "build", label: "Build", meta: "Vite 8" },
          { id: "deploy", label: "Deploy", meta: "Workers" },
        ]}
      />
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 8 }}>
        <ToneButton
          testID="demo-st-prev"
          size="sm"
          variant="secondary"
          label="Previous"
          disabled={step() === 0}
          onPress={() => go(step() - 1, "Previous")}
        />
        <ToneButton
          testID="demo-st-next"
          size="sm"
          label="Next"
          disabled={step() === 2}
          onPress={() => go(step() + 1, "Next")}
        />
      </View>
      <ToneStepper
        testID="demo-st-v"
        orientation="vertical"
        currentIndex={1}
        steps={[
          { id: "repo", label: "Repository", meta: "GitHub", description: "Pick a source" },
          { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
          { id: "deploy", label: "Deploy", meta: "Workers", status: "error", description: "Retry the upload" },
        ]}
      />
      <ToneStepper
        testID="demo-st-zh"
        locale="zh"
        currentIndex={1}
        steps={[
          { id: "repo", label: "选择仓库" },
          { id: "build", label: "构建配置" },
          { id: "deploy", label: "部署上线" },
        ]}
      />
      <Text testID="demo-st-status" style={{ fontSize: 12, color: muted() }}>
        {`step ${step() + 1}/3 · last ${last()}`}
      </Text>
    </View>
  );
}
