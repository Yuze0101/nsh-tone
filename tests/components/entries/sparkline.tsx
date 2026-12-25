import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSparkline } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const LINE_DATA = [12, 18, 15, 24, 21, 30, 28];
const AREA_DATA = [8, 14, 19, 16, 25, 29, 34];
const BAR_DATA = [8, 14, 10, 20];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function SparklineFixture() {
  const log = signal<string[]>([]);
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 16,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-start",
        backgroundColor: bg(),
      }}
    >
      <Text testID="sp-title" style={{ fontSize: 12, color: muted() }}>
        Sparklines {log().length}
      </Text>
      <ToneSparkline testID="sp-basic" data={LINE_DATA} variant="line" width={120} height={36} />
      <ToneSparkline testID="sp-area" data={AREA_DATA} width={120} height={36} />
      <ToneSparkline testID="sp-bars" data={BAR_DATA} variant="bars" width={96} height={32} />
      <ToneSparkline
        testID="sp-ref"
        data={[10, 15, 22, 18]}
        variant="line"
        showEndDot={false}
        referenceValue={20}
        width={100}
        height={30}
      />
      <ToneSparkline
        testID="sp-flat"
        data={[5, 5, 5]}
        showEndDot={false}
        width={100}
        height={30}
      />
      <ToneSparkline
        testID="sp-bars-flat"
        data={[5, 5]}
        variant="bars"
        width={60}
        height={28}
      />
      <ToneSparkline testID="sp-single" data={[7]} width={84} height={28} />
      <ToneSparkline testID="sp-empty" data={[Number.NaN, Number.POSITIVE_INFINITY]} />
      <ToneSparkline
        testID="sp-aria"
        data={[3, 6, 4]}
        ariaLabel="Revenue trend"
        colorVar="#3366ff"
        width={90}
        height={28}
      />
      <ToneSparkline
        testID="sp-interactive"
        data={LINE_DATA}
        labels={WEEKDAYS}
        variant="line"
        interactive
        width={140}
        height={40}
        valueFormatter={(v) => `$${v}k`}
      />
      <ToneSparkline
        testID="sp-bar-int"
        data={[4, 9, 6, 12]}
        labels={["Q1", "Q2", "Q3", "Q4"]}
        variant="bars"
        interactive
        width={100}
        height={32}
      />
      <ToneSparkline
        testID="sp-nolabel"
        data={[3, 7, 5]}
        interactive
        width={100}
        height={30}
      />
      <View style={{ width: 240 }}>
        <ToneSparkline testID="sp-responsive" data={[1, 2, 3]} responsive height={30} />
      </View>
      <View style={{ width: 200 }}>
        <ToneSparkline testID="sp-wfull" data={[2, 4, 3, 5]} className="w-full" height={30} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SparklineFixture />
  </Window>
));
