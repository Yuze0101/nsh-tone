import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneModelSwitcher,
  toneFontFamily,
  type ToneModelOption,
} from "nsh-tone";

const MODELS: ReadonlyArray<ToneModelOption> = [
  {
    value: "claude-opus-5-6",
    label: "Claude Opus 5.6",
    provider: "Anthropic",
    description: "Deep reasoning and long-form writing",
    contextWindow: "200K",
    badge: "New",
  },
  { value: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", provider: "Anthropic", description: "Balanced speed and quality", contextWindow: "200K" },
  { value: "claude-haiku-5-5", label: "Claude Haiku 5.5", provider: "Anthropic", description: "Fast everyday tasks", contextWindow: "100K" },
  { value: "gpt-5-6", label: "GPT-5.6", provider: "OpenAI", description: "General purpose flagship", contextWindow: "128K" },
  { value: "gpt-5-mini", label: "GPT-5 mini", provider: "OpenAI", description: "Low-latency small model", contextWindow: "64K", disabled: true },
  { value: "gemini-3-pro", label: "Gemini 3 Pro", group: "Google", description: "Multimodal reasoning", contextWindow: "1M" },
  { value: "llama-4-405", label: "Llama 4 405B", group: "Open source", description: "Self-hosted friendly", contextWindow: "256K" },
];

const RAIL: ReadonlyArray<ToneModelOption> = [
  { value: "fast", label: "Fast mode" },
  { value: "balanced", label: "Balanced" },
];

function ModelSwitcherShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneModelSwitcher
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI model selector · grouped listbox · search · parameter tuning · disabled · zh
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 20 }}>
        <View style={{ width: 288 }}>
          <ToneModelSwitcher
            testID="shot-ms-open"
            locale="en"
            defaultOpen
            models={MODELS}
            value="claude-opus-5-6"
            onValueChange={() => {}}
            params={{ temperature: 0.7, reasoning: true }}
            onParamsChange={() => {}}
          />
        </View>
        <View style={{ width: 300, gap: 12 }}>
          <ToneModelSwitcher
            testID="shot-ms-closed"
            locale="en"
            models={MODELS}
            value="claude-sonnet-5-6"
            onValueChange={() => {}}
          />
          <ToneModelSwitcher
            testID="shot-ms-small"
            locale="en"
            size="sm"
            models={RAIL}
            value="fast"
            onValueChange={() => {}}
          />
          <ToneModelSwitcher
            testID="shot-ms-disabled"
            locale="en"
            models={RAIL}
            value="fast"
            disabled
            onValueChange={() => {}}
          />
          <ToneModelSwitcher
            testID="shot-ms-zh"
            locale="zh-CN"
            models={RAIL}
            value="balanced"
            placeholder="选择模型"
            onValueChange={() => {}}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ModelSwitcherShot />
  </Window>
));
