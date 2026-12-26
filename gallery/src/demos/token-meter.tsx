import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneSegmentedControl,
  ToneTokenMeter,
  toneFontFamily,
  type ToneTokenBreakdown,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

type Preset = "normal" | "warn" | "danger";

const PRESETS: Record<
  Preset,
  { used: number; breakdown: ToneTokenBreakdown; cache: number; cost: number; speed: number }
> = {
  normal: {
    used: 48200,
    breakdown: { system: 4200, history: 18400, files: 21000, output: 4600 },
    cache: 0.78,
    cost: 0.14,
    speed: 92,
  },
  warn: {
    used: 90000,
    breakdown: { system: 8000, history: 30000, files: 38000, output: 14000 },
    cache: 0.62,
    cost: 0.34,
    speed: 74,
  },
  danger: {
    used: 120000,
    breakdown: { system: 12000, history: 40000, files: 50000, output: 18000 },
    cache: 0.41,
    cost: 0.52,
    speed: 48,
  },
};

export function TokenMeterDemo() {
  const locale = signal<"en" | "zh">("en");
  const preset = signal<Preset>("normal");
  const tray = signal(0);

  const zh = (): boolean => locale() === "zh";
  const config = () => PRESETS[preset()];
  const statusLine = (): string =>
    `${locale()} · preset:${preset()} · tray:${tray()}`;

  return (
    <View testID="demo-tm" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <ToneSegmentedControl
          testID="demo-tm-preset"
          size="sm"
          locale={locale()}
          accessibilityLabel={zh() ? "上下文用量预设" : "Context usage preset"}
          value={preset()}
          onChange={(value) => preset.set(value as Preset)}
          options={[
            { value: "normal", label: "38%" },
            { value: "warn", label: "70%" },
            { value: "danger", label: "94%" },
          ]}
        />
        <ToneButton
          testID="demo-tm-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <ToneTokenMeter
        testID="demo-tm-meter"
        usedTokens={config().used}
        maxTokens={128000}
        breakdown={config().breakdown}
        cacheHitRate={config().cache}
        estimatedCostUsd={config().cost}
        tokensPerSec={config().speed}
        model="claude-sonnet-4.5"
        align="center"
        locale={locale()}
        onOpenTray={() => tray.set(tray() + 1)}
      />
      <Text
        testID="demo-tm-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
