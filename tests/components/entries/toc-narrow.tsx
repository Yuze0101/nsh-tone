import { mount, signal, Text, View, token, type ScrollRef } from "nsh";
import { Scroll } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToc, type ToneTocItem } from "nsh-tone";

const ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "overview", title: "Overview", depth: 0 },
  { id: "auth", title: "Authentication", depth: 1, badge: "v2" },
  { id: "limits", title: "Rate Limits", depth: 1 },
  { id: "webhooks", title: "Event callbacks and signatures", depth: 0 },
];

const OFFSETS = [72, 672, 1272, 1872];

function TocNarrowFixture() {
  const active = signal("overview");
  const log = signal("none");
  const muted = () => String(token("tone-ink-muted"));
  const pageScroll = signal<ScrollRef | null>(null);
  const scrollY = signal(0);
  return (
    <View testID="narrow-root" style={{ flex: 1, backgroundColor: String(token("tone-bg")) }}>
      <Scroll
        testID="toc-narrow-page"
        ref={(node: ScrollRef) => {
          pageScroll.set(node);
        }}
        scrollEventThrottle={0}
        onScroll={(e) => scrollY.set(e.offset.y)}
        scrollbar={false}
        bounces={false}
        style={{ flex: 1 }}
      >
        <View style={{ padding: 16, gap: 12 }}>
          <ToneToc
            testID="toc-narrow"
            items={ITEMS}
            offsets={OFFSETS}
            scrollY={scrollY()}
            scrollRef={pageScroll()}
            onActiveChange={(id) => {
              active.set(id);
              log.set(`active ${id}`);
            }}
            onItemClick={(item) => log.set(`click ${item.id}`)}
          />
          <View style={{ height: 2400, gap: 0 }}>
            <View testID="toc-narrow-sec-0" style={{ height: 600, padding: 12, backgroundColor: String(token("tone-bg-subtle")) }}>
              <Text style={{ fontSize: 16, color: String(token("tone-ink")) }}>Overview</Text>
            </View>
            <View testID="toc-narrow-sec-1" style={{ height: 600, padding: 12, backgroundColor: String(token("tone-bg-surface")) }}>
              <Text style={{ fontSize: 16, color: String(token("tone-ink")) }}>Authentication</Text>
            </View>
            <View testID="toc-narrow-sec-2" style={{ height: 600, padding: 12, backgroundColor: String(token("tone-bg-subtle")) }}>
              <Text style={{ fontSize: 16, color: String(token("tone-ink")) }}>Rate Limits</Text>
            </View>
            <View testID="toc-narrow-sec-3" style={{ height: 600, padding: 12, backgroundColor: String(token("tone-bg-surface")) }}>
              <Text style={{ fontSize: 16, color: String(token("tone-ink")) }}>Webhooks</Text>
            </View>
          </View>
          <ToneToc
            testID="toc-narrow-plain"
            items={[
              { id: "alpha", title: "Alpha", depth: 0 },
              { id: "beta", title: "Beta", depth: 1 },
            ]}
            mobileTrigger={false}
          />
          <Text testID="toc-narrow-status" style={{ fontSize: 12, color: muted() }}>{`y ${scrollY()} · active ${active()} · ${log()}`}</Text>
        </View>
      </Scroll>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TocNarrowFixture />
  </Window>
));
