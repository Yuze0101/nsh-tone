import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneMeter, popoverDescriptionStyle, popoverLook, popoverTitleStyle, toneFontFamily } from "nsh-tone";

/**
 * Gallery demo for `meter` (ToneMeter): a quota card with usage meters,
 * preset occupancy buttons, a segmented completion meter with thresholds and
 * a legend, reporting usage and completion in the status line.
 */
export function MeterDemo(props: { initialUsage?: number; initialCompletion?: number } = {}) {
  const usage = signal(props.initialUsage ?? 68);
  const completion = signal(props.initialCompletion ?? 72);
  const presets = [34, 72, 92] as const;
  const presetLabel = (value: number) => (value === 34 ? "Healthy 34%" : value === 72 ? "Elevated 72%" : "Critical 92%");
  const monoStyle = () => ({
    fontSize: 12,
    color: String(token("tone-ink-muted")),
    fontFamily: toneFontFamily("system", "mono"),
  });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Meter 用量仪表条</Text>
          <Text
            testID="demo-meter-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {`usage ${usage()}% · completion ${completion()}%`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Scalar gauges with semantic usage/completion thresholds, discrete segments, precision ticks and a labelled legend.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: 600, color: String(token("tone-ink")) }}>Node Resource Quota · 节点配额</Text>
          <Text testID="demo-meter-quota" style={monoStyle()}>{`${usage()} / 100 GB`}</Text>
        </View>
        <ToneMeter
          testID="demo-meter-usage"
          value={usage()}
          max={100}
          tone="usage"
          label="Persistent volume · 持久化卷"
          showValue
        />
        <ToneMeter
          testID="demo-meter-cache"
          value={42}
          max={100}
          tone="usage"
          size="sm"
          label="Build cache · 构建缓存"
          showValue
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {presets.map((value) => (
            <ToneButton
              testID={`demo-meter-preset-${value}`}
              size="xs"
              variant={usage() === value ? "secondary" : "ghost"}
              selected={usage() === value}
              label={presetLabel(value)}
              onPress={() => usage.set(value)}
            />
          ))}
        </View>
        <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
        <ToneMeter
          testID="demo-meter-completion"
          value={completion()}
          max={100}
          tone="completion"
          segments={5}
          label="Rollout completion · 发布完成度"
          thresholds={[
            { value: 40, tone: "warning", label: "40% warn" },
            { value: 75, tone: "success", label: "75% healthy" },
          ]}
        />
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-meter-advance"
            size="xs"
            variant="secondary"
            label="Advance +15%"
            onPress={() => completion.set(Math.min(100, completion() + 15))}
          />
        </View>
      </View>
    </View>
  );
}
