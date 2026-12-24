import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

function FloatingBarFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const basicOpen = signal(true);
  const basicCount = signal(3);
  const basicLog = signal("none");
  const closedOpen = signal(false);
  const closedLog = signal("none");
  const reactOpen = signal(true);
  const reactCount = signal(9);
  const reactLog = signal("none");
  const escOff = signal(true);
  const escOn = signal(true);
  const escLog = signal("none");
  const muted = () => String(token("tone-ink-muted"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Floating bar fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      {/* Inline selection bar: controlled open/count, clear, two actions. */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="fb-basic-add" size="sm" variant="secondary" label="Add" onPress={() => basicCount.update((n) => n + 1)} />
        <ToneButton testID="fb-basic-toggle" size="sm" variant="secondary" label={basicOpen() ? "Hide" : "Show"} onPress={() => basicOpen.set(!basicOpen())} />
      </View>
      <ToneFloatingBar
        testID="fb-basic"
        open={basicOpen()}
        count={basicCount()}
        label="selected"
        onClear={() => {
          basicLog.set(`clear ${basicCount()}`);
          basicCount.set(0);
          basicOpen.set(false);
        }}
      >
        <ToneButton testID="fb-basic-archive" size="xs" variant="secondary" label="Archive" onPress={() => basicLog.set(`archive ${basicCount()}`)} />
        <ToneButton testID="fb-basic-tag" size="xs" variant="ghost" label="Tag" onPress={() => basicLog.set(`tag ${basicCount()}`)} />
      </ToneFloatingBar>
      <Text testID="fb-basic-log" style={{ fontSize: 12, color: muted() }}>{`basic ${basicLog()}`}</Text>

      {/* Initially closed; toggled to enter and exit. */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton testID="fb-closed-toggle" size="sm" variant="secondary" label="Toggle closed" onPress={() => closedOpen.set(!closedOpen())} />
        <ToneFloatingBar
          testID="fb-closed"
          open={closedOpen()}
          count={2}
          label="items"
          onClear={() => {
            closedLog.set("clear");
            closedOpen.set(false);
          }}
        >
          <ToneButton testID="fb-closed-done" size="xs" variant="secondary" label="Done" onPress={() => closedLog.set("done")} />
        </ToneFloatingBar>
      </View>
      <Text testID="fb-closed-log" style={{ fontSize: 12, color: muted() }}>{`closed ${closedLog()}`}</Text>

      <ToneFloatingBar testID="fb-style" open count={1} label="styled" style={{ marginLeft: 40 }} />

      {/* No count, no clear, custom aria label. */}
      <ToneFloatingBar testID="fb-nocount" open label="sync" ariaLabel="Sync actions">
        <ToneButton testID="fb-nocount-retry" size="xs" variant="secondary" label="Retry" />
      </ToneFloatingBar>

      {/* Chinese copy via locale. */}
      <ToneFloatingBar
        testID="fb-zh"
        open
        count={2}
        label="项已选"
        locale="zh"
        onClear={() => basicLog.set("zh clear")}
      >
        <ToneButton testID="fb-zh-archive" size="xs" variant="secondary" label="归档" />
      </ToneFloatingBar>

      {/* Escape opt-in: off bar ignores Escape, on bar clears. */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneFloatingBar
          testID="fb-esc-off"
          open={escOff()}
          count={1}
          label="off"
          dismissOnEscape={false}
          onClear={() => {
            escLog.set("off clear");
            escOff.set(false);
          }}
        />
        <ToneFloatingBar
          testID="fb-esc-on"
          open={escOn()}
          count={4}
          label="on"
          dismissOnEscape
          onClear={() => {
            escLog.set("on clear");
            escOn.set(false);
          }}
        />
      </View>
      <Text testID="fb-esc-log" style={{ fontSize: 12, color: muted() }}>{`esc ${escLog()}`}</Text>

      {/* Controlled reactive bar used for motion and count-resize checks. */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton
          testID="fb-react-add"
          size="sm"
          variant="secondary"
          label="React add"
          onPress={() => {
            reactOpen.set(true);
            reactCount.update((n) => n + 1);
          }}
        />
        <ToneButton testID="fb-react-close" size="sm" variant="secondary" label="React close" onPress={() => reactOpen.set(false)} />
      </View>
      <ToneFloatingBar
        testID="fb-react"
        open={reactOpen()}
        count={reactCount()}
        label="chosen"
        onClear={() => {
          reactLog.set("clear");
          reactCount.set(0);
          reactOpen.set(false);
        }}
      >
        <ToneButton testID="fb-react-go" size="xs" variant="secondary" label="Export" onPress={() => reactLog.set(`export ${reactCount()}`)} />
      </ToneFloatingBar>
      <Text testID="fb-react-status" style={{ fontSize: 12, color: muted() }}>{`react ${reactOpen() ? "open" : "closed"} ${reactCount()} · ${reactLog()}`}</Text>

      {/* Fixed bottom dock: default offset and custom offset. */}
      <ToneFloatingBar
        testID="fb-fixed"
        position="fixed"
        open
        count={5}
        label="fixed"
        onClear={() => basicLog.set("fixed clear")}
      >
        <ToneButton testID="fb-fixed-share" size="xs" variant="secondary" label="Share" />
      </ToneFloatingBar>
      <ToneFloatingBar testID="fb-fixed-offset" position="fixed" bottomOffset={44} open count={1} label="offset" />
      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>floating bar fixture ready</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FloatingBarFixture />
  </Window>
));
