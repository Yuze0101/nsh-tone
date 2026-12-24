import { signal, Text, View, token } from "nsh";
import { ToneCard } from "nsh-tone";

/**
 * Gallery demo for `card` (ToneCard): a raised card with icon, header,
 * body and footer beside a pressable outline card reporting presses.
 */
export function CardDemo() {
  const presses = signal(0);
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <ToneCard
            testID="demo-card-raised"
            padding={14}
            title="Design tokens"
            description="362 classified tokens"
            icon="layers"
            footer={<Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Updated today</Text>}
          >
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>4 canvases × 6 accents.</Text>
          </ToneCard>
        </View>
        <View style={{ flex: 1 }}>
          <ToneCard
            testID="demo-card-press"
            variant="outline"
            padding={14}
            title="Pressable card"
            description="Whole card is a button"
            onPress={() => presses.update((n) => n + 1)}
          >
            <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Pressed ${presses()}×`}</Text>
          </ToneCard>
        </View>
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Pressable card presses: ${presses()}`}</Text>
    </View>
  );
}
