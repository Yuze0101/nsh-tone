import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCopyButton } from "nsh-tone";

function CopyButtonFixture() {
  const events = signal("");
  const dynamic = signal("first-value");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const log = (entry: string) => events.set(events() ? `${events()}|${entry}` : entry);
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>CopyButton fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneCopyButton
          testID="copy-default"
          text="https://tone.example/docs"
          duration={250}
          onCopy={(t) => log(`copied:${t}`)}
          onStatusChange={(s) => log(`status:${s}`)}
        />
        <ToneCopyButton
          testID="copy-custom"
          text="npm install nsh-tone"
          label="Copy command"
          copiedLabel="Command copied"
          variant="ghost"
          size="sm"
          duration={250}
        />
        <ToneCopyButton
          testID="copy-icon"
          text="token-123"
          label={null}
          size="icon"
          accessibilityLabel="Copy token"
          duration={250}
        />
        <ToneCopyButton testID="copy-disabled" text="should-not-copy" disabled />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneCopyButton
          testID="copy-fail"
          text="fail-text"
          errorLabel="Clipboard blocked"
          duration={250}
          writeText={async () => "failed" as const}
          onError={(e) => log(`error:${e instanceof Error ? e.message : String(e)}`)}
        />
        <ToneCopyButton
          testID="copy-reject"
          text="reject-text"
          duration={150}
          writeText={async () => {
            throw new Error("denied");
          }}
          onError={(e) => log(`reject:${e instanceof Error ? e.message : String(e)}`)}
        />
        <ToneCopyButton testID="copy-plain" text="plain-text" duration={150} />
        <ToneCopyButton
          testID="copy-live"
          text={() => dynamic()}
          duration={200}
          onCopy={(t) => log(`live:${t}`)}
        />
        <View testID="set-text" onPress={() => dynamic.set("second-value")}><Text>set text</Text></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneCopyButton testID="copy-scheme" text="scheme" variant="primary" />
        <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
        <Text testID="events">{events()}</Text>
        <Text testID="scheme">{colorScheme()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CopyButtonFixture /></Window>);
