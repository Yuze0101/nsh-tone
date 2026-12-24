import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneButtonGroup } from "nsh-tone";

/**
 * Gallery demo for `button-group` (ToneButtonGroup): attached segmented
 * pickers, action pills across variants, size ladder, icons, vertical,
 * detached and disabled groups.
 */
export function ButtonGroupDemo() {
  const range = signal("day");
  const view = signal("list");
  const presses = signal(0);
  const choose = (sig: ReturnType<typeof signal<string>>, value: string) => sig.set(value);
  return (
    <View testID="demo-button-group" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <ToneButtonGroup testID="demo-bg-range" accessibilityLabel="View range">
          <ToneButton testID="demo-bg-range-day" label="Day" variant="ghost" selected={range() === "day"} onPress={() => choose(range, "day")} />
          <ToneButton testID="demo-bg-range-week" label="Week" variant="ghost" selected={range() === "week"} onPress={() => choose(range, "week")} />
          <ToneButton testID="demo-bg-range-month" label="Month" variant="ghost" selected={range() === "month"} onPress={() => choose(range, "month")} />
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-bg-view" accessibilityLabel="Document view">
          <ToneButton testID="demo-bg-view-list" label="List" variant="ghost" icon="menu" selected={view() === "list"} onPress={() => choose(view, "list")} />
          <ToneButton testID="demo-bg-view-board" label="Board" variant="ghost" icon="layers" selected={view() === "board"} onPress={() => choose(view, "board")} />
        </ToneButtonGroup>
      </View>

      <ToneButtonGroup testID="demo-bg-actions" accessibilityLabel="Document actions">
        <ToneButton testID="demo-bg-save" label="Save" variant="primary" onPress={() => presses.update((n) => n + 1)} />
        <ToneButton testID="demo-bg-publish" label="Publish" variant="accent" onPress={() => presses.update((n) => n + 1)} />
        <ToneButton testID="demo-bg-preview" label="Preview" variant="secondary" />
        <ToneButton testID="demo-bg-copy" label="Copy" variant="ghost" icon="copy" />
        <ToneButton testID="demo-bg-delete" label="Delete" variant="destructive" />
        <ToneButton testID="demo-bg-help" label="Help" variant="link" />
      </ToneButtonGroup>

      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
        <ToneButtonGroup testID="demo-bg-sm" size="sm" accessibilityLabel="Small group">
          <ToneButton testID="demo-bg-sm-a" label="Small A" variant="secondary" />
          <ToneButton testID="demo-bg-sm-b" label="Small B" variant="ghost" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-bg-lg" size="lg" accessibilityLabel="Large group">
          <ToneButton testID="demo-bg-lg-a" label="Large A" variant="secondary" />
          <ToneButton testID="demo-bg-lg-b" label="Large B" variant="ghost" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-bg-icons" size="sm" accessibilityLabel="Icon group">
          <ToneButton testID="demo-bg-icon-bell" variant="ghost" size="icon-sm" icon="bell" accessibilityLabel="Notifications" />
          <ToneButton testID="demo-bg-icon-search" variant="ghost" size="icon-sm" icon="search" accessibilityLabel="Search" />
        </ToneButtonGroup>
      </View>

      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
        <ToneButtonGroup testID="demo-bg-vert" orientation="vertical" accessibilityLabel="Vertical group">
          <ToneButton testID="demo-bg-vert-a" label="Top" variant="secondary" />
          <ToneButton testID="demo-bg-vert-b" label="Middle" variant="ghost" />
          <ToneButton testID="demo-bg-vert-c" label="Bottom" variant="secondary" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-bg-free" attached={false} size="sm" accessibilityLabel="Detached group">
          <ToneButton testID="demo-bg-free-a" label="Cut" variant="secondary" />
          <ToneButton testID="demo-bg-free-b" label="Copy" variant="secondary" />
          <ToneButton testID="demo-bg-free-c" label="Paste" variant="ghost" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="demo-bg-locked" disabled size="sm">
          <ToneButton testID="demo-bg-locked-a" label="Locked A" variant="secondary" />
          <ToneButton testID="demo-bg-locked-b" label="Locked B" variant="ghost" />
        </ToneButtonGroup>
      </View>

      <Text testID="demo-button-group-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Range ${range()} · View ${view()} · Actions ${presses()}`}
      </Text>
    </View>
  );
}
