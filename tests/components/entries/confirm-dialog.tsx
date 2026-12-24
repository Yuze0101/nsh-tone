import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneConfirmDialog } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function ConfirmDialogFixture() {
  const basicOpen = signal(false);
  const backdropOpen = signal(false);
  const escapeOpen = signal(false);
  const noCancelOpen = signal(false);
  const loadingOpen = signal(false);
  const disabledOpen = signal(false);
  const wideOpen = signal(false);
  const defaultLog = signal("none");
  const basicLog = signal("none");
  const backdropLog = signal("none");
  const escapeLog = signal("none");
  const noCancelLog = signal("none");
  const loadingLog = signal("none");
  const disabledLog = signal("none");
  const wideLog = signal("none");
  const add = (sig: any, line: string) => sig.set(append(sig(), line));

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">ConfirmDialog fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton testID="cd-open-basic" size="sm" label="Open basic" onPress={() => basicOpen.set(true)} />
        <ToneButton testID="cd-open-backdrop" size="sm" label="Open backdrop" onPress={() => backdropOpen.set(true)} />
        <ToneButton testID="cd-open-escape" size="sm" label="Open escape-off" onPress={() => escapeOpen.set(true)} />
        <ToneButton testID="cd-open-nocancel" size="sm" label="Open no-cancel" onPress={() => noCancelOpen.set(true)} />
        <ToneButton testID="cd-open-loading" size="sm" label="Open loading" onPress={() => loadingOpen.set(true)} />
        <ToneButton testID="cd-open-disabled" size="sm" label="Open disabled" onPress={() => disabledOpen.set(true)} />
        <ToneButton testID="cd-open-wide" size="sm" label="Open wide" onPress={() => wideOpen.set(true)} />
        <ToneButton
          testID="cd-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <Text testID="cd-default-log">{`default:${defaultLog()}`}</Text>
      <Text testID="cd-basic-log">{`basic:${basicLog()}`}</Text>
      <Text testID="cd-backdrop-log">{`backdrop:${backdropLog()}`}</Text>
      <Text testID="cd-escape-log">{`escape:${escapeLog()}`}</Text>
      <Text testID="cd-nocancel-log">{`nocancel:${noCancelLog()}`}</Text>
      <Text testID="cd-loading-log">{`loading:${loadingLog()}`}</Text>
      <Text testID="cd-disabled-log">{`disabled:${disabledLog()}`}</Text>
      <Text testID="cd-wide-log">{`wide:${wideLog()}`}</Text>

      <ToneConfirmDialog
        testID="cd-default"
        defaultOpen
        destructive
        title="Delete note?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        backdropTestID="cd-default-backdrop"
        onConfirm={() => add(defaultLog, "confirm")}
        onCancel={() => add(defaultLog, "cancel")}
        onOpenChange={(e) => add(defaultLog, `open:${e.open}:${e.reason}`)}
      />

      <ToneConfirmDialog
        testID="cd-basic"
        open={basicOpen()}
        title="Archive project?"
        description="You can restore it from the archive."
        confirmLabel="Archive"
        onConfirm={() => add(basicLog, "confirm")}
        onCancel={() => add(basicLog, "cancel")}
        onOpenChange={(e) => {
          add(basicLog, `open:${e.open}:${e.reason}`);
          basicOpen.set(e.open);
        }}
      >
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>12 files and 3 boards will be archived.</Text>
      </ToneConfirmDialog>

      <ToneConfirmDialog
        testID="cd-backdrop"
        open={backdropOpen()}
        size="md"
        closeOnBackdropPress
        title="Publish release?"
        description="Everyone will see it immediately."
        confirmLabel="Publish"
        backdropTestID="cd-backdrop-backdrop"
        onConfirm={() => add(backdropLog, "confirm")}
        onCancel={() => add(backdropLog, "cancel")}
        onOpenChange={(e) => {
          add(backdropLog, `open:${e.open}:${e.reason}`);
          backdropOpen.set(e.open);
        }}
      />

      <ToneConfirmDialog
        testID="cd-escape"
        open={escapeOpen()}
        closeOnEscape={false}
        destructive
        title="Sign out?"
        description="Drafts stay saved on this device."
        confirmLabel="Sign out"
        onConfirm={() => add(escapeLog, "confirm")}
        onCancel={() => add(escapeLog, "cancel")}
        onOpenChange={(e) => {
          add(escapeLog, `open:${e.open}:${e.reason}`);
          escapeOpen.set(e.open);
        }}
      />

      <ToneConfirmDialog
        testID="cd-nocancel"
        open={noCancelOpen()}
        showCancel={false}
        icon="circle-alert"
        title="Continue?"
        description="Some settings will reset to defaults."
        confirmLabel="Continue"
        onConfirm={() => add(noCancelLog, "confirm")}
        onCancel={() => add(noCancelLog, "cancel")}
        onOpenChange={(e) => {
          add(noCancelLog, `open:${e.open}:${e.reason}`);
          noCancelOpen.set(e.open);
        }}
      />

      <ToneConfirmDialog
        testID="cd-loading"
        open={loadingOpen()}
        loading
        title="Export notes?"
        description="This may take a minute."
        confirmLabel="Export"
        onConfirm={() => add(loadingLog, "confirm")}
        onCancel={() => add(loadingLog, "cancel")}
        onOpenChange={(e) => {
          add(loadingLog, `open:${e.open}:${e.reason}`);
          loadingOpen.set(e.open);
        }}
      />

      <ToneConfirmDialog
        testID="cd-disabled"
        open={disabledOpen()}
        disabled
        title="Sync changes?"
        description="The workspace is offline."
        confirmLabel="Sync"
        onConfirm={() => add(disabledLog, "confirm")}
        onCancel={() => add(disabledLog, "cancel")}
        onOpenChange={(e) => {
          add(disabledLog, `open:${e.open}:${e.reason}`);
          disabledOpen.set(e.open);
        }}
      />

      <ToneConfirmDialog
        testID="cd-wide"
        open={wideOpen()}
        size="lg"
        destructive
        title="Replace existing file?"
        description="The old version is kept for 30 days."
        confirmLabel="Replace"
        onConfirm={() => add(wideLog, "confirm")}
        onCancel={() => add(wideLog, "cancel")}
        onOpenChange={(e) => {
          add(wideLog, `open:${e.open}:${e.reason}`);
          wideOpen.set(e.open);
        }}
      >
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>quarterly-report.pdf · 2.4 MB</Text>
      </ToneConfirmDialog>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ConfirmDialogFixture />
  </Window>
));
