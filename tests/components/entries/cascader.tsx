import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCascader, ToneField, ToneForm, type ToneCascaderOption } from "nsh-tone";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

const OPTIONS: ToneCascaderOption[] = [
  {
    value: "apac",
    label: "Asia Pacific",
    icon: "globe",
    children: [
      {
        value: "hkg",
        label: "Hong Kong",
        children: [
          { value: "hkg-01", label: "Hong Kong Island" },
          { value: "hkg-02", label: "Kowloon", disabled: true },
        ],
      },
      {
        value: "sin",
        label: "Singapore",
        children: [{ value: "sin-01", label: "Marina Bay" }],
      },
      {
        value: "tyo",
        label: "Tokyo",
        disabled: true,
        children: [{ value: "tyo-01", label: "Shibuya" }],
      },
    ],
  },
  {
    value: "eu",
    label: "Europe",
    icon: "compass",
    children: [
      {
        value: "fra",
        label: "Frankfurt",
        children: [{ value: "fra-01", label: "Bankenviertel" }],
      },
      { value: "lon", label: "London" },
    ],
  },
  { value: "latam", label: "Latin America", icon: "zap" },
];

const ZH_OPTIONS: ToneCascaderOption[] = [
  {
    value: "cn",
    label: "中国",
    children: [
      { value: "sh", label: "上海", children: [{ value: "pd", label: "浦东新区" }] },
      { value: "bj", label: "北京" },
    ],
  },
  { value: "jp", label: "日本" },
];

function CascaderFixture() {
  const locale = signal("en");
  const main = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const change = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const hover = signal<string[]>(["apac", "sin", "sin-01"]);
  const opens = signal("none");
  const openCtrl = signal(false);
  const ctrl = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const sheet = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const log = signal("none");
  const formErrors = signal<Record<string, string>>({ region: "Pick a region" });
  const formSaved = signal("none");
  const add = (entry: string) => log.set(append(log(), entry));
  const describePath = (path: string[], opts: ToneCascaderOption[]) =>
    `${path.join("/") || "(empty)"}[${opts.map((o) => o.label).join(">")}]`;

  return (
    <View style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>Cascader fixtures</Text>
        <ToneButton
          testID="cas-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="cas-locale"
          label="Toggle locale"
          size="sm"
          variant="ghost"
          onPress={() => locale.set(locale() === "en" ? "zh-CN" : "en")}
        />
      </View>

      <ToneCascader
        testID="cas-main"
        label="Destination"
        required
        description="Pick a destination"
        placeholder="Select a destination"
        options={OPTIONS}
        locale={locale()}
        value={main()}
        onChange={(path, opts) => {
          main.set(path);
          add(`main:${describePath(path, opts)}`);
        }}
        wrapperStyle={{ width: 420 }}
      />

      <ToneCascader
        testID="cas-change"
        label="Change on select"
        options={OPTIONS}
        changeOnSelect
        defaultValue={["apac", "hkg", "hkg-01"]}
        locale={locale()}
        value={change()}
        onChange={(path, opts) => {
          change.set(path);
          add(`change:${describePath(path, opts)}`);
        }}
        wrapperStyle={{ width: 420 }}
      />

      <ToneCascader
        testID="cas-hover"
        label="Hover expand"
        options={OPTIONS}
        expandTrigger="hover"
        locale={locale()}
        value={hover()}
        onChange={(path, opts) => {
          hover.set(path);
          add(`hover:${describePath(path, opts)}`);
        }}
        wrapperStyle={{ width: 420 }}
      />

      <ToneCascader
        testID="cas-last"
        label="Last label only"
        options={OPTIONS}
        showFullPath={false}
        separator=" › "
        defaultValue={["apac", "hkg", "hkg-01"]}
        clearable={false}
        locale={locale()}
        wrapperStyle={{ width: 420 }}
      />

      <ToneCascader
        testID="cas-open"
        label="Controlled open"
        options={OPTIONS}
        locale={locale()}
        value={ctrl()}
        open={openCtrl()}
        onOpenChange={(event) => {
          opens.set(append(opens(), event.open ? "open" : `close:${event.reason ?? ""}`));
          openCtrl.set(event.open);
        }}
        onChange={(path, opts) => {
          ctrl.set(path);
          add(`ctrl:${describePath(path, opts)}`);
        }}
        wrapperStyle={{ width: 420 }}
      />

      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Disabled</Text>
          <ToneCascader
            testID="cas-disabled"
            options={OPTIONS}
            disabled
            defaultValue={["eu", "lon"]}
            locale={locale()}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Inline error</Text>
          <ToneCascader
            testID="cas-error"
            label="Target"
            required
            description="Where to deploy"
            options={OPTIONS}
            error="Choose a target"
            locale={locale()}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Empty</Text>
          <ToneCascader
            testID="cas-empty"
            label="Nothing"
            placeholder="Pick something"
            emptyLabel="No places"
            options={[]}
            locale={locale()}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Forced mobile sheet</Text>
          <ToneCascader
            testID="cas-sheet"
            options={OPTIONS}
            forceMobileSheet
            locale={locale()}
            value={sheet()}
            onChange={(path, opts) => {
              sheet.set(path);
              add(`sheet:${describePath(path, opts)}`);
            }}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Sheet with title</Text>
          <ToneCascader
            testID="cas-mtitle"
            options={[]}
            emptyLabel="Nothing here"
            mobileTitle="Choose region"
            forceMobileSheet
            locale={locale()}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>No sheet</Text>
          <ToneCascader
            testID="cas-nosheet"
            options={OPTIONS}
            mobileSheet={false}
            defaultValue={["eu", "lon"]}
            locale={locale()}
            wrapperStyle={{ width: 320 }}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Chinese</Text>
          <ToneCascader
            testID="cas-zh"
            options={ZH_OPTIONS}
            locale="zh-CN"
            defaultValue={["cn", "sh", "pd"]}
            wrapperStyle={{ width: 320 }}
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneCascader testID="cas-sm" size="sm" options={OPTIONS} defaultValue={["eu", "lon"]} locale={locale()} wrapperStyle={{ width: 200 }} />
        <ToneCascader testID="cas-lg" size="lg" options={OPTIONS} defaultValue={["eu", "fra"]} locale={locale()} wrapperStyle={{ width: 220 }} />
      </View>

      <ToneForm
        errors={formErrors()}
        onFormSubmit={(values) => formSaved.set(JSON.stringify(values))}
        style={{ width: 420 }}
      >
        <ToneField name="region" label="Form region" description="Pick a form region" testID="cas-form-field">
          <ToneCascader
            testID="cas-form"
            name="region"
            accessibilityLabel="Form region"
            options={OPTIONS}
            defaultValue={["apac", "sin", "sin-01"]}
            locale={locale()}
          />
        </ToneField>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneButton testID="cas-form-submit" type="submit" size="sm" label="Submit form" />
          <ToneButton
            testID="cas-form-clear"
            size="sm"
            variant="secondary"
            label="Clear form error"
            onPress={() => formErrors.set({})}
          />
        </View>
      </ToneForm>

      <Text testID="cas-log">{log()}</Text>
      <Text testID="cas-opens">{opens()}</Text>
      <Text testID="cas-form-mirror">{`Form ${formSaved()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <CascaderFixture />
  </Window>
));
