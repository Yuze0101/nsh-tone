import { mount, signal, Text, token, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTour, toneFontFamily, type ToneTourStep } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const panel = (extra: Record<string, unknown> = {}) => ({
  padding: 14,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: card(),
  gap: 6,
  ...extra,
});

function TourShot() {
  const open = signal(true);
  let profileRef: ViewRef | undefined;
  const steps: ToneTourStep[] = [
    {
      id: "profile",
      target: () => profileRef,
      title: "Welcome to the tour",
      description: "Spotlight focuses the profile card; the glass card sits below it with Skip, Next and step dots.",
      placement: "bottom",
    },
    {
      id: "activity",
      title: "Activity",
      description: "The spotlight follows the next target with a 14pt placement gap.",
      target: { x: 286, y: 96, width: 250, height: 140 },
      placement: "bottom",
    },
    {
      id: "done",
      title: "Ready to finish",
      description: "The last step centers the card when no target is given.",
    },
  ];

  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneTour
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI spotlight coachmark · dimmed scrim slabs · floating glass card · step dots · keyboard navigation
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View
          testID="shot-tour-profile"
          ref={(node: ViewRef) => {
            profileRef = node;
          }}
          style={panel({ width: 250, height: 140 })}
        >
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Profile</Text>
          <Text style={{ fontSize: 12, color: secondary() }}>ViewRef target · 8pt spotlight padding</Text>
          <Text style={{ fontSize: 12, color: muted() }}>1pt accent ring + focus halo</Text>
        </View>
        <View style={panel({ width: 250, height: 140 })}>
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Activity</Text>
          <Text style={{ fontSize: 12, color: secondary() }}>Next step target</Text>
          <Text style={{ fontSize: 12, color: muted() }}>Right / left / bottom / top fallbacks</Text>
        </View>
        <View style={panel({ width: 180, height: 140 })}>
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Center</Text>
          <Text style={{ fontSize: 12, color: secondary() }}>No target: card centered</Text>
        </View>
      </View>
      <ToneTour
        open={open()}
        onOpenChange={(next) => open.set(next)}
        steps={steps}
        onSkip={() => open.set(false)}
        locale="en"
        testID="shot-tour"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TourShot />
  </Window>
));
