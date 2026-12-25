import { mount, signal, Text, token, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneTour, type ToneTourStep } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const card = () => String(token("tone-bg-card"));
const ink = () => String(token("tone-ink"));

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function TourFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(append(log(), entry));

  const openA = signal(false);
  const localeA = signal("en");
  const openB = signal(false);
  const stepB = signal(0);
  let profileRef: ViewRef | undefined;

  const mainSteps: ToneTourStep[] = [
    {
      id: "profile",
      target: () => profileRef,
      title: "Welcome to the tour",
      description: "Spotlight focuses the profile card; the card sits below it.",
      placement: "bottom",
    },
    {
      id: "side",
      title: "Side placement",
      description: "The coachmark sits left of the right-hand target.",
      target: { x: 740, y: 180, width: 160, height: 100 },
      placement: "left",
    },
    {
      id: "bottom",
      title: "Above the bottom target",
      description: <Text testID="tour-jsx-desc">Custom description node for the bottom target.</Text>,
      target: { x: 360, y: 620, width: 200, height: 80 },
      placement: "top",
    },
    {
      id: "center",
      title: <Text testID="tour-jsx-title">Ready to finish</Text>,
      description: "No target on the last step, so the card centers.",
    },
  ];

  const controlledSteps: ToneTourStep[] = [
    {
      id: "b1",
      title: "Controlled one",
      description: "First controlled step, card right of the target.",
      target: { x: 80, y: 420, width: 180, height: 70 },
      placement: "right",
    },
    {
      id: "b2",
      title: "Controlled two",
      description: "Second controlled step with no target.",
    },
  ];

  return (
    <View style={{ width: "100%", height: "100%", padding: 16, gap: 12 }}>
      <Text>Tour fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton
          testID="tour-open"
          size="sm"
          label="Open EN tour"
          onPress={() => {
            localeA.set("en");
            openA.set(true);
          }}
        />
        <ToneButton
          testID="tour-open-zh"
          size="sm"
          variant="secondary"
          label="Open zh tour"
          onPress={() => {
            localeA.set("zh-CN");
            openA.set(true);
          }}
        />
        <ToneButton
          testID="tour-open-b"
          size="sm"
          variant="secondary"
          label="Open controlled tour"
          onPress={() => {
            stepB.set(0);
            openB.set(true);
          }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start" }}>
        <View
          testID="tour-target-profile"
          ref={(node: ViewRef) => {
            profileRef = node;
          }}
          style={{
            width: 220,
            height: 90,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            padding: 12,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Profile target</Text>
          <Text style={{ fontSize: 12, color: muted() }}>ViewRef-measured spotlight target</Text>
        </View>
        <View
          style={{
            width: 240,
            height: 140,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            padding: 12,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Tour playground</Text>
          <Text style={{ fontSize: 12, color: muted() }}>Steps, targets and placements</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text testID="tour-log" style={{ fontSize: 12, color: ink() }}>
          {log()}
        </Text>
      </View>
      <View
        testID="tour-target-side"
        style={{
          position: "absolute",
          left: 740,
          top: 180,
          width: 160,
          height: 100,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 12,
        }}
      >
        <Text style={{ fontSize: 12, color: muted() }}>Right-side target</Text>
      </View>
      <View
        testID="tour-target-bottom"
        style={{
          position: "absolute",
          left: 360,
          top: 620,
          width: 200,
          height: 80,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 12,
        }}
      >
        <Text style={{ fontSize: 12, color: muted() }}>Bottom target</Text>
      </View>
      <ToneTour
        open={openA()}
        onOpenChange={(open) => {
          openA.set(open);
          push(`openA:${open}`);
        }}
        steps={mainSteps}
        locale={localeA()}
        onStepChange={(index) => push(`step:${index}`)}
        onFinish={() => push("finish")}
        onSkip={() => push("skip")}
        testID="tour-main"
      />
      <ToneTour
        open={openB()}
        onOpenChange={(open) => {
          openB.set(open);
          push(`openB:${open}`);
        }}
        steps={controlledSteps}
        step={stepB()}
        onStepChange={(index) => {
          stepB.set(index);
          push(`bstep:${index}`);
        }}
        onSkip={() => push("bskip")}
        onFinish={() => push("bfinish")}
        skipLabel="Skip intro"
        showCloseButton={false}
        spotlightPadding={0}
        locale="en"
        testID="tour-b"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TourFixture />
  </Window>
));
