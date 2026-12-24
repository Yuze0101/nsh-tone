import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneDensityToggle,
  type ToneDensity,
  type ToneDensityValue,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));

function DensityToggleFixture() {
  const density = signal<ToneDensityValue>("default");
  const mainLog = signal<string[]>([]);
  const noSpacious = signal<ToneDensityValue>("default");
  const noSpaciousLog = signal<string[]>([]);
  const zh = signal<ToneDensity>("spacious");
  const zhLog = signal<string[]>([]);
  const zhtw = signal<ToneDensityValue>("compact");
  const aria = signal<ToneDensity>("default");
  const ariaLog = signal<string[]>([]);
  const disabled = signal<ToneDensity>("default");
  const disabledLog = signal<string[]>([]);
  const comfortable = signal<ToneDensityValue>("comfortable");
  const comfortableLog = signal<string[]>([]);
  const comfortableSpacious = signal<ToneDensityValue>("comfortable");
  const comfortableSpaciousLog = signal<string[]>([]);
  const latch = signal<ToneDensityValue>("default");
  const latchLog = signal<string[]>([]);
  const reactive = signal<ToneDensity>("default");
  const reactiveLog = signal<string[]>([]);
  const showSpacious = signal(true);
  const locale = signal("en");
  return (
    <View testID="dt-fixture" style={{ width: 1000, padding: 20, gap: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: 600 }}>Density toggles</Text>
      <View style={{ gap: 6 }}>
        <ToneDensityToggle
          testID="dt-main"
          density={density()}
          onChange={(d) => {
            density.set(d);
            mainLog.update((l) => [...l, d]);
          }}
        />
        <Text testID="dt-main-value" style={{ fontSize: 12, color: ink() }}>{`main ${density()}`}</Text>
        <Text testID="dt-main-log" style={{ fontSize: 12, color: inkMuted() }}>{mainLog().join(" | ") || "none"}</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton testID="dt-set-compact" label="Set compact" size="sm" onPress={() => density.set("compact")} />
          <ToneButton testID="dt-set-spacious" label="Set spacious" size="sm" onPress={() => density.set("spacious")} />
          <ToneButton testID="dt-set-default" label="Set default" size="sm" onPress={() => density.set("default")} />
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <ToneDensityToggle
          testID="dt-nospacious"
          density={noSpacious()}
          showSpacious={false}
          onChange={(d) => {
            noSpacious.set(d);
            noSpaciousLog.update((l) => [...l, d]);
          }}
        />
        <Text testID="dt-nospacious-log" style={{ fontSize: 12, color: inkMuted() }}>{`no-spacious ${noSpacious()} · ${noSpaciousLog().join(" | ") || "none"}`}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle
            testID="dt-zh"
            density={zh()}
            locale="zh"
            onChange={(d) => {
              zh.set(d);
              zhLog.update((l) => [...l, d]);
            }}
          />
          <Text testID="dt-zh-log" style={{ fontSize: 12, color: inkMuted() }}>{`zh ${zh()} · ${zhLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle testID="dt-zhtw" density={zhtw()} locale="zh-tw" onChange={(d) => zhtw.set(d)} />
          <Text testID="dt-zhtw-value" style={{ fontSize: 12, color: inkMuted() }}>{`zh-tw ${zhtw()}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle
            testID="dt-aria"
            density={aria()}
            size="md"
            ariaLabel="UI density"
            onChange={(d) => {
              aria.set(d);
              ariaLog.update((l) => [...l, d]);
            }}
          />
          <Text testID="dt-aria-log" style={{ fontSize: 12, color: inkMuted() }}>{`aria ${aria()} · ${ariaLog().join(" | ") || "none"}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle
            testID="dt-disabled"
            density={disabled()}
            disabled
            onChange={(d) => {
              disabled.set(d);
              disabledLog.update((l) => [...l, d]);
            }}
          />
          <Text testID="dt-disabled-log" style={{ fontSize: 12, color: inkMuted() }}>{`disabled ${disabled()} · ${disabledLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle
            testID="dt-comfortable"
            density={comfortable()}
            onChange={(d) => {
              comfortable.set(d);
              comfortableLog.update((l) => [...l, d]);
            }}
          />
          <Text testID="dt-comfortable-log" style={{ fontSize: 12, color: inkMuted() }}>{`comfortable ${comfortable()} · ${comfortableLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneDensityToggle
            testID="dt-comfortable-spacious"
            density={comfortableSpacious()}
            showSpacious={true}
            onChange={(d) => {
              comfortableSpacious.set(d);
              comfortableSpaciousLog.update((l) => [...l, d]);
            }}
          />
          <Text testID="dt-comfortable-spacious-log" style={{ fontSize: 12, color: inkMuted() }}>{`cs ${comfortableSpacious()} · ${comfortableSpaciousLog().join(" | ") || "none"}`}</Text>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <ToneDensityToggle
          testID="dt-latch"
          density={latch()}
          onChange={(d) => {
            latch.set(d);
            latchLog.update((l) => [...l, d]);
          }}
        />
        <Text testID="dt-latch-log" style={{ fontSize: 12, color: inkMuted() }}>{`latch ${latch()} · ${latchLog().join(" | ") || "none"}`}</Text>
        <ToneButton testID="dt-latch-comfortable" label="Set comfortable" size="sm" onPress={() => latch.set("comfortable")} />
      </View>
      <View style={{ gap: 6 }}>
        <ToneDensityToggle
          testID="dt-reactive"
          density={reactive()}
          showSpacious={showSpacious()}
          locale={locale()}
          onChange={(d) => {
            reactive.set(d);
            reactiveLog.update((l) => [...l, d]);
          }}
        />
        <Text testID="dt-reactive-log" style={{ fontSize: 12, color: inkMuted() }}>{`reactive ${reactive()} · ${reactiveLog().join(" | ") || "none"}`}</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton testID="dt-toggle-spacious" label="Toggle spacious" size="sm" onPress={() => showSpacious.set(!showSpacious())} />
          <ToneButton testID="dt-toggle-locale" label="Toggle locale" size="sm" onPress={() => locale.set(locale() === "en" ? "zh" : "en")} />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><DensityToggleFixture /></Window>);
