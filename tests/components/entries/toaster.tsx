import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToaster, toast, updateToast, dismissAllToasts } from "nsh-tone";

function ToasterFixture() {
  const actionLog = signal("none");
  const dismissLog = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const noteDismiss = (id: string) => dismissLog.set(id);

  const fireSuccess = () =>
    toast({
      id: "saved",
      title: "Saved",
      description: "Theme changes applied live.",
      kind: "success",
      action: { label: "Undo", onPress: () => actionLog.set("Undo saved") },
      onDismiss: () => noteDismiss("saved"),
    });
  const fireDanger = () =>
    toast({
      id: "failed",
      title: "Upload failed",
      description: "Check your connection.",
      kind: "danger",
      onDismiss: () => noteDismiss("failed"),
    });
  const fireAuto = () =>
    toast({
      id: "auto",
      title: "Auto dismiss",
      description: "Bye soon.",
      duration: 300,
      onDismiss: () => noteDismiss("auto"),
    });
  const fireInfo = () =>
    toast({
      id: "info",
      title: "Heads up",
      description: "Advisory message.",
      kind: "info",
      duration: 120000,
      onDismiss: () => noteDismiss("info"),
    });
  const fireLoading = () =>
    toast({
      id: "loading",
      title: "Importing…",
      kind: "loading",
      dismissible: false,
      duration: Infinity,
      onDismiss: () => noteDismiss("loading"),
    });

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Toaster fixtures</Text>
      <View testID="fire-success" onPress={fireSuccess}><Text>Fire success</Text></View>
      <View testID="fire-danger" onPress={fireDanger}><Text>Fire danger</Text></View>
      <View testID="fire-auto" onPress={fireAuto}><Text>Fire auto</Text></View>
      <View testID="fire-info" onPress={fireInfo}><Text>Fire info</Text></View>
      <View testID="fire-loading" onPress={fireLoading}><Text>Fire loading</Text></View>
      <View testID="update-saved" onPress={() => updateToast("saved", { title: "Updated title", description: "New body", kind: "info" })}>
        <Text>Update saved</Text>
      </View>
      <View testID="dismiss-all" onPress={() => dismissAllToasts()}><Text>Dismiss all</Text></View>
      <Text testID="action-log">{`Action: ${actionLog()}`}</Text>
      <Text testID="dismiss-log">{`Dismissed: ${dismissLog()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
      <ToneToaster testID="toaster" />
    </View>
  );
}

mount(() => <Window id="main"><ToasterFixture /></Window>);
