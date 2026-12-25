import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneMentionInput, type ToneMentionItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const ITEMS: ToneMentionItem[] = [
  {
    id: "u1",
    trigger: "@",
    label: "Lin Zhixia",
    description: "Design Systems",
    group: "People",
    meta: "@lin",
    icon: "heart",
    keywords: ["design", "tokens"],
  },
  {
    id: "u2",
    trigger: "@",
    label: "Zhou Mingyuan",
    description: "Edge Runtime",
    group: "People",
    meta: "@zhou",
    keywords: ["edge", "runtime"],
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
    id: "t2",
    trigger: "#",
    label: "overlay-glass",
    description: "Neutral glass optics",
    group: "Topics",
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

/**
 * Gallery demo for `mention-input` (ToneMentionInput): a controlled
 * composer with @ people, # topics and / commands; typing a trigger opens
 * the caret-anchored glass listbox, picking inserts a token, and the status
 * line reports the value, last selection and submit result.
 */
export function MentionInputDemo() {
  const value = signal("");
  const lastSelection = signal("none");
  const submitted = signal("none");

  return (
    <View testID="demo-mi-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton
          testID="demo-mi-clear"
          size="sm"
          variant="secondary"
          label="Clear"
          onPress={() => {
            value.set("");
            lastSelection.set("none");
            submitted.set("none");
          }}
        />
        <Text style={{ fontSize: 12, color: muted() }}>
          Type @ for people, # for topics, / for commands
        </Text>
      </View>
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
        }}
      >
        <ToneMentionInput
          testID="demo-mi-input"
          value={value()}
          onChange={(next) => value.set(next)}
          items={ITEMS}
          rows={3}
          locale="en"
          accessibilityLabel="Message"
          onSelectMention={(sel) => {
            lastSelection.set(`${sel.trigger}${sel.item.id} · ${sel.insertedText.trim()}`);
          }}
          onSubmit={(next) => submitted.set(next)}
        />
      </View>
      <Text testID="demo-mi-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{`last: ${lastSelection()}`}</Text>
        {` · submit: ${submitted()} · chars ${value().length}`}
      </Text>
    </View>
  );
}
