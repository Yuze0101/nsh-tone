import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneProgressRing, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

function Caption(props: { children: string; width?: number }) {
  return (
    <Text style={{ fontSize: 12, color: muted(), textAlign: "center", width: props.width ?? 86 }}>
      {props.children}
    </Text>
  );
}

function ProgressRingShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneProgressRing
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI circular progress · Canvas arcs · completion & usage thresholds · centered and inline readouts
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-xs" size="xs" value={40} showValue label="Extra small" />
            <Caption>xs · 16pt</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-sm" size="sm" value={100} showValue label="Small" />
            <Caption>sm · 24pt</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-md" size="md" value={65} showValue label="Medium" />
            <Caption>md · 42pt</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-lg" size="lg" value={65} showValue label="Large" />
            <Caption>lg · 64pt</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-orbit" size="md" indeterminate label="Syncing" />
            <Caption>indeterminate</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing
              testID="shot-pr-format"
              size="md"
              value={62}
              showValue
              label="Formatted"
              formatValue={(pct) => `${Math.round(pct)}`}
            />
            <Caption>formatValue</Caption>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: String(token("tone-border-subtle")) }} />
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing
              testID="shot-pr-completion-hi"
              size="sm"
              value={80}
              tone="completion"
              showValue
              label="Completion high"
            />
            <Caption width={102}>completion ≥75</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing
              testID="shot-pr-completion-mid"
              size="sm"
              value={50}
              tone="completion"
              showValue
              label="Completion mid"
            />
            <Caption width={102}>completion 40–74</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing
              testID="shot-pr-completion-low"
              size="sm"
              value={20}
              tone="completion"
              showValue
              label="Completion low"
            />
            <Caption width={102}>{"completion <40"}</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-usage-hi" size="sm" value={95} tone="usage" showValue label="Usage high" />
            <Caption width={102}>usage ≥90</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-usage-mid" size="sm" value={75} tone="usage" showValue label="Usage mid" />
            <Caption width={102}>usage 70–89</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-usage-low" size="sm" value={65} tone="usage" showValue label="Usage low" />
            <Caption width={102}>{"usage <70"}</Caption>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-neutral" size="sm" value={40} showValue label="Neutral" />
            <Caption>neutral</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-accent" size="sm" value={40} tone="accent" showValue label="Accent" />
            <Caption>accent</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-info" size="sm" value={40} tone="info" showValue label="Info" />
            <Caption>info</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-success" size="sm" value={40} tone="success" showValue label="Success" />
            <Caption>success</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-warning" size="sm" value={40} tone="warning" showValue label="Warning" />
            <Caption>warning</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-destructive" size="sm" value={40} tone="destructive" showValue label="Destructive" />
            <Caption>destructive</Caption>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ToneProgressRing testID="shot-pr-ai" size="sm" value={40} tone="ai" showValue label="AI" />
            <Caption>ai</Caption>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Determinate sweep</Text>
          <Text style={{ fontSize: 12, color: muted() }}>440ms roll · drawer curve · round cap from 12 o'clock</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Indeterminate orbit</Text>
          <Text style={{ fontSize: 12, color: muted() }}>20% tone track · 25% quarter arc · 0.65s linear spin</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Readout</Text>
          <Text style={{ fontSize: 12, color: muted() }}>xs/sm inline 6pt gap · md/lg centered overlay</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ProgressRingShot />
  </Window>
));
