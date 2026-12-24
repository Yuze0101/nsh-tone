import { createAnimatedValue, Scroll, signal, Text, token, View, type ScrollRef } from "nsh";
import { ToneToc, type ToneTocItem } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const secondary = () => String(token("tone-ink-secondary"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));

const ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "overview", title: "Overview", depth: 0 },
  { id: "auth", title: "Authentication", depth: 1 },
  { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  { id: "webhooks", title: "Webhooks", depth: 0 },
];

const OFFSETS = [0, 180, 360, 540];

const SECTIONS = [
  {
    id: "overview",
    title: "Overview",
    body: "Base URL, response envelope and idempotency keys across the REST API.",
  },
  {
    id: "auth",
    title: "Authentication",
    body: "Workspace-scoped bearer tokens with rotation windows and IP allowlists.",
  },
  {
    id: "limits",
    title: "Rate Limits",
    body: "Token-bucket quotas per organization with Retry-After backoff hints.",
  },
  {
    id: "webhooks",
    title: "Webhooks",
    body: "Signed HMAC-SHA256 payloads, exponential retries and delivery audits.",
  },
];

/**
 * Gallery demo for `toc` (ToneToc): a reading pane whose Scroll drives
 * ScrollSpy through `scrollY` + `offsets`, a desktop outline beside it and a
 * forced mobile trigger that opens the touch sheet on the same active section.
 */
export function TocDemo() {
  const active = signal("overview");
  const clicks = signal(0);
  const last = signal("none");
  const scrollY = signal(0);
  const scrollRef = signal<ScrollRef | null>(null);
  const animated = createAnimatedValue(0);
  const pick = (id: string) => {
    clicks.set(clicks() + 1);
    last.set(id);
  };
  return (
    <View testID="demo-toc-wrap" style={{ gap: 12, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <Scroll
          testID="demo-toc-content"
          ref={(node: ScrollRef) => scrollRef.set(node)}
          scrollValue={animated}
          scrollEventThrottle={0}
          onScroll={(e) => scrollY.set(e.offset.y)}
          scrollbar={false}
          bounces={false}
          style={{
            width: 244,
            height: 224,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: String(token("tone-bg-subtle")),
          }}
        >
          {SECTIONS.map((section) => (
            <View
              testID={`demo-toc-sec-${section.id}`}
              style={{ height: 180, padding: 12, gap: 6 }}
            >
              <Text style={{ fontSize: 15, fontWeight: 600, color: ink() }}>{section.title}</Text>
              <Text style={{ fontSize: 14, lineHeight: 20, color: secondary() }}>{section.body}</Text>
            </View>
          ))}
        </Scroll>
        <View style={{ width: 192 }}>
          <ToneToc
            testID="demo-toc"
            items={ITEMS}
            offsets={OFFSETS}
            scrollY={scrollY()}
            scrollRef={scrollRef()}
            activeId={active()}
            onActiveChange={active.set}
            onItemClick={(item) => pick(item.id)}
            mobileTrigger={false}
            locale="en"
          />
        </View>
      </View>
      <View style={{ width: 244 }}>
        <ToneToc
          testID="demo-toc-mobile"
          items={ITEMS}
          forceMobileTrigger
          activeId={active()}
          offsets={OFFSETS}
          scrollRef={scrollRef()}
          onActiveChange={active.set}
          onItemClick={(item) => pick(item.id)}
          locale="en"
        />
      </View>
      <Text testID="demo-toc-status" style={{ fontSize: 12, color: muted() }}>
        {`active ${active()} · clicks ${clicks()} · last ${last()}`}
      </Text>
    </View>
  );
}
