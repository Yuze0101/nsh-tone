import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneFontSizeControl,
  ToneThemeScope,
  fontSizeControlLook,
  useToneMetrics,
  type ToneFontSize,
  type ToneFontSizeStep,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));

function FsLookProbe() {
  const l = fontSizeControlLook({});
  const r = l.stepperReadoutStyle;
  const b = l.stepperLabelStyle;
  const btn = l.stepperButtonStyle;
  const g = l.stepperGroupStyle;
  return (
    <Text testID="fs-look" style={{ fontSize: 12, color: inkMuted() }}>
      {`${r.fontSize}/${r.fontWeight}/${r.color}/${r.minWidth}|${b.fontSize}/${b.fontWeight}/${b.color}|${btn.width}x${btn.height}|${g.gap}/${g.padding}/${g.borderColor}/${g.backgroundColor}`}
    </Text>
  );
}

function ScaleProbe() {
  const metrics = useToneMetrics();
  return <Text testID="fs-scale" style={{ fontSize: 12, color: inkMuted() }}>{`base ${metrics().text.base} · ui ${metrics().uiFontSize}`}</Text>;
}

function FontSizeControlFixture() {
  const size = signal(15);
  const sizeLog = signal<number[]>([]);
  const mdSize = signal(14);
  const mdLog = signal<number[]>([]);
  const custom = signal(14);
  const customLog = signal<number[]>([]);
  const stepper = signal<number>(14);
  const stepperLog = signal<number[]>([]);
  const stepperDisabled = signal<number>(15);
  const stepperDisabledLog = signal<number[]>([]);
  const stepperCustom = signal<number>(16);
  const stepperCustomLog = signal<number[]>([]);
  const stepperOff = signal<number>(15);
  const stepperOffLog = signal<number[]>([]);
  const zhSize = signal<number>(13);
  const zhLog = signal<number[]>([]);
  const disabledSize = signal(15);
  const disabledLog = signal<number[]>([]);
  const reactiveLocale = signal("en");
  const reactiveControl = signal<ToneFontSizeStep>(14);
  const reactiveControlLog = signal<number[]>([]);
  const probeSize = signal(21);
  return (
    <View testID="fs-fixture" style={{ width: 1000, padding: 20, gap: 14 }}>
      <Text style={{ fontSize: 16, fontWeight: 600 }}>Font size controls</Text>
      <View style={{ gap: 6 }}>
        <ToneFontSizeControl
          testID="fs-main"
          size={size()}
          onChange={(s) => {
            size.set(s);
            sizeLog.update((l) => [...l, s]);
          }}
        />
        <Text testID="fs-main-value" style={{ fontSize: 12, color: ink() }}>{`main ${size()}`}</Text>
        <Text testID="fs-main-log" style={{ fontSize: 12, color: inkMuted() }}>{sizeLog().join(" | ") || "none"}</Text>
        <ToneThemeScope fontSize={String(size()) as ToneFontSize}>
          <ScaleProbe />
        </ToneThemeScope>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton testID="fs-set-13" label="Set 13" size="sm" onPress={() => size.set(13)} />
          <ToneButton testID="fs-set-16" label="Set 16" size="sm" onPress={() => size.set(16)} />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-md"
            size={mdSize()}
            controlSize="md"
            onChange={(s) => {
              mdSize.set(s);
              mdLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-md-log" style={{ fontSize: 12, color: inkMuted() }}>{`md ${mdSize()} · ${mdLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-custom"
            size={custom()}
            steps={[12, 14, 18]}
            onChange={(s) => {
              custom.set(s);
              customLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-custom-log" style={{ fontSize: 12, color: inkMuted() }}>{`custom ${custom()} · ${customLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-disabled"
            size={disabledSize()}
            disabled
            onChange={(s) => {
              disabledSize.set(s);
              disabledLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-disabled-log" style={{ fontSize: 12, color: inkMuted() }}>{`disabled ${disabledSize()} · ${disabledLog().join(" | ") || "none"}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-stepper"
            variant="stepper"
            size={stepper()}
            onChange={(s) => {
              stepper.set(s);
              stepperLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-stepper-log" style={{ fontSize: 12, color: inkMuted() }}>{`stepper ${stepper()} · ${stepperLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-stepper-disabled"
            variant="stepper"
            size={stepperDisabled()}
            disabled
            onChange={(s) => {
              stepperDisabled.set(s);
              stepperDisabledLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-stepper-disabled-log" style={{ fontSize: 12, color: inkMuted() }}>{`sd ${stepperDisabled()} · ${stepperDisabledLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-stepper-custom"
            variant="stepper"
            size={stepperCustom()}
            steps={[12, 16, 20]}
            onChange={(s) => {
              stepperCustom.set(s);
              stepperCustomLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-stepper-custom-log" style={{ fontSize: 12, color: inkMuted() }}>{`sc ${stepperCustom()} · ${stepperCustomLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-stepper-off"
            variant="stepper"
            size={stepperOff()}
            steps={[13, 14, 18]}
            onChange={(s) => {
              stepperOff.set(s);
              stepperOffLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-stepper-off-log" style={{ fontSize: 12, color: inkMuted() }}>{`so ${stepperOff()} · ${stepperOffLog().join(" | ") || "none"}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl
            testID="fs-zh-seg"
            size={zhSize()}
            locale="zh"
            onChange={(s) => {
              zhSize.set(s);
              zhLog.update((l) => [...l, s]);
            }}
          />
          <Text testID="fs-zh-log" style={{ fontSize: 12, color: inkMuted() }}>{`zh ${zhSize()} · ${zhLog().join(" | ") || "none"}`}</Text>
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl testID="fs-zh-stepper" variant="stepper" size={14} locale="zh-tw" onChange={() => {}} />
        </View>
        <View style={{ gap: 6 }}>
          <ToneFontSizeControl testID="fs-aria" ariaLabel="Reading size" size={15} onChange={() => {}} />
          <ToneFontSizeControl testID="fs-aria-stepper" variant="stepper" accessibilityLabel="Reading size stepper" size={15} onChange={() => {}} />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "center" }}>
        <ToneFontSizeControl testID="fs-probe" variant="stepper" size={probeSize()} steps={[21, 22]} onChange={probeSize.set} />
        <FsLookProbe />
      </View>
      <View style={{ gap: 6 }}>
        <ToneFontSizeControl
          testID="fs-reactive"
          size={reactiveControl()}
          locale={reactiveLocale()}
          onChange={(s) => {
            reactiveControl.set(s as ToneFontSizeStep);
            reactiveControlLog.update((l) => [...l, s]);
          }}
        />
        <Text testID="fs-reactive-log" style={{ fontSize: 12, color: inkMuted() }}>{`reactive ${reactiveControl()} · ${reactiveControlLog().join(" | ") || "none"}`}</Text>
        <ToneButton testID="fs-toggle-locale" label="Toggle locale" size="sm" onPress={() => reactiveLocale.set(reactiveLocale() === "en" ? "zh" : "en")} />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><FontSizeControlFixture /></Window>);
