import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDrawer } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function DrawerFixture() {
  const share = signal(false);
  const long = signal(false);
  const stat = signal(false);
  const detents = signal(false);
  const guarded = signal(false);
  const swipe = signal(false);
  const bare = signal(false);
  const defaultLog = signal("none");
  const shareLog = signal("none");
  const detent = signal("none");
  const guardedLog = signal("none");
  const swipeLog = signal("none");
  const bareLog = signal("none");
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const muted = { fontSize: 13, color: String(token("tone-ink-muted")) };

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 8, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Drawer fixtures</Text>
      <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
        <ToneButton testID="dr-open-share" size="sm" label="Open share" onPress={() => share.set(true)} />
        <ToneButton testID="dr-open-long" size="sm" label="Open long" onPress={() => long.set(true)} />
        <ToneButton testID="dr-open-static" size="sm" label="Open static" onPress={() => stat.set(true)} />
        <ToneButton testID="dr-open-detents" size="sm" label="Open detents" onPress={() => detents.set(true)} />
        <ToneButton testID="dr-open-guarded" size="sm" label="Open guarded" onPress={() => guarded.set(true)} />
        <ToneButton testID="dr-open-swipe" size="sm" label="Open swipe" onPress={() => swipe.set(true)} />
        <ToneButton testID="dr-open-bare" size="sm" label="Open bare" onPress={() => bare.set(true)} />
        <ToneButton testID="dr-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")} />
      </View>
      <Text testID="dr-default-log">{`default:${defaultLog()}`}</Text>
      <Text testID="dr-share-log">{`share:${shareLog()}`}</Text>
      <Text testID="dr-detent">{`detent:${detent()}`}</Text>
      <Text testID="dr-guarded-log">{`guarded:${guardedLog()}`}</Text>
      <Text testID="dr-swipe-log">{`swipe:${swipeLog()}`}</Text>
      <Text testID="dr-bare-log">{`bare:${bareLog()}`}</Text>

      <ToneDrawer
        testID="dr-default"
        defaultOpen
        title="Welcome drawer"
        description="Uncontrolled bottom drawer"
        onOpenChange={(e) => add(defaultLog, `open:${e.open}:${e.reason}`)}
        footer={
          <ToneButton
            testID="dr-default-ok"
            label="Got it"
            onPress={() => {
              add(defaultLog, "got it");
            }}
          />
        }
      >
        <Text>Start from the bottom drawer</Text>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-share"
        open={share()}
        title="Share note"
        description="Choose how to send it"
        icon="send"
        onCancel={() => add(shareLog, "cancel")}
        onOpenChange={(e) => {
          add(shareLog, `open:${e.open}:${e.reason}`);
          share.set(e.open);
        }}
        footer={
          <>
            <ToneButton
              testID="dr-share-cancel"
              variant="ghost"
              label="Cancel"
              onPress={() => {
                share.set(false);
                add(shareLog, "cancelled");
              }}
            />
            <ToneButton
              testID="dr-share-send"
              label="Share"
              onPress={() => {
                share.set(false);
                add(shareLog, "sent");
              }}
            />
          </>
        }
      >
        <View style={{ gap: 8 }}>
          <Text>Ada Lovelace</Text>
          <Text style={muted}>Share link expires in 24 hours.</Text>
        </View>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-long"
        open={long()}
        maxHeight={300}
        title="Activity"
        description="Long drawer body"
        onOpenChange={(e) => long.set(e.open)}
        footer={
          <ToneButton testID="dr-long-done" label="Done" onPress={() => long.set(false)} />
        }
      >
        <View style={{ gap: 8 }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <Text>{`Activity entry ${i + 1}`}</Text>
          ))}
        </View>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-static"
        open={stat()}
        maxHeight={260}
        scrollable={false}
        title="Static body"
        description="Children are not wrapped in a scroll viewport"
        onOpenChange={(e) => stat.set(e.open)}
        footer={
          <ToneButton testID="dr-static-done" label="Done" onPress={() => stat.set(false)} />
        }
      >
        <Text>Static body content</Text>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-detents"
        open={detents()}
        title="Snap drawer"
        description="Drag or press the handle"
        detents={["medium", "large"]}
        defaultDetent="medium"
        grabberLabel="Resize drawer"
        onDetentChange={(e) => detent.set(typeof e.detent === "string" ? e.detent : JSON.stringify(e.detent))}
        onOpenChange={(e) => detents.set(e.open)}
        footer={
          <ToneButton testID="dr-detents-done" label="Done" onPress={() => detents.set(false)} />
        }
      >
        <Text>Half and tall rest heights</Text>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-guarded"
        open={guarded()}
        closeOnEscape={false}
        closeOnBackdropPress={false}
        title="Guarded drawer"
        description="Escape and backdrop are off"
        onCancel={() => add(guardedLog, "cancel")}
        onOpenChange={(e) => {
          add(guardedLog, `open:${e.open}:${e.reason}`);
          guarded.set(e.open);
        }}
      >
        <Text>Cannot escape or press the backdrop</Text>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-swipe"
        open={swipe()}
        title="Swipe drawer"
        description="Drag down to dismiss"
        onCancel={() => add(swipeLog, "cancel")}
        onOpenChange={(e) => {
          add(swipeLog, `open:${e.open}:${e.reason}`);
          swipe.set(e.open);
        }}
      >
        <Text>Drag the handle down</Text>
      </ToneDrawer>

      <ToneDrawer
        testID="dr-bare"
        open={bare()}
        showClose={false}
        showGrabber={false}
        onOpenChange={(e) => {
          add(bareLog, `open:${e.open}:${e.reason}`);
          bare.set(e.open);
        }}
        footer={
          <ToneButton
            testID="dr-bare-done"
            label="Done"
            onPress={() => {
              add(bareLog, "done");
              bare.set(false);
            }}
          />
        }
      >
        <Text>Quick actions</Text>
      </ToneDrawer>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DrawerFixture />
  </Window>
));
