import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneIcon, ToneListCell, ToneListGroup } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const secondary = () => String(token("tone-ink-secondary"));

/**
 * Gallery demo for `list-cell` (ToneListGroup / ToneListCell): an inset
 * settings list with icons, values, a trailing action sibling, a destructive
 * row and a disabled row, plus a status readout.
 */
export function ListCellDemo() {
  const last = signal("Tap a row");
  const deletes = signal(0);

  return (
    <View testID="demo-lc-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <ToneListGroup testID="demo-lc-group" title="Account" footer="Changes sync instantly">
        <ToneListCell
          testID="demo-lc-profile"
          title="Profile"
          description="Name, photo and preferences"
          value="Ada"
          leadingIcon={<ToneIcon name="settings" size={16} tint={secondary()} />}
          onClick={() => last.set("Opened profile")}
        />
        <ToneListCell
          testID="demo-lc-notify"
          title="Notifications"
          description="Push, email and SMS"
          leadingIcon={<ToneIcon name="bell" size={16} tint={secondary()} />}
          trailing={
            <ToneButton
              testID="demo-lc-edit"
              variant="secondary"
              size="xs"
              label="Edit"
              onPress={() => last.set("Trailing Edit pressed")}
            />
          }
          onClick={() => last.set("Opened notifications")}
        />
        <ToneListCell
          testID="demo-lc-appearance"
          title="Appearance"
          value="System"
          leadingIcon={<ToneIcon name="sun-moon" size={16} tint={secondary()} />}
          onClick={() => last.set("Opened appearance")}
        />
        <ToneListCell
          testID="demo-lc-delete"
          title="Delete account"
          leadingIcon={<ToneIcon name="trash" size={16} tint={String(token("tone-danger-ink"))} />}
          destructive
          onClick={() => {
            deletes.update((n) => n + 1);
            last.set("Delete requested");
          }}
        />
        <ToneListCell
          testID="demo-lc-locked"
          title="Locked"
          description="Unavailable in this plan"
          value="Off"
          disabled
          onClick={() => last.set("Should not fire")}
        />
      </ToneListGroup>
      <Text testID="demo-lc-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{last()}</Text>
        {` · deletes ${deletes()}`}
      </Text>
    </View>
  );
}
