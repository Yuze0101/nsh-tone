import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDialog } from "nsh-tone";

function DialogFixture() {
  const basic = signal(false);
  const confirm = signal(false);
  const wide = signal(false);
  const log = signal("none");
  const cancels = signal(0);
  const note = (line: string) => log.set(line);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Dialog fixtures</Text>
      <ToneButton testID="open-basic" label="Open basic" onPress={() => basic.set(true)} />
      <ToneButton testID="open-confirm" label="Open confirm" onPress={() => confirm.set(true)} />
      <ToneButton testID="open-wide" label="Open wide" onPress={() => wide.set(true)} />
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="cancels">{`Cancels: ${cancels()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
      <ToneDialog
        testID="dlg-default"
        defaultOpen
        title="Welcome"
        description="Uncontrolled dialog"
        onOpenChange={(e) => note(`default ${e.open} ${e.reason}`)}
        footer={
          <ToneButton
            testID="dlg-default-ok"
            label="Got it"
            onPress={() => note("got it")}
          />
        }
      >
        <Text>Start here</Text>
      </ToneDialog>
      <ToneDialog
        testID="dlg-basic"
        open={basic()}
        title="Edit profile"
        description="Make changes to your profile here."
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`basic ${e.open} ${e.reason}`);
          basic.set(e.open);
        }}
        footer={
          <>
            <ToneButton testID="dlg-basic-cancel" variant="ghost" label="Cancel" onPress={() => basic.set(false)} />
            <ToneButton
              testID="dlg-basic-save"
              label="Save"
              onPress={() => {
                note("saved");
                basic.set(false);
              }}
            />
          </>
        }
      >
        <View testID="dlg-basic-body" style={{ gap: 8 }}>
          <Text>Profile settings</Text>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Shown in the body slot.</Text>
        </View>
      </ToneDialog>
      <ToneDialog
        testID="dlg-confirm"
        role="alertdialog"
        size="sm"
        showClose={false}
        backdropTestID="dlg-confirm-backdrop"
        open={confirm()}
        title="Delete note?"
        description="This can't be undone."
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`confirm ${e.open} ${e.reason}`);
          confirm.set(e.open);
        }}
        footer={
          <>
            <ToneButton testID="dlg-confirm-cancel" variant="ghost" label="Cancel" onPress={() => confirm.set(false)} />
            <ToneButton
              testID="dlg-confirm-delete"
              variant="destructive"
              label="Delete"
              onPress={() => {
                note("deleted");
                confirm.set(false);
              }}
            />
          </>
        }
      >
        <Text>Delete permanently?</Text>
      </ToneDialog>
      <ToneDialog
        testID="dlg-wide"
        size="lg"
        closeOnEscape={false}
        open={wide()}
        title="Wide dialog"
        description="Large card width"
        onCancel={() => cancels.set(cancels() + 1)}
        onOpenChange={(e) => {
          note(`wide ${e.open} ${e.reason}`);
          wide.set(e.open);
        }}
      >
        <Text>Wide body</Text>
      </ToneDialog>
    </View>
  );
}

mount(() => <Window id="main"><DialogFixture /></Window>);
