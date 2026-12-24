import { signal, Text, View, token } from "nsh";
import { ToneAccordion, type ToneAccordionItem } from "nsh-tone";

/**
 * Gallery demo for `accordion` (ToneAccordion): a controlled single-open
 * stack with a disabled section. `multiple` opens the second stack for
 * several sections at once.
 */
export function AccordionDemo(props: { initialValue?: string[]; multiple?: boolean } = {}) {
  const value = signal<string[]>(props.initialValue ?? ["tokens"]);
  const items = (): ToneAccordionItem[] => [
    {
      id: "tokens",
      title: "Design tokens · 设计令牌",
      content: (
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>4 canvases × 6 accents × light/dark, WCAG/APCA 52/52 passed.</Text>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>362 Tone tokens classified in theme/schema → package theme.</Text>
        </View>
      ),
    },
    {
      id: "motion",
      title: "Motion physics · 动效物理",
      content: (
        <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>
          4 springs: snappy 520/38/0.9 · tactile 500/30/0.8 · fluid 420/34/0.85 · gentle 320/34/1.0.
        </Text>
      ),
    },
    {
      id: "off",
      title: "Disabled section",
      disabled: true,
      content: <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>hidden</Text>,
    },
  ];
  return (
    <ToneAccordion
      testID="demo-accordion"
      items={items()}
      value={value()}
      multiple={props.multiple}
      onValueChange={(v) => value.set(v)}
    />
  );
}
