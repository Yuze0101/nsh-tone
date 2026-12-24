import { signal, Text, View, token } from "nsh";
import {
  ToneButton,
  ToneHoverCard,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
} from "nsh-tone";

/**
 * Gallery demo for `hover-card` (ToneHoverCard): a mention link opening a
 * rich profile preview card — avatar tile, name/role, bio, meta, stats and
 * Follow/Message actions — reporting open/close and action outcomes in the
 * status line.
 */
export function HoverCardDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const following = signal(false);
  const note = signal(props.initialOpen ? "Profile preview open" : "ToneHoverCard · profile preview");

  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>HoverCard 悬浮资料卡</Text>
          <Text
            testID="demo-hover-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {note()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Rest on the mention to preview Mira Chen; move into the card to follow. Escape or leaving closes it.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Assigned to</Text>
          <ToneHoverCard
            testID="demo-hover-card"
            open={open()}
            openDelay={120}
            closeDelay={120}
            width={272}
            onOpenChange={(e) => {
              open.set(e.open);
              note.set(e.open ? "Profile preview open" : e.reason === "cancel" ? "Preview dismissed" : "Preview closed");
            }}
            trigger={
              <View
                testID="demo-hover-trigger"
                role="link"
                style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 }}
              >
                <Text style={{ fontSize: 13, fontWeight: 500, color: String(token("tone-info-ink")) }}>@mira</Text>
              </View>
            }
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: String(token("tone-bg-subtle")),
                  borderWidth: 1,
                  borderColor: String(token("tone-border")),
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 600, color: String(token("tone-ink")) }}>MC</Text>
              </View>
              <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
                <Text style={{ fontSize: 15, fontWeight: 600, color: String(token("tone-ink")) }}>Mira Chen</Text>
                <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Design lead · Platform</Text>
              </View>
            </View>
            <Text style={{ fontSize: 13, lineHeight: 19, color: String(token("tone-ink")) }}>
              Shapes the components teams build on. Ask about motion and type.
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Shanghai · 16:42 local</Text>
              <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
                {`${following() ? "1,205" : "1,204"} Followers`}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <ToneButton
                testID="demo-hover-follow"
                size="sm"
                label={following() ? "Following" : "Follow"}
                onPress={() => {
                  following.set(!following());
                  note.set(following() ? "Following Mira Chen" : "Unfollowed Mira Chen");
                }}
              />
              <ToneButton
                testID="demo-hover-message"
                size="sm"
                variant="secondary"
                label="Message"
                onPress={() => note.set("Message opened")}
              />
            </View>
          </ToneHoverCard>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>· Design lead</Text>
        </View>
      </View>
    </View>
  );
}
