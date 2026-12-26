import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneSlideToConfirm, ToneThemeScope } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function ContainedToneButton(props: { testID: string; label: string; onPress: () => void }) {
  return (
    <Text testID={props.testID} role="button" focusable onPress={props.onPress} style={{ fontSize: 12, color: muted() }}>
      {props.label}
    </Text>
  );
}

export function SlideToConfirmFixture() {
  const locale = signal<"en" | "zh">("en");
  const log = signal("none");
  const attempt = signal(0);
  const pending = signal(false);
  const size = signal<"md" | "lg" | "xl" | "hero">("md");
  const fail = signal(false);
  const zh = (): boolean => locale() === "zh";
  const onConfirm = () => {
    const n = attempt() + 1;
    attempt.set(n);
    log.set(`confirm:${n}`);
    return new Promise<void>((resolve, reject) => {
      pending.set(true);
      setTimeout(() => {
        pending.set(false);
        if (fail()) reject(new Error("boom"));
        else resolve();
      }, 1200);
    });
  };
  return (
    <View testID="stc-root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="stc-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Slide to confirm fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ContainedToneButton testID="stc-locale" label="Locale" onPress={() => locale.set(zh() ? "en" : "zh")} />
        <ContainedToneButton testID="stc-fail" label="Fail" onPress={() => fail.set(!fail())} />
        <ContainedToneButton testID="stc-size-lg" label="lg" onPress={() => size.set(size() === "md" ? "lg" : "md")} />
        <ContainedToneButton testID="stc-reset" label="Reset" onPress={() => { log.set("none"); attempt.set(0); fail.set(false); }} />
      </View>
      <Text testID="stc-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()} pending:${pending()}`}</Text>

      {/* Main md control, 340 wide */}
      <View testID="stc-main-wrap" style={{ width: 340 }}>
        <ToneSlideToConfirm
          testID="stc-main"
          size={size()}
          locale={locale()}
          onConfirm={onConfirm}
          pendingLabel={zh() ? "发布中…" : "Deploying…"}
          successLabel={zh() ? "已发布到生产" : "Live in production"}
        >
          {zh() ? "向右滑动确认发布" : "Slide to confirm deploy"}
        </ToneSlideToConfirm>
      </View>

      {/* Fill off, disabled, custom aria label */}
      <View testID="stc-nofill-wrap" style={{ width: 340 }}>
        <ToneSlideToConfirm testID="stc-nofill" fill={false} label="No fill" />
      </View>
      <View testID="stc-disabled-wrap" style={{ width: 340 }}>
        <ToneSlideToConfirm testID="stc-disabled" disabled>Disabled slide</ToneSlideToConfirm>
      </View>
      <View testID="stc-aria-wrap" style={{ width: 340 }}>
        <ToneSlideToConfirm testID="stc-aria" size="hero" ariaLabel="Release production" onConfirm={() => log.set("aria-confirmed")}>
          <Text testID="stc-aria-child" style={{ fontSize: 14, color: muted() }}>Hero label</Text>
        </ToneSlideToConfirm>
      </View>

      {/* Reduced motion scope */}
      <ToneThemeScope motion="reduced">
        <View testID="stc-reduced-wrap" style={{ width: 340 }}>
          <ToneSlideToConfirm testID="stc-reduced" onConfirm={() => log.set("reduced-confirmed")}>Reduced slide</ToneSlideToConfirm>
        </View>
      </ToneThemeScope>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SlideToConfirmFixture />
  </Window>
));
