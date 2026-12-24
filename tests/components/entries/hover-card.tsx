import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneHoverCard } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function HoverCardFixture() {
  const slowLog = signal("none");
  const topLog = signal("none");
  const longLog = signal("none");
  const pin = signal(false);
  const pinLog = signal("none");
  const pressed = signal("none");
  const following = signal(false);
  const followCount = signal(0);
  const add = (sig: any, line: string) => sig.set(append(sig(), line));
  const ink = String(token("tone-ink"));
  const muted = String(token("tone-ink-muted"));
  const subtle = String(token("tone-bg-subtle"));
  const border = String(token("tone-border"));
  const accent = String(token("tone-info-ink"));

  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: ink }}>
        Hover card fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <ToneHoverCard
          testID="hc-profile"
          openDelay={90}
          closeDelay={80}
          accessibilityLabel="Mira Chen preview"
          onOpenChange={(e) => add(pressed, `profile:${e.open}:${e.reason}`)}
          trigger={
            <View
              testID="hc-profile-trigger"
              role="link"
              onPress={() => add(pressed, "press")}
              style={{ paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: "transparent" }}
            >
              <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-info-ink")) }}>@mira</Text>
            </View>
          }
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              testID="hc-avatar"
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: String(token("tone-bg-subtle")), borderWidth: 1, borderColor: String(token("tone-border")), alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 13, fontWeight: 600, color: String(token("tone-ink")) }}>MC</Text>
            </View>
            <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
              <Text testID="hc-name" style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>
                Mira Chen
              </Text>
              <Text testID="hc-role" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
                Design lead · Platform
              </Text>
            </View>
          </View>
          <Text testID="hc-bio" style={{ fontSize: 13, lineHeight: 19, color: String(token("tone-ink")) }}>
            Shapes the components teams build on. Ask about motion and type.
          </Text>
          <Text testID="hc-meta" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
            Shanghai · 16:42 local
          </Text>
          <View testID="hc-stats" style={{ flexDirection: "row", gap: 14 }}>
            <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>12 Projects</Text>
            <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>248 Reviews</Text>
            <Text testID="hc-followers" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`${1204 + (following() ? 1 : 0)} Followers`}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <ToneButton
              testID="hc-follow"
              size="sm"
              label={following() ? "Following" : "Follow"}
              onPress={() => {
                following.set(!following());
                followCount.set(followCount() + 1);
                add(pressed, following() ? "followed" : "unfollowed");
              }}
            />
            <ToneButton
              testID="hc-message"
              size="sm"
              variant="secondary"
              label="Message"
              onPress={() => add(pressed, "message")}
            />
          </View>
        </ToneHoverCard>

        <ToneHoverCard
          testID="hc-slow"
          openDelay={280}
          closeDelay={180}
          width={220}
          onOpenChange={(e) => add(slowLog, `${e.open}:${e.reason}`)}
          trigger={
            <View testID="hc-slow-trigger" role="link" style={{ paddingHorizontal: 4, paddingVertical: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-info-ink")) }}>@slow</Text>
            </View>
          }
        >
          <Text testID="hc-slow-text" style={{ fontSize: 13, color: String(token("tone-ink")) }}>
            Slow preview
          </Text>
        </ToneHoverCard>

        <ToneHoverCard
          testID="hc-long"
          openDelay={80}
          closeDelay={80}
          maxHeight={160}
          onOpenChange={(e) => add(longLog, `${e.open}:${e.reason}`)}
          trigger={
            <View testID="hc-long-trigger" role="link" style={{ paddingHorizontal: 4, paddingVertical: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-info-ink")) }}>@long</Text>
            </View>
          }
        >
          <View style={{ gap: 8 }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <Text testID={`hc-row-${i + 1}`} style={{ fontSize: 13, color: String(token("tone-ink")) }}>{`Long row ${i + 1}`}</Text>
            ))}
          </View>
        </ToneHoverCard>

        <ToneHoverCard
          testID="hc-pin"
          open={pin()}
          openDelay={80}
          closeDelay={80}
          width={220}
          scrollable={false}
          onOpenChange={(e) => {
            add(pinLog, `${e.open}:${e.reason}`);
            pin.set(e.open);
          }}
          trigger={
            <View testID="hc-pin-trigger" role="button" onPress={() => pin.set(!pin())} style={{ paddingHorizontal: 4, paddingVertical: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-info-ink")) }}>@pin</Text>
            </View>
          }
        >
          <View style={{ gap: 8 }}>
            <Text testID="hc-pin-text" style={{ fontSize: 13, color: String(token("tone-ink")) }}>
              Pinned preview
            </Text>
            <ToneButton
              testID="hc-pin-close"
              size="sm"
              variant="secondary"
              label="Close preview"
              onPress={() => {
                pin.set(false);
                add(pinLog, "app-close");
              }}
            />
          </View>
        </ToneHoverCard>

        <ToneButton
          testID="hc-pin-toggle"
          size="sm"
          variant="secondary"
          label={pin() ? "Unpin" : "Pin"}
          onPress={() => {
            pin.set(!pin());
            add(pinLog, `toggle:${pin()}`);
          }}
        />
        <ToneButton
          testID="hc-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <Text testID="hc-log">{`events:${pressed()}`}</Text>
      <Text testID="hc-slow-log">{`slow:${slowLog()}`}</Text>
      <Text testID="hc-long-log">{`long:${longLog()}`}</Text>
      <Text testID="hc-pin-log">{`pin:${pinLog()}`}</Text>
      <Text testID="hc-follow-count">{`follows:${followCount()}`}</Text>

      <View style={{ flex: 1 }} />

      <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 18 }}>
        <ToneHoverCard
          testID="hc-top"
          openDelay={80}
          closeDelay={80}
          placement="top"
          align="end"
          offset={10}
          width={220}
          onOpenChange={(e) => add(topLog, `${e.open}:${e.reason}`)}
          trigger={
            <View testID="hc-top-trigger" role="link" style={{ paddingHorizontal: 4, paddingVertical: 2 }}>
              <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-info-ink")) }}>@top</Text>
            </View>
          }
        >
          <Text testID="hc-top-text" style={{ fontSize: 13, color: String(token("tone-ink")) }}>
            Top preview
          </Text>
        </ToneHoverCard>
        <Text testID="hc-top-log">{`top:${topLog()}`}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><HoverCardFixture /></Window>);
