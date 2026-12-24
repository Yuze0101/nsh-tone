import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneField, ToneForm, ToneTreeSelect, type ToneTreeSelectNode } from "nsh-tone";

const NODES: ToneTreeSelectNode[] = [
  {
    value: "core",
    label: "Core System",
    selectable: false,
    icon: "layers",
    children: [
      { value: "tokens", label: "Tokens", badge: "L0" },
      { value: "primitives", label: "Primitives", badge: "L1" },
    ],
  },
  {
    value: "design",
    label: "Design",
    icon: "folder",
    children: [
      { value: "button", label: "Button", badge: "Stable" },
      { value: "input", label: "Input", disabled: true },
      { value: "gamma-child", label: "Gamma Child" },
    ],
  },
  { value: "alpha", label: "Alpha", icon: "zap" },
  { value: "blocked", label: "Blocked", disabled: true, children: [{ value: "under", label: "Under" }] },
  { value: "gamma", label: "Gamma" },
];

const ZH_NODES: ToneTreeSelectNode[] = [
  {
    value: "eng",
    label: "工程",
    children: [
      { value: "fe", label: "前端", badge: "FE" },
      { value: "be", label: "后端" },
    ],
  },
  { value: "design", label: "设计" },
];

function TreeSelectFixture() {
  const single = signal("primitives");
  const singleLog = signal("none");
  const pathLog = signal("none");
  const multi = signal<string[]>(["tokens", "primitives"]);
  const multiLog = signal("none");
  const nosearchLog = signal("none");
  const formErrors = signal<Record<string, string>>({ component: "Pick from form" });
  const formSaved = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
        alignItems: "flex-start",
      }}
    >
      <ToneTreeSelect
        testID="ts-single"
        label="Component"
        required
        description="Pick a component"
        placeholder="Select component"
        nodes={NODES}
        value={single()}
        onChange={(v) => {
          single.set(String(v));
          singleLog.set(`${singleLog()} > ${String(v)}`);
        }}
        wrapperStyle={{ width: 420 }}
      />
      <Text testID="single-mirror">{`Single ${single()} log ${singleLog()}`}</Text>

      <ToneTreeSelect
        testID="ts-path"
        label="Path"
        description="Full path shown"
        nodes={NODES}
        defaultValue="primitives"
        showPath
        defaultExpandAll
        onValueChange={(v) => pathLog.set(String(v))}
        wrapperStyle={{ width: 420 }}
      />
      <Text testID="path-mirror">{`Path ${pathLog()}`}</Text>

      <ToneTreeSelect
        testID="ts-multi"
        label="Layers"
        placeholder="Pick layers"
        nodes={NODES}
        multiple
        maxTagCount={2}
        value={multi()}
        onChange={(v) => {
          multi.set(v as string[]);
          multiLog.set(`${multiLog()} > ${(v as string[]).join("+")}`);
        }}
        wrapperStyle={{ width: 420 }}
      />
      <Text testID="multi-mirror">{`Multi ${multi().join(",")} log ${multiLog()}`}</Text>

      <ToneTreeSelect
        testID="ts-disabled"
        label="Locked"
        nodes={NODES}
        disabled
        defaultValue="tokens"
        wrapperStyle={{ width: 420 }}
      />

      <ToneTreeSelect
        testID="ts-error"
        label="Target"
        nodes={NODES}
        error="Choose a node"
        wrapperStyle={{ width: 420 }}
      />

      <ToneTreeSelect
        testID="ts-empty"
        label="Empty"
        placeholder="Nothing to pick"
        nodes={[]}
        wrapperStyle={{ width: 420 }}
      />

      <ToneTreeSelect
        testID="ts-nosearch"
        label="No search"
        nodes={NODES}
        searchable={false}
        defaultValue="gamma"
        onValueChange={(v) => nosearchLog.set(String(v))}
        wrapperStyle={{ width: 420 }}
      />
      <Text testID="nosearch-mirror">{`NoSearch ${nosearchLog()}`}</Text>

      <ToneTreeSelect
        testID="ts-zh"
        label="部门"
        locale="zh-CN"
        nodes={ZH_NODES}
        defaultValue="fe"
        showPath
        wrapperStyle={{ width: 420 }}
      />

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneTreeSelect
          testID="ts-sm"
          label="Small"
          size="sm"
          nodes={NODES}
          defaultValue="tokens"
          wrapperStyle={{ width: 200 }}
        />
        <ToneTreeSelect
          testID="ts-lg"
          label="Large"
          size="lg"
          nodes={NODES}
          defaultValue="tokens"
          wrapperStyle={{ width: 220 }}
        />
      </View>

      <ToneForm
        errors={formErrors()}
        onFormSubmit={(values) => formSaved.set(JSON.stringify(values))}
        style={{ width: 420 }}
      >
        <ToneField name="component" label="Field tree" description="Pick a form node">
          <ToneTreeSelect
            testID="ts-form"
            name="component"
            accessibilityLabel="Field tree"
            nodes={NODES}
            defaultValue="tokens"
          />
        </ToneField>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneButton testID="ts-form-submit" type="submit" size="sm" label="Submit form" />
          <ToneButton testID="ts-form-clear" size="sm" variant="secondary" label="Clear form error" onPress={() => formErrors.set({})} />
        </View>
      </ToneForm>
      <Text testID="form-mirror">{`Form ${formSaved()}`}</Text>

      <View testID="toggle-scheme" role="button" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TreeSelectFixture />
  </Window>
));
