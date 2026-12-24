import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneField, ToneForm, ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
  { id: "whatsnew", label: "What's New", description: "Release notes" },
];

const ZH_ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "设计令牌", description: "读取与导出" },
  { id: "deploy", label: "生产部署", description: "云端发布" },
  { id: "audit", label: "视觉审计", description: "自动化门禁" },
];

const ALL_DISABLED: ToneTransferItem[] = [
  { id: "a", label: "Alpha", description: "Locked", disabled: true },
  { id: "b", label: "Beta", description: "Locked", disabled: true },
];

function TransferFixture() {
  const main = signal<string[]>(["tokens"]);
  const mainLog = signal("none");
  const narrowLog = signal("none");
  const nosearchLog = signal("none");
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
      <View testID="toggle-scheme" role="button" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <ToneTransfer
        testID="tf-main"
        items={ITEMS}
        value={main()}
        onChange={(next) => {
          main.set(next);
          mainLog.set(`${mainLog()} > ${next.join("+") || "-"}`);
        }}
        style={{ width: 520 }}
      />
      <Text testID="main-mirror">{`Main ${main().join(",")} log ${mainLog()}`}</Text>

      <ToneTransfer
        testID="tf-narrow"
        items={ITEMS}
        defaultValue={["deploy"]}
        titles={["Available", "Assigned"]}
        listHeight={140}
        onChange={(next) => narrowLog.set(`${narrowLog()} > ${next.join("+") || "-"}`)}
        style={{ width: 360 }}
      />
      <Text testID="narrow-mirror">{`Narrow ${narrowLog()}`}</Text>

      <ToneTransfer
        testID="tf-nosearch"
        items={ITEMS}
        searchable={false}
        listHeight={120}
        onChange={(next) => nosearchLog.set(next.join("+") || "-")}
        style={{ width: 420 }}
      />
      <Text testID="nosearch-mirror">{`NoSearch ${nosearchLog()}`}</Text>

      <ToneTransfer
        testID="tf-disabled"
        items={ITEMS}
        disabled
        defaultValue={["tokens"]}
        listHeight={120}
        style={{ width: 420 }}
      />

      <ToneTransfer
        testID="tf-zh"
        items={ZH_ITEMS}
        locale="zh-CN"
        defaultValue={["deploy"]}
        listHeight={120}
        style={{ width: 360 }}
      />

      <ToneTransfer
        testID="tf-all-disabled"
        items={ALL_DISABLED}
        searchable={false}
        listHeight={120}
        style={{ width: 420 }}
      />

      <ToneTransfer
        testID="tf-empty"
        items={[]}
        listHeight={120}
        style={{ width: 420 }}
      />

      <ToneForm onFormSubmit={(values) => formSaved.set(JSON.stringify(values))} style={{ width: 420 }}>
        <ToneField name="layers" label="Form layers" description="Pick layers">
          <ToneTransfer
            testID="tf-form"
            name="layers"
            items={ITEMS}
            defaultValue={["deploy"]}
            listHeight={120}
            searchable={false}
          />
        </ToneField>
        <ToneButton testID="tf-form-submit" type="submit" size="sm" label="Submit form" />
      </ToneForm>
      <Text testID="form-mirror">{`Form ${formSaved()}`}</Text>

    </View>
  );
}

mount(() => (
  <Window id="main">
    <TransferFixture />
  </Window>
));
