import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily, ToneBadge, type ToneBadgeTone } from "nsh-tone";
import { BadgeDemo } from "../demos/badge";

const TONES: Array<[ToneBadgeTone, string]> = [
  ["neutral", "Neutral"],
  ["accent", "Accent"],
  ["success", "Success"],
  ["warning", "Warning"],
  ["danger", "Danger"],
  ["info", "Info"],
  ["ai", "AI"],
];

function Row(props: { title: string; children: any }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>{props.title}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>{props.children}</View>
    </View>
  );
}

function BadgeShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneBadge</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI badge · soft / solid / outline · tones · sizes · dot · icon · count
        </Text>
      </View>
      <Row title="Soft · 柔和">
        {TONES.map(([tone, label]) => (
          <ToneBadge tone={tone} label={label} />
        ))}
      </Row>
      <Row title="Solid · 实心">
        {TONES.map(([tone, label]) => (
          <ToneBadge tone={tone} variant="solid" label={label} />
        ))}
      </Row>
      <Row title="Outline · 描边">
        {TONES.map(([tone, label]) => (
          <ToneBadge tone={tone} variant="outline" label={label} />
        ))}
      </Row>
      <Row title="Sizes · shapes · indicators">
        <ToneBadge size="sm" label="Small" />
        <ToneBadge size="md" label="Medium" />
        <ToneBadge size="lg" label="Large" />
        <ToneBadge shape="rounded" label="Rounded" />
        <ToneBadge tone="success" dot label="Online" />
        <ToneBadge tone="ai" icon="cpu" label="Model" />
        <ToneBadge tone="danger" variant="solid" count={7} />
        <ToneBadge tone="neutral" variant="outline" count={120} />
      </Row>
      <BadgeDemo />
    </View>
  );
}

mount(() => <Window id="main"><BadgeShot /></Window>);
