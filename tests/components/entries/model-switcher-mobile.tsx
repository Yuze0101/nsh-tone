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
  { value: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", provider: "Anthropic", contextWindow: "200K" },
  { value: "gpt-5-6", label: "GPT-5.6", provider: "OpenAI", contextWindow: "128K" },
  { value: "gemini-3-pro", label: "Gemini 3 Pro", group: "Google", contextWindow: "1M" },
];

function MobileModelSwitcherFixture() {
  const model = signal("claude-sonnet-5-6");
  const params = signal<ToneModelParams>({ temperature: 0.7, reasoning: false });
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneModelSwitcher
        testID="ms-mobile"
        locale="en"
        models={MODELS}
        value={model()}
        onValueChange={model.set}
        params={params()}
        onParamsChange={params.set}
        mobileSheet
      />
      <Text testID="ms-mobile-log" style={{ fontSize: 12, color: muted() }}>
        {`mobile ${model()} · temp ${params().temperature ?? 0.7} · reasoning ${String(Boolean(params().reasoning))}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MobileModelSwitcherFixture />
  </Window>
));
