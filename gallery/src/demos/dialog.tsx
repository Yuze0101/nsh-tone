import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneDialog, ToneInput, dialogCard, dialogTextStyle, dialogTitleStyle } from "nsh-tone";

/**
 * Gallery demo for `dialog` (ToneDialog): a compact preview card with
 * triggers, the controlled edit-profile dialog (header/description, inputs,
 * Cancel/Save footer) and a destructive alertdialog confirmation.
 */
export function DialogDemo(props: { initialOpen?: boolean } = {}) {
  const edit = signal(!!props.initialOpen);
  const confirm = signal(false);
  const note = signal(props.initialOpen ? "Profile dialog open" : "ToneDialog · card paper · scrim");
  return (
    <View style={{ gap: 10 }}>
      <View style={{ ...dialogCard({ width: undefined }), padding: 14, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={dialogTitleStyle()}>Dialog 对话框</Text>
          <Text testID="demo-dialog-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}>
            {note()}
          </Text>
        </View>
        <Text style={dialogTextStyle()}>Card paper, 16pt corners, matte popover shadow; actions aligned to the trailing edge.</Text>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
          <ToneButton
            testID="demo-dialog-edit-open"
            size="sm"
            variant="secondary"
            label="Edit profile"
            onPress={() => {
              note.set("Editing profile");
              edit.set(true);
            }}
          />
          <ToneButton
            testID="demo-dialog-confirm-open"
            size="sm"
            variant="destructive"
            label="Delete note"
            onPress={() => {
              note.set("Confirm delete");
              confirm.set(true);
            }}
          />
        </View>
      </View>

      <ToneDialog
        testID="demo-dialog-edit"
        open={edit()}
        title="Edit profile"
        description="Make changes to your profile here."
        onCancel={() => note.set("Cancelled")}
        onOpenChange={(e) => {
          edit.set(e.open);
          if (e.open) note.set("Editing profile");
          else if (e.reason === "cancel") note.set("Cancelled");
        }}
        footer={
          <>
            <ToneButton
              testID="demo-dialog-cancel"
              size="sm"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                edit.set(false);
                note.set("Cancelled");
              }}
            />
            <ToneButton
              testID="demo-dialog-save"
              size="sm"
              label="Save"
              onPress={() => {
                edit.set(false);
                note.set("Saved profile");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 10 }}>
          <ToneInput testID="demo-dialog-name" label="Name" defaultValue="Ada Lovelace" />
          <ToneInput testID="demo-dialog-email" label="Email" defaultValue="ada@example.com" />
        </View>
      </ToneDialog>

      <ToneDialog
        testID="demo-dialog-confirm"
        role="alertdialog"
        size="sm"
        showClose={false}
        open={confirm()}
        title="Delete note?"
        description="This action cannot be undone."
        onOpenChange={(e) => {
          confirm.set(e.open);
          if (e.open) note.set("Confirm delete");
          else if (e.reason === "cancel") note.set("Kept note");
        }}
        footer={
          <>
            <ToneButton
              testID="demo-dialog-confirm-cancel"
              size="sm"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                confirm.set(false);
                note.set("Kept note");
              }}
            />
            <ToneButton
              testID="demo-dialog-confirm-delete"
              size="sm"
              variant="destructive"
              label="Delete"
              onPress={() => {
                confirm.set(false);
                note.set("Note deleted");
              }}
            />
          </>
        }
      >
        <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>“Design tokens” will be permanently removed.</Text>
      </ToneDialog>
    </View>
  );
}
