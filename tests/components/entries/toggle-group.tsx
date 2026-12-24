import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToggleGroup } from "nsh-tone";

function ToggleGroupFixture() {
  const align = signal("center");
  const alignEvents = signal("");
  const col = signal("bold");
  const colEvents = signal("");
  const fmtEvents = signal("");
  const ctl = signal("day");
  const ctlEvents = signal("");
  const holdEvents = signal("");
  const ownEvents = signal("");
  const log = (sig: ReturnType<typeof signal<string>>, entry: string) =>
    sig.set(sig() ? `${sig()}|${entry}` : entry);
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>ToggleGroup fixtures</Text>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggleGroup
          testID="tg-align"
          accessibilityLabel="Text alignment"
          defaultValue="center"
          items={[
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right" },
            { value: "justify", label: "Justify", disabled: true },
          ]}
          onChange={({ value }) => {
            align.set(value as string);
            log(alignEvents, String(value));
          }}
          onValueChange={(value) => log(alignEvents, `v:${String(value)}`)}
        />
        <ToneToggleGroup
          testID="tg-col"
          accessibilityLabel="Emphasis"
          collapsible
          defaultValue="bold"
          variant="outline"
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
          ]}
          onChange={({ value }) => {
            col.set(value as string);
            log(colEvents, String(value) === "" ? "clear" : String(value));
          }}
        />
        <ToneToggleGroup
          testID="tg-fmt"
          accessibilityLabel="Formatting"
          type="multiple"
          defaultValue={["bold"]}
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
          ]}
          onChange={({ value }) => fmtEvents.set(JSON.stringify(value))}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggleGroup
          testID="tg-ctl"
          accessibilityLabel="Range"
          value={ctl()}
          items={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
          onChange={({ value }) => {
            ctl.set(value as string);
            log(ctlEvents, String(value));
          }}
        />
        <ToneToggleGroup
          testID="tg-hold"
          value="one"
          items={[
            { value: "one", label: "One" },
            { value: "two", label: "Two" },
          ]}
          onChange={({ value }) => log(holdEvents, String(value))}
        />
        <ToneToggleGroup
          testID="tg-disabled"
          accessibilityLabel="Disabled group"
          disabled
          defaultValue="a"
          items={[
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" },
          ]}
          onChange={({ value }) => log(ownEvents, String(value))}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggleGroup
          testID="tg-sm"
          size="sm"
          defaultValue="a"
          items={[
            { value: "a", label: "Small A", icon: "bell" },
            { value: "b", label: "Small B", icon: "check" },
          ]}
        />
        <ToneToggleGroup
          testID="tg-lg"
          size="lg"
          defaultValue="a"
          items={[
            { value: "a", label: "Large A", icon: "bell" },
            { value: "b", label: "Large B", icon: "check" },
          ]}
        />
        <ToneToggleGroup
          testID="tg-icons"
          accessibilityLabel="Actions"
          variant="outline"
          items={[
            { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmark" },
            { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
            { value: "heart", icon: "heart", accessibilityLabel: "Favorite", disabled: true },
          ]}
        />
        <ToneToggleGroup
          testID="tg-vertical"
          accessibilityLabel="Stack"
          orientation="vertical"
          defaultValue="middle"
          items={[
            { value: "top", label: "Top" },
            { value: "middle", label: "Middle" },
            { value: "bottom", label: "Bottom" },
          ]}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text testID="align-value">{align()}</Text>
        <Text testID="align-events">{alignEvents()}</Text>
        <Text testID="col-value">{col()}</Text>
        <Text testID="col-events">{colEvents()}</Text>
        <Text testID="fmt-events">{fmtEvents()}</Text>
        <Text testID="ctl-events">{ctlEvents()}</Text>
        <Text testID="hold-events">{holdEvents()}</Text>
        <Text testID="own-events">{ownEvents()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToggleGroupFixture /></Window>);
