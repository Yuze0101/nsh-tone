import { signal, Text, token, View } from "nsh";
import { ToneTagInput } from "nsh-tone";

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `tag-input` (ToneTagInput): a controlled tag field with
 * chips and removal, a maxTags=3 stripHash field, an invalid field with an
 * alert row, a disabled field and sm/md/lg sizes with a live status line.
 */
export function TagInputDemo() {
  const stack = signal<string[]>(["design", "tokens"]);
  const limit = signal<string[]>([]);
  const updates = signal(0);
  const bump = () => updates.update((n) => n + 1);
  return (
    <View testID="demo-ti" style={{ gap: 10 }}>
      <ToneTagInput
        testID="demo-ti-main"
        value={stack()}
        onChange={(next) => {
          stack.set(next);
          bump();
        }}
        placeholder="Type tag and press Enter..."
      />
      <ToneTagInput
        testID="demo-ti-limit"
        value={limit()}
        onChange={(next) => {
          limit.set(next);
          bump();
        }}
        maxTags={3}
        stripHash
        placeholder="Add up to three #tags..."
      />
      <ToneTagInput
        testID="demo-ti-error"
        defaultValue={["draft"]}
        error="At least one tag is required"
      />
      <ToneTagInput testID="demo-ti-disabled" defaultValue={["locked", "archived"]} disabled />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <View style={{ width: 152 }}>
          <ToneTagInput testID="demo-ti-sm" size="sm" placeholder="Small" />
        </View>
        <View style={{ width: 152 }}>
          <ToneTagInput testID="demo-ti-md" size="md" placeholder="Medium" />
        </View>
        <View style={{ width: 152 }}>
          <ToneTagInput testID="demo-ti-lg" size="lg" placeholder="Large" />
        </View>
      </View>
      <Text testID="demo-ti-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`stack ${stack().join(",") || "none"} · limit ${limit().join(",") || "none"} · ${updates()} updates`}
      </Text>
    </View>
  );
}
