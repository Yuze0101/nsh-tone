import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneCard, toneFontFamily } from "nsh-tone";

function CardShot() {
  const presses = signal(0);
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCard</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI card · raised / outline / subtle / ghost · header · footer · pressable
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 340 }}>
          <ToneCard
            padding={14}
            title="Design tokens"
            description="362 classified tokens"
            icon="layers"
            actions={<ToneBadge tone="success" label="Live" />}
            footer={
              <>
                <ToneBadge tone="neutral" variant="outline" label="v1.3" />
                <ToneButton size="sm" variant="secondary" label="Open 打开" />
              </>
            }
          >
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>4 canvases × 6 accents × light/dark.</Text>
          </ToneCard>
        </View>
        <View style={{ width: 340 }}>
          <ToneCard padding={14} variant="outline" title="Outline card" description="Hairline, no shadow">
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>Calm paper with a single 1px edge.</Text>
          </ToneCard>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 340 }}>
          <ToneCard padding={14} variant="subtle" title="Subtle card" description="Recessed paper">
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>tone-bg-subtle, hairline, no shadow.</Text>
          </ToneCard>
        </View>
        <View style={{ width: 340 }}>
          <ToneCard
            padding={14}
            variant="ghost"
            title="Pressable card"
            description="Whole card is a button"
            onPress={() => presses.update((n) => n + 1)}
          >
            <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Pressed ${presses()}×`}</Text>
          </ToneCard>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CardShot /></Window>);
