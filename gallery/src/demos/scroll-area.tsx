import { signal, Text, View, token } from "nsh";
import { ToneScrollArea, toneFontFamily } from "nsh-tone";

const INBOX = [
  { from: "Ada", text: "Shipped the build, tests are green." },
  { from: "Grace", text: "Review the theme tokens when you can." },
  { from: "Linus", text: "The overlay rail follows the thumb." },
  { from: "Ken", text: "Added the horizontal case to the gallery." },
  { from: "Barbara", text: "Contrast checks pass in light and dark." },
  { from: "Alan", text: "Snap offsets line up with the cards." },
  { from: "Margaret", text: "Reduced motion snaps the bar in and out." },
];

const LOGS = [
  "$ nsh check",
  "✓ No type errors",
  "$ nsh test scroll-area",
  "✓ tokens match light/dark",
  "✓ bar inset 4pt",
  "✓ vertical wheel → rows move",
  "✓ horizontal wheel → cards",
  "✓ scrollbar={false} hides rail",
  "$ tone.mjs audit",
  "0 MUST · 0 SHOULD",
];

const RECENT = ["Design tokens", "Theme schema", "Gallery shell", "Scroll area", "Toolbar", "Toggle group", "Skeleton", "Toaster"];

/**
 * Gallery demo for `scroll-area` (ToneScrollArea): an outline inbox and a
 * subtle build log (vertical), plus a horizontal strip of recent files.
 */
export function ScrollAreaDemo() {
  const inboxY = signal(0);
  const recentX = signal(0);
  return (
    <View testID="demo-scroll-area" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneScrollArea
          testID="demo-scroll-inbox"
          accessibilityLabel="Inbox"
          variant="outline"
          mode="always"
          padding={8}
          style={{ width: 214, height: 150 }}
          onScroll={(e) => inboxY.set(Math.round(e.offset.y))}
        >
          {INBOX.map((m, i) => (
            <View
              testID={`demo-inbox-${i}`}
              style={{
                gap: 1,
                paddingVertical: 5,
                borderBottomWidth: i < INBOX.length - 1 ? 1 : 0,
                borderBottomColor: String(token("tone-rail")),
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: 600, color: String(token("tone-ink")) }}>{m.from}</Text>
              <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{m.text}</Text>
            </View>
          ))}
        </ToneScrollArea>
        <ToneScrollArea
          testID="demo-scroll-log"
          accessibilityLabel="Build log"
          variant="subtle"
          mode="always"
          padding={8}
          style={{ flex: 1, height: 150 }}
        >
          {LOGS.map((line, i) => (
            <Text
              testID={`demo-log-${i}`}
              style={{
                fontSize: 12,
                lineHeight: 18,
                color: String(token(line.startsWith("✓") ? "tone-success-ink" : line.startsWith("$") ? "tone-ink" : "tone-ink-muted")),
                fontFamily: toneFontFamily("system", "mono"),
              }}
            >
              {line}
            </Text>
          ))}
        </ToneScrollArea>
      </View>
      <ToneScrollArea
        testID="demo-scroll-recent"
        accessibilityLabel="Recent files"
        horizontal
        variant="outline"
        mode="always"
        padding={8}
        style={{ height: 96 }}
        onScroll={(e) => recentX.set(Math.round(e.offset.x))}
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          {RECENT.map((name, i) => (
            <View
              testID={`demo-recent-${i}`}
              style={{
                width: 116,
                height: 56,
                borderRadius: 8,
                backgroundColor: String(token("tone-bg-muted")),
                padding: 8,
                gap: 2,
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: 500, color: String(token("tone-ink")) }}>{name}</Text>
              <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Edited ${i + 1}d ago`}</Text>
            </View>
          ))}
        </View>
      </ToneScrollArea>
      <Text testID="demo-scroll-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Inbox ${inboxY()} · Recent ${recentX()}`}
      </Text>
    </View>
  );
}
