import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneIcon, ToneListCell, ToneListGroup, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));

function ListCellShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneListGroup · ToneListCell
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI settings list · inset card / plain rails · densities · trailing action · destructive
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 340 }}>
          <ToneListGroup
            testID="shot-lc-inset"
            title="Account"
            footer="Inset card · hairlines · icons · values"
          >
            <ToneListCell
              testID="shot-lc-profile"
              title="Profile"
              description="Name, photo and preferences"
              value="Ada"
              leadingIcon={<ToneIcon name="settings" size={16} tint={secondary()} />}
              onClick={noop}
            />
            <ToneListCell
              testID="shot-lc-notify"
              title="Notifications"
              description="Push, email and SMS"
              leadingIcon={<ToneIcon name="bell" size={16} tint={secondary()} />}
              trailing={<ToneButton variant="secondary" size="xs" label="Edit" onPress={noop} />}
              onClick={noop}
            />
            <ToneListCell
              testID="shot-lc-appearance"
              title="Appearance"
              value="System"
              leadingIcon={<ToneIcon name="sun-moon" size={16} tint={secondary()} />}
              onClick={noop}
            />
            <ToneListCell
              testID="shot-lc-delete"
              title="Delete account"
              leadingIcon={<ToneIcon name="trash" size={16} tint={String(token("tone-danger-ink"))} />}
              destructive
              onClick={noop}
            />
          </ToneListGroup>
        </View>
        <View style={{ width: 340, gap: 14 }}>
          <ToneListGroup
            testID="shot-lc-plain"
            variant="plain"
            title="Densities · plain"
            footer="Edge-to-edge rails"
          >
            <ToneListCell
              testID="shot-lc-compact"
              title="Compact row"
              density="compact"
              value="1"
              onClick={noop}
            />
            <ToneListCell
              testID="shot-lc-default"
              title="Default row"
              description="With description copy"
              leadingIcon={<ToneIcon name="heart" size={16} tint={secondary()} />}
              value="Pro"
              onClick={noop}
            />
            <ToneListCell
              testID="shot-lc-spacious"
              title="Spacious row"
              description="More breathing room"
              density="spacious"
              value="Space"
              onClick={noop}
            />
          </ToneListGroup>
          <ToneListGroup testID="shot-lc-wrap-group" title="Wrapped" footer="Long copy wraps">
            <ToneListCell
              testID="shot-lc-wrap"
              title="A long wrapped title that flows onto a second line"
              description="Descriptions wrap too when the wrap prop is enabled on the cell."
              value="Value"
              wrap
              onClick={noop}
            />
          </ToneListGroup>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ListCellShot />
  </Window>
));
