import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneScrollArea } from "nsh-tone";

const ROWS = Array.from({ length: 24 }, (_, i) => `Row ${String(i + 1).padStart(2, "0")}`);
const COLUMNS = Array.from({ length: 12 }, (_, i) => `Col ${i + 1}`);

function ScrollAreaFixture() {
  const offsetY = signal(0);
  const offsetX = signal(0);
  const events = signal("none");
  const log = (entry: string) => events.set(events() === "none" ? entry : `${events()}|${entry}`);
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Text>ScrollArea fixtures</Text>
        <ToneButton testID="sc-scheme" label="Toggle scheme" size="sm" variant="ghost" onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")} />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneScrollArea
          testID="sc-plain"
          accessibilityLabel="Rows"
          style={{ width: 220, height: 180 }}
          padding={8}
          mode="scrolling"
          motion={{ enter: 0, exit: 0, idle: 180 }}
          onScroll={(e) => {
            offsetY.set(Math.round(e.offset.y));
            log(`scroll:${Math.round(e.offset.y)}`);
          }}
          onScrollEnd={(e) => log(`end:${Math.round(e.offset.y)}`)}
        >
          {ROWS.map((label, i) => (
            <View testID={`row-${i}`} style={{ height: 28, justifyContent: "center" }}>
              <Text>{label}</Text>
            </View>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="sc-outline"
          accessibilityLabel="Outline list"
          variant="outline"
          style={{ width: 200, height: 160 }}
          padding={12}
          mode="always"
        >
          {ROWS.slice(0, 10).map((label, i) => (
            <View testID={`outline-row-${i}`} style={{ height: 26, justifyContent: "center" }}>
              <Text>{label}</Text>
            </View>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="sc-raised"
          accessibilityLabel="Raised list"
          variant="raised"
          style={{ width: 200, height: 160 }}
          padding={12}
          mode="always"
        >
          {ROWS.slice(0, 10).map((label) => (
            <View style={{ height: 26, justifyContent: "center" }}>
              <Text>{label}</Text>
            </View>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="sc-subtle"
          accessibilityLabel="Subtle log"
          variant="subtle"
          style={{ width: 200, height: 160 }}
          padding={8}
          scrollbar={false}
        >
          {ROWS.slice(0, 6).map((label) => (
            <View style={{ height: 26, justifyContent: "center" }}>
              <Text>{label}</Text>
            </View>
          ))}
        </ToneScrollArea>
      </View>
      <ToneScrollArea
        testID="sc-horiz"
        accessibilityLabel="Columns"
        horizontal
        variant="outline"
        style={{ width: 360, height: 110 }}
        padding={10}
        mode="always"
        onScroll={(e) => {
          offsetX.set(Math.round(e.offset.x));
          log(`x:${Math.round(e.offset.x)}`);
        }}
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          {COLUMNS.map((label) => (
            <View testID={`col-${label}`} style={{ width: 96, height: 60, borderRadius: 8, backgroundColor: String(token("tone-bg-muted")), justifyContent: "center", alignItems: "center" }}>
              <Text>{label}</Text>
            </View>
          ))}
        </View>
      </ToneScrollArea>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        <Text testID="sc-offset-y">{`y:${offsetY()}`}</Text>
        <Text testID="sc-offset-x">{`x:${offsetX()}`}</Text>
        <Text testID="sc-events">{events()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ScrollAreaFixture /></Window>);
