import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneScrollArea, toneFontFamily } from "nsh-tone";

const ROWS = [
  ["Ada", "Shipped the build"],
  ["Grace", "Review when you can"],
  ["Linus", "Tests are green"],
  ["Ken", "Moved the meeting"],
  ["Barbara", "Draft is ready"],
  ["Alan", "Overlay rail follows"],
];
const LOGS = ["$ nsh check", "✓ No type errors", "$ nsh test", "✓ 2 tests passed", "✓ light tokens", "✓ dark tokens", "$ tone.mjs audit", "0 MUST · 0 SHOULD"];
const CARDS = ["Design tokens", "Theme schema", "Gallery shell", "Scroll area", "Toolbar", "Toggle group"];

function ScrollAreaShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneScrollArea</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI scroll area · outline / subtle / raised · overlay rail + 6pt thumb · vertical & horizontal · native scrolling
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneScrollArea
          testID="shot-sc-inbox"
          accessibilityLabel="Inbox"
          variant="outline"
          mode="always"
          padding={8}
          style={{ width: 210, height: 170 }}
        >
          {ROWS.map(([from, text], i) => (
            <View style={{ gap: 1, paddingVertical: 5, borderBottomWidth: i < ROWS.length - 1 ? 1 : 0, borderBottomColor: String(token("tone-rail")) }}>
              <Text style={{ fontSize: 12, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>{from}</Text>
              <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>{text}</Text>
            </View>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="shot-sc-log"
          accessibilityLabel="Build log"
          variant="subtle"
          mode="always"
          padding={8}
          style={{ width: 214, height: 170 }}
        >
          {LOGS.map((line) => (
            <Text
              style={{
                fontSize: 12,
                lineHeight: 18,
                color: String(token(line.startsWith("✓") ? "tone-success-ink" : line.startsWith("$") ? "tone-ink" : "tone-ink-muted")),
                fontFamily: toneFontFamily("system", "mono"),
              }}
            >
              {line}
            </Text>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="shot-sc-cards"
          accessibilityLabel="Recent files"
          horizontal
          variant="raised"
          mode="always"
          padding={8}
          style={{ flex: 1, height: 170 }}
        >
          <View style={{ flexDirection: "row", gap: 8 }}>
            {CARDS.map((name, i) => (
              <View
                style={{
                  width: 104,
                  height: 62,
                  borderRadius: 8,
                  backgroundColor: String(token("tone-bg-muted")),
                  padding: 8,
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: 500, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>{name}</Text>
                <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>{`Edited ${i + 1}d ago`}</Text>
              </View>
            ))}
          </View>
        </ToneScrollArea>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ScrollAreaShot /></Window>);
