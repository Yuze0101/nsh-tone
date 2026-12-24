import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ConfirmDialogDemo } from "../demos/confirm-dialog";

function ConfirmDialogShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneConfirmDialog
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI confirmation alertdialog · danger icon tile · Cancel focused · explicit confirm
        </Text>
      </View>
      <ConfirmDialogDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><ConfirmDialogShot /></Window>);
