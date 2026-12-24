import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTagInput } from "nsh-tone";

function TagInputFixture() {
  const stack = signal<string[]>(["react", "tailwind", "base-ui"]);
  const stackLog = signal<string[]>(["start"]);
  const free = signal<string[]>(["alpha"]);
  const limit = signal<string[]>([]);
  const limitLog = signal<string[]>(["start"]);
  const disabled = signal<string[]>(["locked", "readonly"]);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-stack"
          value={stack()}
          onChange={(next) => {
            stack.set(next);
            stackLog.update((l) => [...l, next.join("+") || "none"]);
          }}
          placeholder="Add tag and press Enter..."
        />
      </View>
      <Text testID="ti-stack-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Stack ${stack().join(",") || "none"} · log ${stackLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-free"
          defaultValue={free()}
          onChange={(next) => free.set(next)}
          aria-label="Free tags"
          aria-describedby="Type comma to split"
        />
      </View>
      <Text testID="ti-free-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Free ${free().join(",") || "none"}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-limit"
          value={limit()}
          onChange={(next) => {
            limit.set(next);
            limitLog.update((l) => [...l, next.join("+") || "none"]);
          }}
          maxTags={2}
          stripHash
          placeholder="Up to two tags..."
        />
      </View>
      <Text testID="ti-limit-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Limit ${limit().join(",") || "none"} · log ${limitLog().join(" | ")}`}
      </Text>

      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-disabled"
          value={disabled()}
          onChange={(next) => disabled.set(next)}
          disabled
          locale="zh-CN"
        />
      </View>

      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-error"
          defaultValue={["one"]}
          error="At least one valid tag is required"
          required
        />
      </View>

      <View style={{ width: 420 }}>
        <ToneTagInput
          testID="ti-aria"
          aria-label="Keywords"
          aria-invalid="true"
          defaultValue={["k"]}
        />
      </View>

      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <View style={{ width: 200 }}>
          <ToneTagInput testID="ti-sm" size="sm" />
        </View>
        <View style={{ width: 200 }}>
          <ToneTagInput testID="ti-md" size="md" />
        </View>
        <View style={{ width: 200 }}>
          <ToneTagInput testID="ti-lg" size="lg" />
        </View>
      </View>

      <View style={{ width: 420 }}>
        <ToneTagInput testID="ti-zh" locale="zh-CN" />
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View testID="toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TagInputFixture /></Window>);
