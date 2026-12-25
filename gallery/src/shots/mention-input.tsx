import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMentionInput, toneFontFamily, type ToneMentionItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const items: ToneMentionItem[] = [
  {
    id: "u1",
    trigger: "@",
    label: "Lin Zhixia",
    description: "Design Systems",
    group: "People",
    meta: "@lin",
    icon: "heart",
  },
  {
    id: "u2",
    trigger: "@",
    label: "Zhou Mingyuan",
    description: "Edge Runtime",
    group: "People",
    meta: "@zhou",
  },
  {
    id: "u3",
    trigger: "@",
    label: "Maya Chen",
    description: "On leave",
    group: "People",
    disabled: true,
  },
  {
    id: "t1",
    trigger: "#",
    label: "edge-wal",
    description: "Single-writer WAL",
    group: "Topics",
    icon: "zap",
  },
  {
    id: "c1",
    trigger: "/",
    label: "verify",
    description: "Run regression suite",
    group: "Commands",
    meta: "/verify",
  },
  {
    id: "c2",
    trigger: "/",
    label: "deploy",
    description: "Trigger canary deploy",
    group: "Commands",
  },
];

function MentionShot() {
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
          ToneMentionInput
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Caret-anchored @ / # / / suggestions · floating glass listbox · IME-safe · form-aware
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 12, color: muted() }}>Composer · type @ to mention</Text>
          <ToneMentionInput
            testID="shot-mi-main"
            defaultValue="Ask "
            items={items}
            rows={2}
            locale="en"
            accessibilityLabel="Message"
          />
        </View>
        <View
          style={{
            width: 230,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: ink() }}>Trigger tokens</Text>
          <Text style={{ fontSize: 12, color: secondary() }}>
            @ People · # Topics · / Commands
          </Text>
          <Text style={{ fontSize: 12, color: secondary() }}>
            Label / value / description / keyword filtering
          </Text>
          <Text style={{ fontSize: 12, color: secondary() }}>
            Disabled rows dim to 45% and are skipped
          </Text>
          <Text style={{ fontSize: 12, color: muted() }}>
            Static items or dynamic getItems(trigger, query)
          </Text>
          <View style={{ height: 1, backgroundColor: border(), marginVertical: 4 }} />
          <Text style={{ fontSize: 12, color: secondary() }}>
            Arrow keys move · Enter / Tab inserts · Esc closes
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MentionShot />
  </Window>
));
