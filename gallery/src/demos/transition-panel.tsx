import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneThemeScope,
  ToneTransitionPanel,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneMotionMode,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const ink = () => String(token("tone-ink"));

const STEPS = [
  {
    id: "1",
    title: "1 · Tokens",
    body: "Accent, canvas and radius resolve per theme.",
  },
  {
    id: "2",
    title: "2 · Motion",
    body: "Enter on the gentle spring, exit in 110ms on the exit curve. Outgoing content pops out of layout while the new scene slides in from 14pt.",
  },
  {
    id: "3",
    title: "3 · Layout",
    body: "The panel clips travel and snaps to the incoming scene's height.",
  },
] as const;

/**
 * Gallery demo for `transition-panel` (ToneTransitionPanel): a three-step
 * guided flow whose Next/Previous drive forward/backward directional
 * transitions; toggles switch the locale direction and motion scope.
 */
export function TransitionPanelDemo() {
  const index = signal(0);
  const dir = signal(1);
  const rtl = signal(false);
  const mode = signal<ToneMotionMode>("full");
  const step = () => STEPS[index()]!;
  const next = () => {
    dir.set(1);
    index.set((index() + 1) % STEPS.length);
  };
  const prev = () => {
    dir.set(-1);
    index.set((index() + STEPS.length - 1) % STEPS.length);
  };
  const modes: Array<{ id: ToneMotionMode; label: string }> = [
    { id: "full", label: "Full" },
    { id: "reduced", label: "Reduced" },
    { id: "instant", label: "Instant" },
  ];

  return (
    <View testID="demo-tp-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Transition Panel 动效切换容器</Text>
          <Text
            testID="demo-tp-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`step ${step().id}/3 · dir ${dir()} · ${rtl() ? "ar" : "en"} · motion ${mode()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Keyed directional cross-fade + slide: outgoing scenes pop out of layout and fade on the exit curve.
        </Text>
        <ToneThemeScope motion={mode()}>
          <View style={{ width: "100%" }}>
            <ToneTransitionPanel
              testID="demo-tp-panel"
              activeKey={step().id}
              direction={dir()}
              locale={rtl() ? "ar" : "en"}
            >
              <View
                testID={`demo-tp-page-${step().id}`}
                style={{
                  width: "100%",
                  padding: 12,
                  gap: 6,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: border(),
                  backgroundColor: card(),
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{step().title}</Text>
                <Text style={{ fontSize: 12, color: muted() }}>{step().body}</Text>
              </View>
            </ToneTransitionPanel>
          </View>
        </ToneThemeScope>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <ToneButton testID="demo-tp-prev" size="xs" variant="ghost" label="Previous" onPress={prev} />
          <ToneButton testID="demo-tp-next" size="xs" variant="secondary" label="Next" onPress={next} />
          {modes.map((item) => (
            <ToneButton
              testID={`demo-tp-motion-${item.id}`}
              size="xs"
              variant={mode() === item.id ? "secondary" : "ghost"}
              selected={mode() === item.id}
              label={item.label}
              onPress={() => mode.set(item.id)}
            />
          ))}
          <ToneButton
            testID="demo-tp-rtl"
            size="xs"
            variant={rtl() ? "secondary" : "ghost"}
            selected={rtl()}
            label="RTL"
            onPress={() => rtl.set(!rtl())}
          />
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Enter gentle spring 320/34/1 from ±14pt · exit 110ms on the exit curve · reduced 120ms fade · instant cut · RTL mirrors
      </Text>
    </View>
  );
}
