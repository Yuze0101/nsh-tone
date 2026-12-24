import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneDrawer, ToneInput, dialogCard, dialogTextStyle, dialogTitleStyle } from "nsh-tone";

/**
 * Gallery demo for `drawer` (ToneDrawer): a compact preview card with two
 * triggers — a filter drawer with an icon header, search field and anchored
 * footer, and a share drawer — reporting outcomes in the status line.
 */
export function DrawerDemo(props: { initialOpen?: boolean } = {}) {
  const filters = signal(!!props.initialOpen);
  const share = signal(false);
  const note = signal(props.initialOpen ? "Filter notes open" : "ToneDrawer · bottom · grabber · scroll");
  return (
    <View style={{ gap: 10 }}>
      <View style={{ ...dialogCard({ width: undefined }), padding: 14, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={dialogTitleStyle()}>Drawer 底部抽屉</Text>
          <Text testID="demo-drawer-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}>
            {note()}
          </Text>
        </View>
        <Text style={dialogTextStyle()}>
          Bottom drawer on Sheet: grabber, swipe-down dismiss, icon header, scrollable body and a fixed footer.
        </Text>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-drawer-filters-open"
            size="sm"
            variant="secondary"
            icon="sliders-horizontal"
            label="Filter notes"
            onPress={() => {
              note.set("Filter notes open");
              filters.set(true);
            }}
          />
          <ToneButton
            testID="demo-drawer-share-open"
            size="sm"
            variant="secondary"
            icon="send"
            label="Share note"
            onPress={() => {
              note.set("Share note open");
              share.set(true);
            }}
          />
        </View>
      </View>

      <ToneDrawer
        testID="demo-drawer-filters"
        open={filters()}
        title="Filter notes"
        description="Refine the list · bottom drawer"
        icon="sliders-horizontal"
        onCancel={() => note.set("Filters cancelled")}
        onOpenChange={(e) => {
          filters.set(e.open);
          if (e.reason === "swipe") note.set("Filters dismissed");
        }}
        footer={
          <>
            <ToneButton
              testID="demo-drawer-filters-cancel"
              size="sm"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                filters.set(false);
                note.set("Filters cancelled");
              }}
            />
            <ToneButton
              testID="demo-drawer-filters-apply"
              size="sm"
              label="Apply"
              onPress={() => {
                filters.set(false);
                note.set("Filters applied");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 10 }}>
          <ToneInput testID="demo-drawer-search" label="Search" placeholder="Search notes…" leadingIcon="search" />
          <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
            Long lists scroll inside the drawer while the footer stays anchored.
          </Text>
        </View>
      </ToneDrawer>

      <ToneDrawer
        testID="demo-drawer-share"
        open={share()}
        title="Share note"
        description="Send a private link"
        icon="send"
        onCancel={() => note.set("Share cancelled")}
        onOpenChange={(e) => {
          share.set(e.open);
          if (e.reason === "swipe") note.set("Share dismissed");
        }}
        footer={
          <>
            <ToneButton
              testID="demo-drawer-share-cancel"
              size="sm"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                share.set(false);
                note.set("Share cancelled");
              }}
            />
            <ToneButton
              testID="demo-drawer-share-send"
              size="sm"
              icon="send"
              label="Send link"
              onPress={() => {
                share.set(false);
                note.set("Link shared");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Ada Lovelace</Text>
          <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")) }}>Link expires in 24 hours.</Text>
        </View>
      </ToneDrawer>
    </View>
  );
}
