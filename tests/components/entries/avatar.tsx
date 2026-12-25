import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneAvatar,
  ToneAvatarGroup,
  type ToneAvatarGroupItem,
  type ToneAvatarSize,
  type ToneAvatarStatus,
} from "nsh-tone";
import thumb from "../assets/file-thumb.png";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

const GROUP_ITEMS: ToneAvatarGroupItem[] = [
  { name: "Alex Chen" },
  { name: "Maya Lin" },
  { name: "沈清音" },
  { name: "Daniel Zhou" },
  { name: "Chloe Xu" },
  { name: "Tone UI" },
];

const GROUP_TWO: ToneAvatarGroupItem[] = [
  { name: "Ada Lovelace" },
  { name: "沈清音", showInitials: false },
];

function AvatarFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const reactiveName = signal("Alex Chen");
  const reactiveStatus = signal<ToneAvatarStatus>("online");
  const reactiveSize = signal<ToneAvatarSize>("md");
  const showReactiveInitials = signal(true);

  const cycle = () => {
    reactiveName.set("Ada Lovelace");
    reactiveStatus.set("busy");
    reactiveSize.set("lg");
  };

  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 14, width: 760, backgroundColor: bg() }}
    >
      <Text testID="root-title">Avatar fixtures</Text>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ToneAvatar testID="av-xs" name="Alex Chen" size="xs" />
        <ToneAvatar testID="av-sm" name="Alex Chen" size="sm" />
        <ToneAvatar testID="av-md" name="Alex Chen" />
        <ToneAvatar testID="av-lg" name="Alex Chen" size="lg" />
        <ToneAvatar testID="av-xl" name="Alex Chen" size="xl" />
        <ToneAvatar testID="av-compact" name="Alex Chen" compactInitials />
        <ToneAvatar testID="av-no-initials" name="Tone UI" showInitials={false} />
        <ToneAvatar testID="av-empty" name="   " showInitials={false} />
        <ToneAvatar testID="av-squircle" name="Maya Lin" shape="squircle" />
        <ToneAvatar testID="av-squircle-lg" name="Maya Lin" shape="squircle" size="lg" />
        <ToneAvatar testID="av-squircle-xl" name="Maya Lin" shape="squircle" size="xl" />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ToneAvatar testID="av-cjk" name="沈清音" />
        <ToneAvatar testID="av-cjk-compact" name="沈清音" compactInitials />
        <ToneAvatar testID="av-ada" name="Ada Lovelace" />
        <ToneAvatar testID="av-single" name="huacnlee" />
        <ToneAvatar testID="av-camel" name="ToneUI" />
        <ToneAvatar testID="av-seed-a" name="Alex Chen" seed="Tone" />
        <ToneAvatar testID="av-seed-b" name="Maya Lin" seed=" tone " />
        <ToneAvatar testID="av-seed-c" name="Daniel Zhou" seed="TONE" />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ToneAvatar testID="av-status-xs" name="XS User" status="online" size="xs" />
        <ToneAvatar testID="av-status-sm" name="SM User" status="online" size="sm" />
        <ToneAvatar testID="av-online" name="Online User" status="online" />
        <ToneAvatar testID="av-status-lg" name="LG User" status="online" size="lg" />
        <ToneAvatar testID="av-status-xl" name="XL User" status="offline" size="xl" />
        <ToneAvatar testID="av-busy" name="Busy User" status="busy" />
        <ToneAvatar testID="av-away" name="Away User" status="away" />
        <ToneAvatar testID="av-offline" name="Offline User" status="offline" />
        <ToneAvatar testID="av-status-label" name="Busy User" status="busy" statusLabel="In a meeting" />
        <ToneAvatar testID="av-status-zh" name="沈清音" status="online" locale="zh" />
        <ToneAvatar testID="av-status-ja" name="Alex Chen" status="away" locale="ja" />
        <ToneAvatar testID="av-label-override" name="Alex Chen" status="online" accessibilityLabel="Team lead" />
        <ToneAvatar testID="av-aria" name="Maya Lin" ariaLabel="Aria lead" />
        <ToneAvatar testID="av-aria-tw" name="Maya Lin" aria-label="TW lead" />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ToneAvatar testID="av-photo" name="Photo User" src={thumb} status="online" />
        <ToneAvatar testID="av-missing" name="Missing User" src="https://example.com/missing.png" />
        <ToneAvatar testID="av-reactive" name={reactiveName()} status={reactiveStatus()} size={reactiveSize()} />
        <ToneAvatar testID="av-reactive-show" name="Tone UI" showInitials={showReactiveInitials()} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <ToneAvatarGroup testID="ag" items={GROUP_ITEMS} max={4} size="sm" />
        <ToneAvatarGroup testID="ag-two" items={GROUP_TWO} />
        <ToneAvatarGroup
          testID="ag-labeled"
          items={GROUP_ITEMS}
          max={2}
          size="lg"
          shape="squircle"
          accessibilityLabel="Project members"
        />
        <ToneAvatarGroup testID="ag-none" items={[]} />
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View testID="av-cycle" onPress={cycle}>
          <Text>Cycle</Text>
        </View>
        <View testID="av-toggle-initials" onPress={() => showReactiveInitials.set(!showReactiveInitials())}>
          <Text>Toggle initials</Text>
        </View>
        <View testID="av-scheme" onPress={scheme}>
          <Text>Toggle scheme</Text>
        </View>
      </View>
      <Text testID="av-log" style={{ fontSize: 12, color: muted() }}>
        {`${reactiveName()}|${reactiveStatus()}|${reactiveSize()}|${String(showReactiveInitials())}`}
      </Text>
      <Text testID="av-tail" style={{ fontSize: 12, color: muted() }}>
        End of avatar fixtures
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AvatarFixture />
  </Window>
));
