import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStatefulButton, type ToneButtonState } from "nsh-tone";

function StatefulButtonFixture() {
  const events = signal("");
  const syncCount = signal(0);
  const ctlState = signal<ToneButtonState>("idle");
  const log = (entry: string) => events.set(events() ? `${events()}|${entry}` : entry);
  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>StatefulButton fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneStatefulButton
          testID="state-save"
          label="Save"
          successLabel="Saved"
          duration={250}
          onStateChange={(s) => log(`state:${s}`)}
          onPress={() => {
            log("press:save");
            return wait(220).then(() => "saved");
          }}
          onSuccess={(value) => log(`success:${String(value)}`)}
        />
        <ToneStatefulButton
          testID="state-sync"
          label="Sync"
          variant="secondary"
          onPress={() => {
            syncCount.update((n) => n + 1);
            log("press:sync");
          }}
        />
        <ToneStatefulButton
          testID="state-throw"
          label="Throw sync"
          variant="secondary"
          errorLabel="Sync failed"
          duration={150}
          onStateChange={(s) => log(`throw:${s}`)}
          onPress={() => {
            throw new Error("sync-boom");
          }}
          onError={(e) => log(`error:${e instanceof Error ? e.message : String(e)}`)}
        />
        <ToneStatefulButton
          testID="state-reject"
          label="Reject"
          variant="secondary"
          errorLabel="Request failed"
          duration={150}
          onStateChange={(s) => log(`reject:${s}`)}
          onPress={() => Promise.reject(new Error("rejected"))}
          onError={(e) => log(`reject-error:${e instanceof Error ? e.message : String(e)}`)}
        />
        <ToneStatefulButton testID="state-disabled" label="Disabled" disabled onPress={() => log("press:disabled")} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneStatefulButton
          testID="state-publish"
          label="Publish"
          icon="upload"
          loadingLabel="Publishing…"
          successLabel="Published"
          errorLabel="Publish failed"
          successVariant="secondary"
          errorVariant="destructive"
          duration={250}
          onStateChange={(s) => log(`pub:${s}`)}
          onPress={() => wait(180).then(() => {
            throw new Error("publish-failed");
          })}
          onError={(e) => log(`pub-error:${e instanceof Error ? e.message : String(e)}`)}
        />
        <ToneStatefulButton
          testID="state-publish-ok"
          label="Upload"
          loadingLabel="Uploading…"
          successLabel="Uploaded"
          successVariant="secondary"
          duration={250}
          onStateChange={(s) => log(`up:${s}`)}
          onPress={() => wait(150).then(() => "uploaded")}
          onSuccess={(v) => log(`up-success:${String(v)}`)}
        />
        <ToneStatefulButton
          testID="ctl-live"
          label="Controlled"
          loadingLabel="Controlled loading"
          successLabel="Controlled done"
          errorLabel="Controlled error"
          successVariant="secondary"
          errorVariant="destructive"
          state={() => ctlState()}
          onPress={() => log("press:ctl")}
        />
        <Text testID="sync-count">{`sync:${syncCount()}`}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneStatefulButton testID="ctl-idle" label="Idle" state="idle" />
        <ToneStatefulButton testID="ctl-loading" label="Load" state="loading" />
        <ToneStatefulButton testID="ctl-success" label="Success" state="success" successVariant="secondary" />
        <ToneStatefulButton testID="ctl-error" label="Error" state="error" errorVariant="destructive" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <View testID="ctl-set-loading" onPress={() => ctlState.set("loading")}><Text>ctl loading</Text></View>
        <View testID="ctl-set-success" onPress={() => ctlState.set("success")}><Text>ctl success</Text></View>
        <View testID="ctl-set-error" onPress={() => ctlState.set("error")}><Text>ctl error</Text></View>
        <View testID="ctl-set-idle" onPress={() => ctlState.set("idle")}><Text>ctl idle</Text></View>
        <Text testID="events">{events()}</Text>
        <Text testID="ctl-text">{ctlState()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><StatefulButtonFixture /></Window>);
