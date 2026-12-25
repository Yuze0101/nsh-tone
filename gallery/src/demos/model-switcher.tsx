import { signal, Text, token, View } from "nsh";
import {
  ToneModelSwitcher,
  type ToneModelOption,
  type ToneModelParams,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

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

/**
 * Gallery demo for `model-switcher` (ToneModelSwitcher): a searchable grouped
 * model picker with temperature/reasoning tuning beside a compact no-search
 * switcher.
 */
export function ModelSwitcherDemo() {
  const model = signal("claude-opus-5-6");
  const params = signal<ToneModelParams>({ temperature: 0.7, reasoning: true });
  const rail = signal("fast");
  return (
    <View testID="demo-ms-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneModelSwitcher
          testID="demo-ms"
          locale="en"
          models={MODELS}
          value={model()}
          onValueChange={model.set}
          params={params()}
          onParamsChange={params.set}
        />
        <ToneModelSwitcher
          testID="demo-ms-rail"
          locale="en"
          size="sm"
          models={RAIL}
          value={rail()}
          onValueChange={rail.set}
        />
      </View>
      <Text testID="demo-ms-log" style={{ fontSize: 12, color: muted() }}>
        {`model ${model()} · temp ${params().temperature ?? 0.7} · reasoning ${String(Boolean(params().reasoning))} · rail ${rail()}`}
      </Text>
    </View>
  );
}
