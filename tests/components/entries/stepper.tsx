import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStepper } from "nsh-tone";

function StepperFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const basicIndex = signal(1);
  const basicLog = signal("none");
  const explicitLog = signal("none");
  const verticalLog = signal("none");
  const disabledLog = signal("none");
  const muted = () => String(token("tone-ink-muted"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Stepper fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <ToneStepper
        testID="st-basic"
        currentIndex={basicIndex()}
        onStepClick={(i) => {
          basicIndex.set(i);
          basicLog.set(`click ${i}`);
        }}
        steps={[
          { id: "repo", label: "Repository", meta: "GitHub" },
          { id: "build", label: "Build", meta: "Vite 8" },
          { id: "deploy", label: "Deploy", meta: "Workers" },
        ]}
      />
      <Text testID="st-basic-status" style={{ fontSize: 12, color: muted() }}>{`index ${basicIndex()} · log ${basicLog()}`}</Text>

      <ToneStepper
        testID="st-explicit"
        currentIndex={0}
        onStepClick={(i) => explicitLog.set(`explicit ${i}`)}
        steps={[
          { id: "a", label: "Done", status: "done", meta: "A1" },
          { id: "b", label: "Failed", status: "error", description: "Fix the build" },
          { id: "c", label: "Pending", status: "pending" },
          { id: "d", label: "Active", status: "active" },
        ]}
      />
      <Text testID="st-explicit-log" style={{ fontSize: 12, color: muted() }}>{`explicit ${explicitLog()}`}</Text>

      <ToneStepper
        testID="st-vertical"
        orientation="vertical"
        currentIndex={1}
        onStepClick={(i) => verticalLog.set(`v ${i}`)}
        steps={[
          { id: "repo", label: "Repository", meta: "GitHub", description: "Pick a source" },
          { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
          { id: "review", label: "Review", description: "Check output" },
          { id: "deploy", label: "Deploy", status: "error", description: "Retry the upload" },
        ]}
      />
      <Text testID="st-vertical-log" style={{ fontSize: 12, color: muted() }}>{`vertical ${verticalLog()}`}</Text>

      <ToneStepper
        testID="st-disabled"
        currentIndex={0}
        onStepClick={(i) => disabledLog.set(`enabled ${i}`)}
        steps={[
          { id: "a", label: "Ready" },
          { id: "b", label: "Locked", disabled: true },
          { id: "c", label: "Done" },
        ]}
      />
      <Text testID="st-disabled-log" style={{ fontSize: 12, color: muted() }}>{`disabled ${disabledLog()}`}</Text>

      <ToneStepper
        testID="st-static"
        currentIndex={1}
        steps={[
          { id: "one", label: "One" },
          { id: "two", label: "Two" },
          { id: "three", label: "Three" },
        ]}
      />

      <ToneStepper
        testID="st-zh"
        locale="zh"
        currentIndex={1}
        steps={[
          { id: "repo", label: "选择仓库", meta: "GitHub" },
          { id: "build", label: "构建配置", meta: "Vite 8" },
          { id: "deploy", label: "部署上线", meta: "Workers" },
        ]}
      />

      <ToneStepper
        testID="st-aria"
        ariaLabel="Checkout steps"
        accessibilityLabel="Ignored"
        currentIndex={0}
        steps={[{ id: "a", label: "Cart" }, { id: "b", label: "Pay" }]}
      />

      <ToneStepper testID="st-bounds" currentIndex={-1} steps={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} />
      <ToneStepper testID="st-over" currentIndex={9} steps={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} />

      <ToneStepper
        testID="st-custom-desc"
        currentIndex={0}
        steps={[
          {
            id: "a",
            label: "Custom",
            description: (
              <View testID="st-desc-custom">
                <Text style={{ fontSize: 12 }}>Rich description</Text>
              </View>
            ),
          },
          { id: "b", label: "Plain" },
        ]}
      />

      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>stepper fixture ready</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StepperFixture />
  </Window>
));
