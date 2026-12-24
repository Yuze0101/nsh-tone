import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneConfirmDialog, dialogCard, dialogTextStyle, dialogTitleStyle } from "nsh-tone";

/**
 * Gallery demo for `confirm-dialog` (ToneConfirmDialog): a compact preview
 * card with two triggers — a neutral archive confirmation with body detail
 * and a destructive delete confirmation — reporting outcomes in the status
 * line.
 */
export function ConfirmDialogDemo(props: { initialOpen?: boolean } = {}) {
  const archive = signal(false);
  const remove = signal(!!props.initialOpen);
  const note = signal(props.initialOpen ? "Deleting workspace" : "ConfirmDialog · explicit actions");
  const bodyStyle = { fontSize: 13, color: String(token("tone-ink-secondary")) };
  return (
    <View style={{ gap: 10 }}>
      <View style={{ ...dialogCard({ width: undefined }), padding: 14, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={dialogTitleStyle()}>ConfirmDialog 确认框</Text>
          <Text testID="demo-confirm-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}>
            {note()}
          </Text>
        </View>
        <Text style={dialogTextStyle()}>
          Alertdialog for destructive choices: Cancel is focused first, the backdrop stays inert and Confirm needs an explicit press.
        </Text>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-confirm-archive-open"
            size="sm"
            variant="secondary"
            label="Archive project"
            onPress={() => {
              note.set("Archive pending");
              archive.set(true);
            }}
          />
          <ToneButton
            testID="demo-confirm-delete-open"
            size="sm"
            variant="destructive"
            label="Delete workspace"
            onPress={() => {
              note.set("Delete pending");
              remove.set(true);
            }}
          />
        </View>
      </View>

      <ToneConfirmDialog
        testID="demo-confirm-archive"
        open={archive()}
        title="Archive project?"
        description="You can restore it from the archive."
        confirmLabel="Archive"
        onCancel={() => note.set("Archive cancelled")}
        onConfirm={() => note.set("Project archived")}
        onOpenChange={(e) => {
          archive.set(e.open);
        }}
      >
        <Text style={bodyStyle}>12 files and 3 boards will be archived.</Text>
      </ToneConfirmDialog>

      <ToneConfirmDialog
        testID="demo-confirm-delete"
        open={remove()}
        destructive
        title="Delete workspace?"
        description="This action cannot be undone. All boards and files will be removed."
        confirmLabel="Delete forever"
        onCancel={() => note.set("Workspace kept")}
        onConfirm={() => note.set("Workspace deleted")}
        onOpenChange={(e) => {
          remove.set(e.open);
        }}
      >
        <Text style={bodyStyle}>“Design tokens” and 24 files will be permanently removed.</Text>
      </ToneConfirmDialog>
    </View>
  );
}
