import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneForm,
  ToneIcon,
  ToneMentionInput,
  type ToneMentionItem,
} from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

function MentionFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(append(log(), entry));
  const main = signal("hello ");
  const single = signal("");
  const dynamicValue = signal("");
  const customValue = signal("");
  const selection = signal("none");
  const submitted = signal("none");

  const avatar = (
    <View
      style={{
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: String(token("tone-accent-soft")),
        borderWidth: 1,
        borderColor: String(token("tone-border")),
      }}
    />
  );

  const items: ToneMentionItem[] = [
    {
      id: "u1",
      trigger: "@",
      label: "Lin Zhixia",
      description: "Design Systems",
      group: "People",
      meta: "@lin",
      keywords: ["design", "tokens"],
      icon: "heart",
    },
    {
      id: "u2",
      trigger: "@",
      label: "Zhou Mingyuan",
      description: "Edge Runtime",
      group: "People",
      avatar,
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
      icon: <ToneIcon name="zap" size={14} tint={muted()} />,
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
    {
      id: "g1",
      label: "General note",
      description: "Works for every trigger",
      group: "General",
    },
  ];

  return (
    <View
      testID="mi-root"
      style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <Text style={{ fontSize: 18, fontWeight: 600, color: ink() }}>MentionInput fixtures</Text>
        <Text testID="mi-submitted" style={{ fontSize: 12, color: muted() }}>
          {submitted()}
        </Text>
        <Text testID="mi-selection" style={{ fontSize: 12, color: muted() }}>
          {selection()}
        </Text>
        <Text testID="mi-log" style={{ fontSize: 12, color: muted() }}>
          {log()}
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 520, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Main composer</Text>
          <ToneMentionInput
            testID="mi-main"
            value={main()}
            onChange={(v) => main.set(v)}
            items={items}
            rows={3}
            accessibilityLabel="Message"
            onSubmit={(v) => submitted.set(`main:${v}`)}
            onSelectMention={(sel) => {
              selection.set(
                `${sel.trigger}${sel.item.id}|${sel.query}|${sel.insertedText}|${sel.start}|${sel.end}`
              );
            }}
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Single line</Text>
          <ToneMentionInput
            testID="mi-single"
            multiline={false}
            size="sm"
            value={single()}
            onChange={(v) => single.set(v)}
            items={items}
            accessibilityLabel="Single line"
            onSubmit={(v) => submitted.set(`single:${v}`)}
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Invalid required</Text>
          <ToneMentionInput
            testID="mi-invalid"
            defaultValue="locked"
            error="Name is required"
            required
            items={items}
            accessibilityLabel="Bio"
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Disabled</Text>
          <ToneMentionInput
            testID="mi-disabled"
            defaultValue="@lin"
            disabled
            items={items}
            accessibilityLabel="Disabled mentions"
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Read only</Text>
          <ToneMentionInput
            testID="mi-readonly"
            defaultValue="read only"
            readOnly
            items={items}
            accessibilityLabel="Read only mentions"
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Dynamic provider</Text>
          <ToneMentionInput
            testID="mi-dynamic"
            value={dynamicValue()}
            onChange={(v) => dynamicValue.set(v)}
            triggers={["@", "%"]}
            getItems={(trigger, query) => [
              {
                id: "d1",
                label: `result-${trigger}${query}`,
                description: "Dynamic match",
                group: "Dynamic",
                meta: trigger,
              },
            ]}
            accessibilityLabel="Dynamic"
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Custom trigger and insert</Text>
          <ToneMentionInput
            testID="mi-custom"
            value={customValue()}
            onChange={(v) => customValue.set(v)}
            triggers={["!"]}
            formatInsert={(item) => `[${item.label}] `}
            items={[{ id: "x1", label: "Boost", description: "Custom format" }]}
            accessibilityLabel="Custom mentions"
          />
        </View>
        <View style={{ width: 320, gap: 4 }}>
          <Text style={{ fontSize: 13, color: muted() }}>Chinese empty state</Text>
          <ToneMentionInput
            testID="mi-zh"
            locale="zh-CN"
            defaultValue="@zz"
            items={items}
          />
        </View>

        <ToneForm
          testID="mi-form"
          onSubmit={(e) => push(`form:${String(e.values.message)}`)}
          style={{ width: 320, gap: 8 }}
        >
          <ToneMentionInput
            testID="mi-form-input"
            name="message"
            defaultValue="hi "
            items={items}
            accessibilityLabel="Form message"
          />
          <ToneButton testID="mi-form-submit" type="submit" size="sm" label="Submit form" />
        </ToneForm>

        <ToneButton
          testID="mi-outside"
          size="sm"
          variant="secondary"
          label="Outside target"
          onPress={() => push("outside")}
        />

        <ToneForm
          testID="mi-form-err"
          errors={{ message: "Fix mentions" }}
          style={{ width: 320, gap: 8 }}
        >
          <ToneMentionInput
            testID="mi-form-err-input"
            name="message"
            defaultValue="x"
            items={items}
            accessibilityLabel="Form error message"
          />
        </ToneForm>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MentionFixture />
  </Window>
));
