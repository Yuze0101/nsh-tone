import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneRollingNumber, ToneThemeScope, type RollingNumberTrend } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));

function Btn(props: { id: string; label: string; press: () => void }) {
  return (
    <View testID={props.id} onPress={props.press}>
      <Text>{props.label}</Text>
    </View>
  );
}

function RollingNumberFixture() {
  const main = signal(1234);
  const trendVal = signal(32);
  const trendMode = signal<RollingNumberTrend>("auto");
  const reducedVal = signal(9);
  const instantVal = signal(1);
  const toggleScheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, width: 640, backgroundColor: bg() }}>
      <Text testID="root-title">Rolling number fixtures</Text>
      <ToneRollingNumber
        testID="rn-main"
        value={main()}
        locale="en"
        style={{ fontSize: 20, fontWeight: 600, lineHeight: 28, color: ink() }}
      />
      <ToneRollingNumber
        testID="rn-typed"
        value={1234}
        locale="en"
        style={{ fontSize: 28, fontWeight: 600, lineHeight: 36, color: ink() }}
      />
      <View style={{ flexDirection: "row", gap: 16, alignItems: "baseline" }}>
        <ToneRollingNumber
          testID="rn-decimals"
          value={-1248.5}
          decimals={1}
          prefix="$"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-affix"
          value={42}
          prefix="≈ "
          suffix=" ms"
          prefixClassName="font-medium"
          suffixClassName="text-xs"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-plus"
          value={12}
          signDisplay="always"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-except-zero"
          value={0}
          signDisplay="exceptZero"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-except-pos"
          value={5}
          signDisplay="exceptZero"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-never"
          value={-5}
          signDisplay="never"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-ascii"
          value={-5}
          asciiMinus
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "baseline" }}>
        <ToneRollingNumber
          testID="rn-currency"
          value={1234.5}
          currency="USD"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-currency-zh"
          value={1234.5}
          currency="CNY"
          locale="zh"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-percent"
          value={0.142}
          percent
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-percent-fixed"
          value={0.12}
          percent
          decimals={1}
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-compact-en"
          value={12345}
          compact
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-compact-zh"
          value={12345}
          compact
          locale="zh"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-compact-carry"
          value={999.996}
          compact
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-compact-zh-carry"
          value={9999.996}
          compact
          locale="zh"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "baseline" }}>
        <ToneRollingNumber
          testID="rn-str-currency"
          value="$48,290"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-str-percent"
          value="+14.2%"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-str-static"
          value="v1.0.1"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-str-zero"
          value="007"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-str-decimals"
          value="14.2"
          decimals={3}
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-fallback"
          value={Number.NaN}
          fallback="N/A"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-inf"
          value={Number.POSITIVE_INFINITY}
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-zh"
          value={1234.5}
          locale="zh"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-override"
          value={123}
          accessibilityLabel="Temperature"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
        <ToneRollingNumber
          testID="rn-aria"
          value={55}
          aria-label="Fifty five"
          locale="en"
          style={{ fontSize: 16, lineHeight: 22, color: ink() }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "baseline" }}>
        <ToneRollingNumber
          testID="rn-trend"
          value={trendVal()}
          trend={trendMode()}
          locale="en"
          style={{ fontSize: 18, lineHeight: 26, color: ink() }}
        />
        <ToneThemeScope motion="reduced">
          <ToneRollingNumber
            testID="rn-reduced"
            value={reducedVal()}
            locale="en"
            style={{ fontSize: 18, lineHeight: 26, color: ink() }}
          />
        </ToneThemeScope>
        <ToneThemeScope motion="instant">
          <ToneRollingNumber
            testID="rn-instant"
            value={instantVal()}
            locale="en"
            style={{ fontSize: 18, lineHeight: 26, color: ink() }}
          />
        </ToneThemeScope>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <Btn id="rn-bump" label="+100" press={() => main.set(main() + 100)} />
        <Btn id="rn-drop" label="-1000" press={() => main.set(main() - 1000)} />
        <Btn id="rn-set-9" label="set 9" press={() => main.set(9)} />
        <Btn id="rn-set-1000" label="set 1000" press={() => main.set(1000)} />
        <Btn id="rn-trend-up" label="trend up" press={() => trendMode.set(1)} />
        <Btn id="rn-trend-down" label="trend down" press={() => trendMode.set(-1)} />
        <Btn id="rn-trend-zero" label="trend zero" press={() => trendMode.set(0)} />
        <Btn id="rn-trend-auto" label="trend auto" press={() => trendMode.set("auto")} />
        <Btn id="rn-trend-bump" label="trend +10" press={() => trendVal.set(trendVal() + 10)} />
        <Btn id="rn-trend-drop" label="trend -10" press={() => trendVal.set(trendVal() - 10)} />
        <Btn id="rn-reduced-bump" label="reduced +1" press={() => reducedVal.set(reducedVal() + 1)} />
        <Btn id="rn-instant-bump" label="instant +1" press={() => instantVal.set(instantVal() + 1)} />
        <Btn id="rn-toggle-scheme" label="toggle scheme" press={toggleScheme} />
      </View>
      <Text testID="rn-log" style={{ fontSize: 12, color: muted() }}>{`main:${main()}`}</Text>
      <Text testID="rn-trend-log" style={{ fontSize: 12, color: muted() }}>{`trend:${trendVal()}:${trendMode()}`}</Text>
      <Text testID="rn-reduced-log" style={{ fontSize: 12, color: muted() }}>{`reduced:${reducedVal()}`}</Text>
      <Text testID="rn-instant-log" style={{ fontSize: 12, color: muted() }}>{`instant:${instantVal()}`}</Text>
      <Text testID="rn-tail" style={{ fontSize: 12, color: muted() }}>End of rolling number fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <RollingNumberFixture />
  </Window>
));
