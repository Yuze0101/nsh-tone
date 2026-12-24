import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneInput, ToneSheet } from "nsh-tone";

/**
 * Gallery demo for `sheet` (ToneSheet): trigger buttons for a bottom filter
 * sheet (grabber, search field, anchored Cancel/Apply footer) and a right
 * side details panel.
 */
export function SheetDemo(props: { initialOpen?: boolean } = {}) {
  const filters = signal(!!props.initialOpen);
  const details = signal(false);
  const note = signal(props.initialOpen ? "Filters open" : "ToneSheet · bottom / right · grabber");
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton
          testID="demo-sheet-filters-open"
          size="sm"
          variant="secondary"
          label="Filters sheet"
          onPress={() => {
            filters.set(true);
            note.set("Filters open");
          }}
        />
        <ToneButton
          testID="demo-sheet-details-open"
          size="sm"
          variant="secondary"
          label="Details sheet"
          onPress={() => {
            details.set(true);
            note.set("Details open");
          }}
        />
        <Text testID="demo-sheet-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
          {note()}
        </Text>
      </View>

      <ToneSheet
        testID="demo-sheet-filters"
        open={filters()}
        title="Filters"
        description="Refine the list · bottom sheet"
        onCancel={() => note.set("Filters cancelled")}
        onOpenChange={(e) => {
          filters.set(e.open);
          if (e.open) note.set("Filters open");
          else if (e.reason === "cancel") note.set("Filters cancelled");
        }}
        footer={
          <>
            <ToneButton
              testID="demo-sheet-filters-cancel"
              size="sm"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                filters.set(false);
                note.set("Filters cancelled");
              }}
            />
            <ToneButton
              testID="demo-sheet-filters-apply"
              size="sm"
              label="Apply"
              onPress={() => {
                filters.set(false);
                note.set("Applied filters");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 10 }}>
          <ToneInput testID="demo-sheet-search" label="Search" placeholder="Search notes…" leadingIcon="search" />
          <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
            Drag or press the handle · Escape or backdrop cancels · the footer stays anchored.
          </Text>
        </View>
      </ToneSheet>

      <ToneSheet
        testID="demo-sheet-details"
        side="right"
        width={320}
        open={details()}
        title="Details"
        description="Right side panel"
        onCancel={() => note.set("Details closed")}
        onOpenChange={(e) => {
          details.set(e.open);
          if (e.open) note.set("Details open");
          else if (e.reason === "cancel") note.set("Details closed");
        }}
        footer={
          <ToneButton
            testID="demo-sheet-details-done"
            size="sm"
            label="Done"
            onPress={() => {
              details.set(false);
              note.set("Details closed");
            }}
          />
        }
      >
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Owner · Ada Lovelace</Text>
          <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")) }}>Updated · 2 min ago</Text>
        </View>
      </ToneSheet>
    </View>
  );
}
