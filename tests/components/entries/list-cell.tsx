import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneIcon, ToneListCell, ToneListGroup } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function ListCellFixture() {
  const log = signal<ReadonlyArray<string>>([]);
  const push = (message: string) => log.set([...log(), message]);

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
        gap: 14,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <Text testID="lc-log" style={{ fontSize: 12, color: muted() }}>
        {log().join("|")}
      </Text>

      <View style={{ width: 380 }}>
        <ToneListGroup
          testID="lc-group"
          title="Account"
          footer="Managed by your workspace"
        >
          <ToneListCell
            testID="lc-profile"
            title="Profile"
            description="Name, photo and preferences"
            value="Ada"
            leadingIcon={<ToneIcon name="settings" size={16} tint={String(token("tone-ink-secondary"))} />}
            onClick={() => push("profile")}
          />
          <ToneListCell
            testID="lc-notify"
            title="Notifications"
            description="Push, email and SMS"
            leadingIcon={<ToneIcon name="bell" size={16} tint={String(token("tone-ink-secondary"))} />}
            trailing={
              <ToneButton
                testID="lc-edit"
                variant="secondary"
                size="xs"
                label="Edit"
                onPress={() => push("edit")}
              />
            }
            onClick={() => push("notify")}
          />
          <ToneListCell testID="lc-plan" title="Plan" value="Pro" />
          <ToneListCell
            testID="lc-delete"
            title="Delete account"
            description="This cannot be undone"
            leadingIcon={<ToneIcon name="trash" size={16} tint={String(token("tone-danger-ink"))} />}
            destructive
            onClick={() => push("delete")}
          />
          <ToneListCell
            testID="lc-disabled"
            title="Locked"
            description="Unavailable in this plan"
            value="Off"
            disabled
            onClick={() => push("disabled")}
          />
          <ToneListCell
            testID="lc-unsafe"
            title="Unsafe link"
            href="javascript:alert(1)"
            value="Blocked"
          />
          <ToneListCell
            testID="lc-href"
            title="Help center"
            description="Opens the docs"
            href="https://example.com/help"
            value="Docs"
          />
        </ToneListGroup>
      </View>

      <View style={{ width: 380 }}>
        <ToneListGroup
          testID="lc-plain"
          variant="plain"
          title="Plain section"
          footer="Edge-to-edge rails"
          rtl
        >
          <ToneListCell
            testID="lc-compact"
            title="Compact row"
            density="compact"
            value="1"
            rtl
            onClick={() => push("compact")}
          />
          <ToneListCell
            testID="lc-spacious"
            title="Spacious row"
            description="Two lines of copy"
            density="spacious"
            rtl
            leadingIcon={<ToneIcon name="heart" size={16} tint={String(token("tone-ink-secondary"))} />}
            iconSurface={false}
            value="Space"
            onClick={() => push("spacious")}
          />
          <ToneListCell
            testID="lc-wrap"
            title="A long wrapped title that should wrap across multiple lines instead of truncating"
            description="A long wrapped description that also wraps across several lines in the wrapped list row"
            value="Long value text"
            wrap
            rtl
            showChevron
            onClick={() => push("wrap")}
          />
          <ToneListCell
            testID="lc-jsx"
            title={<Text style={{ fontSize: 15, fontWeight: 600, color: ink() }}>Custom title</Text>}
            description={<Text style={{ fontSize: 13, color: muted() }}>Custom description</Text>}
            value={<Text style={{ fontSize: 14, color: ink() }}>JSX</Text>}
            rtl
            showChevron={false}
            onClick={() => push("jsx")}
          />
        </ToneListGroup>
      </View>

      <View style={{ width: 380 }}>
        <ToneListGroup
          testID="lc-jsx-group"
          title={<Text testID="lc-custom-group-title" style={{ fontSize: 13, fontWeight: 500, color: muted() }}>Custom header</Text>}
          footer={<Text testID="lc-custom-group-footer" style={{ fontSize: 13, color: muted() }}>Custom footer</Text>}
        >
          <ToneListCell
            testID="lc-avatar"
            title="Avatar row"
            description="No icon tile"
            leadingIcon={<Text style={{ fontSize: 13, color: ink() }}>A</Text>}
            iconSurface={false}
            value="AB"
            showChevron={false}
          />
        </ToneListGroup>
      </View>

      <View
        style={{
          padding: 10,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: surface(),
        }}
      >
        <Text testID="lc-status" style={{ fontSize: 12, color: muted() }}>
          {`rows: ${log().length}`}
        </Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ListCellFixture />
  </Window>
));
