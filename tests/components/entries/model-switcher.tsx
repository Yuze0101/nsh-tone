import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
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
  {
    value: "claude-sonnet-5-6",
    label: "Claude Sonnet 5.6",
    provider: "Anthropic",
    description: "Balanced speed and quality",
    contextWindow: "200K",
  },
  {
    value: "claude-haiku-5-5",
    label: "Claude Haiku 5.5",
    provider: "Anthropic",
    description: "Fast everyday tasks",
    contextWindow: "100K",
  },
  {
    value: "gpt-5-6",
    label: "GPT-5.6",
    provider: "OpenAI",
    description: "General purpose flagship",
    contextWindow: "128K",
  },
  {
    value: "gpt-5-mini",
    label: "GPT-5 mini",
    provider: "OpenAI",
    description: "Low-latency small model",
    contextWindow: "64K",
    disabled: true,
  },
  {
    value: "gemini-3-pro",
    label: "Gemini 3 Pro",
    group: "Google",
    description: "Multimodal reasoning",
    contextWindow: "1M",
  },
  {
    value: "llama-4-405",
    label: "Llama 4 405B",
    group: "Open source",
    description: "Self-hosted friendly",
    contextWindow: "256K",
  },
];

const SMALL: ReadonlyArray<ToneModelOption> = [
  { value: "fast", label: "Fast mode", description: "Quick replies" },
  { value: "balanced", label: "Balanced", description: "Default model" },
];

function ModelSwitcherFixture() {
  const main = signal("claude-opus-5-6");
  const mainParams = signal<ToneModelParams>({ temperature: 0.7, reasoning: true });
  const mainChanges = signal(0);
  const mainParamLog = signal("0.7/true");
  const small = signal("fast");
  const smallChanges = signal(0);
  const zh = signal("claude-sonnet-5-6");
  return (
    <View style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View testID="ms-column" style={{ width: 420, gap: 16 }}>
        <ToneModelSwitcher
          testID="ms-main"
          locale="en"
          models={MODELS}
          value={main()}
          onValueChange={(next) => {
            main.set(next);
            mainChanges.set(mainChanges() + 1);
          }}
          params={mainParams()}
          onParamsChange={(next) => {
            mainParams.set(next);
            mainParamLog.set(`${next.temperature ?? 0.7}/${String(Boolean(next.reasoning))}`);
          }}
        />
        <ToneModelSwitcher
          testID="ms-small"
          locale="en"
          size="sm"
          models={SMALL}
          value={small()}
          placeholder="Choose a model"
          onValueChange={(next) => {
            small.set(next);
            smallChanges.set(smallChanges() + 1);
          }}
        />
        <ToneModelSwitcher
          testID="ms-disabled"
          locale="en"
          models={SMALL}
          value="fast"
          disabled
          onValueChange={() => {}}
        />
        <ToneModelSwitcher
          testID="ms-no-params"
          locale="en"
          models={MODELS}
          value="gpt-5-6"
          showParams={false}
          onParamsChange={() => {}}
          onValueChange={() => {}}
        />
        <ToneModelSwitcher
          testID="ms-zh"
          locale="zh-CN"
          models={MODELS}
          value={zh()}
          onValueChange={zh.set}
          params={{ reasoning: false }}
          onParamsChange={() => {}}
        />
        <ToneModelSwitcher
          testID="ms-empty"
          locale="en"
          models={[]}
          value=""
          onValueChange={() => {}}
        />
      </View>
      <Text testID="ms-log" style={{ fontSize: 12, color: muted() }}>
        {`model ${main()} · changes ${mainChanges()} · params ${mainParamLog()} · small ${small()} · smallChanges ${smallChanges()} · zh ${zh()}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ModelSwitcherFixture />
  </Window>
));
