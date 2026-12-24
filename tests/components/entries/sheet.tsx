import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneSheet } from "nsh-tone";

function SheetFixture() {
  const bottom = signal(false);
  const right = signal(false);
  const guarded = signal(false);
  const detents = signal(false);
  const log = signal("none");
  const cancels = signal(0);
  const detent = signal("none");
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Sheet fixtures</Text>
      <ToneButton testID="open-bottom" label="Open bottom" onPress={() => bottom.set(true)} />
      <ToneButton testID="open-right" label="Open right" onPress={() => right.set(true)} />
      <ToneButton testID="open-guarded" label="Open guarded" onPress={() => guarded.set(true)} />
      <ToneButton testID="open-detents" label="Open detents" onPress={() => detents.set(true)} />
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="cancels">{`Cancels: ${cancels()}`}</Text>
      <Text testID="detent">{`Detent: ${detent()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <ToneSheet
        testID="sheet-default"
        defaultOpen
        title="Welcome sheet"
        description="Uncontrolled sheet"
        onOpenChange={(e) => note(`default ${e.open} ${e.reason}`)}
        footer={
          <ToneButton
            testID="sheet-default-ok"
            label="Got it"
            onPress={() => note("got it")}
          />
        }
      >
        <Text>Start with the sheet</Text>
      </ToneSheet>
      <ToneSheet
        testID="sheet-bottom"
        open={bottom()}
        title="Filters"
        description="Refine the list"
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`bottom ${e.open} ${e.reason}`);
          bottom.set(e.open);
        }}
        footer={
          <>
            <ToneButton
              testID="sheet-bottom-cancel"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                bottom.set(false);
                note("bottom cancelled");
              }}
            />
            <ToneButton
              testID="sheet-bottom-apply"
              label="Apply"
              onPress={() => {
                bottom.set(false);
                note("applied");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 8 }}>
          <Text>Sort by recent</Text>
          <Text>Only starred</Text>
        </View>
      </ToneSheet>
      <ToneSheet
        testID="sheet-right"
        side="right"
        width={320}
        open={right()}
        title="Details"
        description="Right side panel"
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`right ${e.open} ${e.reason}`);
          right.set(e.open);
        }}
        footer={
          <ToneButton
            testID="sheet-right-done"
            label="Done"
            onPress={() => {
              right.set(false);
              note("right done");
            }}
          />
        }
      >
        <Text>Owner · Ada</Text>
      </ToneSheet>
      <ToneSheet
        testID="sheet-guarded"
        open={guarded()}
        closeOnEscape={false}
        title="Guarded"
        description="Escape is off"
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`guarded ${e.open} ${e.reason}`);
          guarded.set(e.open);
        }}
      >
        <Text>Cannot escape</Text>
      </ToneSheet>
      <ToneSheet
        testID="sheet-detents"
        open={detents()}
        title="Detents"
        description="Drag or press the handle"
        detents={["medium", "large"]}
        defaultDetent="medium"
        grabberLabel="Resize sheet"
        onDetentChange={(e) => detent.set(typeof e.detent === "string" ? e.detent : JSON.stringify(e.detent))}
        onOpenChange={(e) => {
          note(`detents ${e.open} ${e.reason}`);
          detents.set(e.open);
        }}
      >
        <Text>Half and full heights</Text>
      </ToneSheet>
    </View>
  );
}

mount(() => <Window id="main"><SheetFixture /></Window>);
