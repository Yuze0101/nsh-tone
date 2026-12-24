import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCopyButton, toneFontFamily } from "nsh-tone";

function CopyButtonShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCopyButton</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI copy button · ToneButton + Clipboard · idle / copied / icon-only · variants × sizes
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <ToneCopyButton testID="shot-copy" text="https://tone.example/docs" duration={10000} />
        <ToneCopyButton text="npm install nsh-tone" label="Copy command" copiedLabel="Command copied" variant="ghost" size="sm" />
        <ToneCopyButton text="token-123" label={null} size="icon" accessibilityLabel="Copy token" />
        <ToneCopyButton text="invite" label="Copy link" icon="link-2" variant="primary" copiedLabel="Link copied" />
        <ToneCopyButton text="locked" label="Copy disabled" disabled />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <ToneCopyButton text="code" label="Copy code" size="xs" />
        <ToneCopyButton text="code" label="Copy code" size="sm" />
        <ToneCopyButton text="code" label="Copy code" size="md" />
        <ToneCopyButton text="code" label="Copy code" size="lg" />
        <ToneCopyButton text="retry" label="Retry copy" variant="destructive" icon="refresh-cw" />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CopyButtonShot /></Window>);
