import { signal, Text, token, View, type ViewRef } from "nsh";
import { ToneButton, ToneTour, type ToneTourStep } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

function DemoPanel(props: {
  title: string;
  hint: string;
  refCb?: (node: ViewRef) => void;
}) {
  return (
    <View
      testID={`demo-tour-panel-${props.title.toLowerCase()}`}
      ref={props.refCb}
      style={{
        flex: 1,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: card(),
        gap: 4,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{props.title}</Text>
      <Text style={{ fontSize: 12, color: secondary() }}>{props.hint}</Text>
    </View>
  );
}

/**
 * Gallery demo for `tour` (ToneTour): a small dashboard with three targets
 * and a guided tour (ViewRef target, static rect target, centered finish)
 * whose live log reports step changes, finish and skip.
 */
export function TourDemo() {
  const open = signal(false);
  const step = signal(0);
  const log = signal("idle");
  let profileRef: ViewRef | undefined;
  let settingsRef: ViewRef | undefined;

  const steps: ToneTourStep[] = [
    {
      id: "profile",
      target: () => profileRef,
      title: "Your profile",
      description: "The spotlight measures the profile panel through its ViewRef and dims everything else.",
      placement: "bottom",
    },
    {
      id: "settings",
      target: () => settingsRef,
      title: "Settings",
      description: "Arrow keys move between steps; the card falls back when there is no room on the preferred side.",
      placement: "right",
    },
    {
      id: "finish",
      title: "All set",
      description: "The last step has no target, so the glass card centers in the viewport with Done.",
    },
  ];

  return (
    <View testID="demo-tour-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <DemoPanel
          title="Profile"
          hint="ViewRef target"
          refCb={(node: ViewRef) => {
            profileRef = node;
          }}
        />
        <DemoPanel
          title="Settings"
          hint="Right placement"
          refCb={(node: ViewRef) => {
            settingsRef = node;
          }}
        />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-tour-start"
          size="sm"
          label="Start tour"
          onPress={() => {
            step.set(0);
            log.set("started");
            open.set(true);
          }}
        />
        <ToneButton
          testID="demo-tour-reset"
          size="sm"
          variant="secondary"
          label="Reset log"
          onPress={() => {
            log.set("idle");
            step.set(0);
          }}
        />
        <Text testID="demo-tour-status" style={{ fontSize: 12, color: muted() }}>
          {`step ${step() + 1}/3 · ${log()}`}
        </Text>
      </View>
      <ToneTour
        open={open()}
        onOpenChange={(next) => {
          open.set(next);
          if (!next && log() !== "finished" && log() !== "skipped") log.set("closed");
        }}
        steps={steps}
        step={step()}
        onStepChange={(index) => {
          step.set(index);
          log.set(`moved:${index + 1}`);
        }}
        onFinish={() => log.set("finished")}
        onSkip={() => log.set("skipped")}
        locale="en"
        testID="demo-tour"
      />
    </View>
  );
}
