import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneRating,
  clampRatingScore,
  safeRatingMax,
} from "nsh-tone";

const LABELS = ["Poor", "Fair", "Good", "Great", "Excellent"];
const ZH_LABELS = ["差", "一般", "好", "很好", "极佳"];

function RatingFixture() {
  const score = signal(0);
  const events = signal<string[]>([]);
  const log = (entry: string) => events.update((list) => [...list.slice(-20), entry]);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const bg = String(token("tone-bg"));
  const inkMuted = String(token("tone-ink-muted"));
  const helpers = `max ${safeRatingMax(0)},${safeRatingMax(20)},${safeRatingMax(Number.NaN)},${safeRatingMax(7.8)} · clamp ${clampRatingScore(4.3, 5, false)},${clampRatingScore(4.3, 5, true)},${clampRatingScore(-1, 5, false)},${clampRatingScore(Number.NaN, 5, false)}`;
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: bg }}>
      <Text>Rating fixtures</Text>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 330, gap: 10 }}>
          <ToneRating
            testID="rate-keys"
            allowHalf
            clearable
            defaultValue={2}
            showValue
            labels={LABELS}
            onChange={(v) => log(`keys:${v}`)}
          />
          <ToneRating
            testID="rate-basic"
            value={score()}
            showValue
            labels={LABELS}
            onChange={(v) => {
              score.set(v);
              log(`basic:${v}`);
            }}
          />
          <Text testID="rate-basic-out">{`Score ${score()}`}</Text>
          <ToneRating
            testID="rate-clearable"
            clearable
            defaultValue={2}
            showValue
            onChange={(v) => log(`clear:${v}`)}
          />
          <ToneRating
            testID="rate-zh"
            locale="zh"
            showValue
            defaultValue={2}
            labels={ZH_LABELS}
          />
          <ToneRating
            testID="rate-zh-readonly"
            locale="zh"
            readOnly
            allowHalf
            value={4.5}
            showValue
          />
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <ToneButton testID="rate-scheme" label="Toggle scheme" variant="ghost" size="sm" onPress={scheme} />
            <ToneButton testID="rate-set5" label="Set 5" variant="ghost" size="sm" onPress={() => score.set(5)} />
            <Text testID="rate-scheme-label">{colorScheme()}</Text>
          </View>
          <Text testID="rate-helpers" style={{ fontSize: 11, color: inkMuted }}>
            {helpers}
          </Text>
        </View>
        <View style={{ width: 330, gap: 10 }}>
          <ToneRating
            testID="rate-half"
            allowHalf
            showValue
            labels={LABELS}
            defaultValue={1.5}
            onChange={(v) => log(`half:${v}`)}
          />
          <ToneRating
            testID="rate-readonly"
            readOnly
            allowHalf
            value={3.5}
            showValue
            labels={LABELS}
          />
          <ToneRating
            testID="rate-disabled"
            disabled
            defaultValue={2}
            showValue
            onChange={(v) => log(`disabled:${v}`)}
          />
          <ToneRating
            testID="rate-error"
            error="Pick a rating"
            defaultValue={0}
            showValue
            labels={LABELS}
          />
          <ToneRating testID="rate-error-bool" error defaultValue={1} />
          <ToneRating
            testID="rate-max3"
            max={3}
            defaultValue={1}
            labels={["Bad", "Ok", "Good"]}
          />
          <ToneRating
            testID="rate-aria"
            aria-label="Service quality"
            defaultValue={4}
            showValue
            labels={LABELS}
          />
          <ToneRating testID="rate-max10" max={10} defaultValue={7} showValue />
        </View>
        <View style={{ width: 330, gap: 10 }}>
          <ToneRating
            testID="rate-circle"
            shape="circle"
            tone="accent"
            defaultValue={4}
            showValue
            labels={LABELS}
          />
          <ToneRating
            testID="rate-warning"
            tone="warning"
            defaultValue={3}
            showValue
          />
          <ToneRating
            testID="rate-sm"
            size="sm"
            defaultValue={3}
          />
          <ToneRating
            testID="rate-md"
            size="md"
            defaultValue={3}
          />
          <ToneRating
            testID="rate-lg"
            size="lg"
            defaultValue={3}
          />
          <Text testID="rate-log" style={{ fontSize: 11, color: inkMuted }}>
            {events().join(" | ")}
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><RatingFixture /></Window>);
