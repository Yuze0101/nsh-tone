import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneAnimatedItem,
  ToneAnimatedList,
  ToneButton,
  toneFontFamily,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

const ROWS = [
  { id: "glass", label: "glass.tsx", meta: "14.2 KB" },
  { id: "calendar", label: "calendar.tsx", meta: "8.6 KB" },
  { id: "command", label: "command-dialog.tsx", meta: "7.4 KB" },
  { id: "primitive", label: "primitive.tsx", meta: "3.8 KB" },
] as const;

function Fact(props: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
        gap: 3,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{props.label}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.value}</Text>
    </View>
  );
}

function SpecTile(props: { title: string; body: string }) {
  return (
    <View
      style={{
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
        gap: 2,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>{props.title}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.body}</Text>
    </View>
  );
}

function AnimatedListShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: bg() }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
          ToneAnimatedList
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI popLayout spring list · bounded stagger · layout glide · reduced &amp; instant scopes
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
          <View style={{ width: 402, gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
                Rows · initial render settled
              </Text>
              <Text style={{ fontSize: 12, color: muted() }}>4 rows · keyed by id</Text>
            </View>
            <ToneAnimatedList testID="shot-al-list" items={ROWS} keyOf={(item) => item.id} style={{ gap: 6 }}>
              {(item) => (
                <ToneAnimatedItem
                  style={{
                    height: 40,
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 12,
                    gap: 8,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: border(),
                    backgroundColor: card(),
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: 500, color: ink() }}>{item().label}</Text>
                    <Text style={{ fontSize: 12, color: muted() }}>{item().meta}</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: muted() }}>×</Text>
                </ToneAnimatedItem>
              )}
            </ToneAnimatedList>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <SpecTile title="Enter · gentle spring" body="320 / 34 / 1 · opacity 0→1 · y +6→0 · scale 0.98→1" />
            <SpecTile title="Exit · popLayout" body="Pinned at last y · 110ms exit curve · y −4 · scale 0.98" />
            <SpecTile title="Stagger · scopes" body="40ms step capped at 160ms · reduced 120ms fade · instant cut" />
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <ToneButton size="xs" variant="secondary" label="Insert top" />
          <ToneButton size="xs" variant="ghost" label="Reset" />
          <ToneButton size="xs" variant="secondary" selected label="Full" />
          <ToneButton size="xs" variant="ghost" label="Reduced" />
          <ToneButton size="xs" variant="ghost" label="Instant" />
          <ToneButton size="xs" variant="secondary" selected label="Stagger" />
          <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
            4 items · motion full · stagger on · ready
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Fact label="Enter" value="6pt below + 0.98 scale fade up on the gentle spring · first render settled" />
        <Fact label="Exit · popLayout" value="Absolute overlay at last measured y · pointer + a11y off · 110ms exit curve" />
        <Fact label="Stagger · Layout glide" value="Bounded 40ms wave ≤160ms · siblings glide via NSH animateLayout spring" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AnimatedListShot />
  </Window>
));
