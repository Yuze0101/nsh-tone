import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneRollingNumber,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type RollingNumberTrend,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));

/**
 * Gallery demo for `rolling-number` (ToneRollingNumber): a distance readout
 * with currency, percent and compact companions, plus value and trend
 * buttons reporting the current value and trend direction.
 */
export function RollingNumberDemo() {
  const value = signal(1842.5);
  const trend = signal<RollingNumberTrend>("auto");
  const trendLabel = () => (trend() === "auto" ? "Auto" : trend() === 1 ? "Up" : trend() === -1 ? "Down" : "Neutral");
  const cycleTrend = () => {
    const cur = trend();
    trend.set(cur === "auto" ? 1 : cur === 1 ? -1 : cur === -1 ? 0 : "auto");
  };

  return (
    <View testID="demo-rn-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Rolling Number 滚动数字</Text>
          <Text
            testID="demo-rn-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`value ${value()} · trend ${trend()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Tabular numbers with rolling digits, Intl currency/percent/compact formatting and localized minus.
        </Text>
        <View style={{ alignItems: "center", gap: 4, paddingVertical: 6 }}>
          <ToneRollingNumber
            testID="demo-rn-value"
            value={value()}
            decimals={1}
            suffix=" km"
            suffixClassName="text-sm font-medium"
            trend={trend()}
            locale="en"
            style={{ fontSize: 36, fontWeight: 600, lineHeight: 44, color: ink() }}
          />
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 18 }}>
            <ToneRollingNumber
              testID="demo-rn-currency"
              value={value()}
              currency="USD"
              decimals={2}
              locale="en"
              style={{ fontSize: 16, fontWeight: 500, lineHeight: 22, color: secondary() }}
            />
            <ToneRollingNumber
              testID="demo-rn-percent"
              value={value() / 2000}
              percent
              decimals={1}
              locale="en"
              style={{ fontSize: 16, fontWeight: 500, lineHeight: 22, color: secondary() }}
            />
            <ToneRollingNumber
              testID="demo-rn-compact"
              value={Math.round(value() * 1000)}
              compact
              locale="zh"
              style={{ fontSize: 16, fontWeight: 500, lineHeight: 22, color: secondary() }}
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <ToneButton
            testID="demo-rn-minus"
            size="xs"
            variant="secondary"
            label="-100"
            onPress={() => value.set(value() - 100)}
          />
          <ToneButton
            testID="demo-rn-plus"
            size="xs"
            variant="secondary"
            label="+100"
            onPress={() => value.set(value() + 100)}
          />
          <ToneButton
            testID="demo-rn-trend"
            size="xs"
            variant="ghost"
            label={`Trend: ${trendLabel()}`}
            onPress={cycleTrend}
          />
          <ToneButton
            testID="demo-rn-reset"
            size="xs"
            variant="ghost"
            label="Reset"
            onPress={() => {
              value.set(1842.5);
              trend.set("auto");
            }}
          />
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        440ms digit roll · 220ms neutral crossfade · currency / percent / compact · trend auto / up / down / neutral
      </Text>
    </View>
  );
}
