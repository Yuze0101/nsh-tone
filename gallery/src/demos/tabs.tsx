import { signal, Text, View, token } from "nsh";
import { ToneTabs, type ToneTabItem } from "nsh-tone";

/**
 * Gallery demo for `tabs` (ToneTabs): a controlled segmented tab list with
 * icons, an active panel and a status line; `variant="underline"` switches
 * to the hairline + ink-bar look.
 */
export function TabsDemo(props: { initialValue?: string; variant?: "segmented" | "underline" } = {}) {
  const value = signal(props.initialValue ?? "overview");
  const items = (): ToneTabItem[] => [
    {
      id: "overview",
      label: "Overview 概览",
      icon: "layers",
      content: (
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
          Overview · 68% imported this cycle.
        </Text>
      ),
    },
    {
      id: "tokens",
      label: "Tokens",
      content: (
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
          Tokens · 362 classified tokens in the theme.
        </Text>
      ),
    },
    {
      id: "audit",
      label: "Audit",
      content: (
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
          Audit · WCAG/APCA 52/52 passed.
        </Text>
      ),
    },
  ];
  return (
    <View style={{ gap: 8 }}>
      <ToneTabs
        testID="demo-tabs"
        variant={props.variant ?? "segmented"}
        accessibilityLabel="Sections"
        value={value()}
        items={items()}
        onValueChange={(v) => value.set(v)}
      />
      <Text testID="demo-tabs-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Active: ${value()}`}
      </Text>
    </View>
  );
}
