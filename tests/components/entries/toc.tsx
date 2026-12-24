import { createAnimatedValue, mount, signal, Text, View, token, colorScheme, setColorScheme, type ScrollRef } from "nsh";
import { Scroll } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneToc, type ToneTocItem } from "nsh-tone";

const ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "overview", title: "Overview", depth: 0 },
  { id: "auth", title: "Authentication", depth: 1 },
  { id: "limits", title: "Rate Limits", depth: 1, badge: "v2" },
  { id: "webhooks", title: "Webhooks", depth: 0 },
];

const OFFSETS = [0, 300, 620, 940];

const LEVEL_ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "one", title: "Install", level: 3 },
  { id: "two", title: "Configure", level: 4 },
  { id: "three", title: "Tokens", level: 5, badge: "new" },
  { id: "four", title: "Deploy", level: 3 },
];

const MIXED_ITEMS: ReadonlyArray<ToneTocItem> = [
  { id: "alpha", title: "Alpha", depth: 0 },
  { id: "beta", title: "Beta", level: 3 },
  { id: "gamma", title: "Gamma", level: 4 },
  { id: "delta", title: "Delta", depth: 3, level: 4 },
];

function Section(props: { testID: string; height: number; title: string }) {
  return (
    <View
      testID={props.testID}
      style={{
        height: props.height,
        padding: 16,
        borderBottomWidth: 1,
        borderColor: String(token("tone-border")),
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: 600, color: String(token("tone-ink")) }}>{props.title}</Text>
    </View>
  );
}

function TocFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const scrollValue = createAnimatedValue(0);
  const contentScroll = signal<ScrollRef | null>(null);
  const scrollY = signal(0);
  const activeLog = signal("none");
  const clickLog = signal("none");
  const basicActive = signal("overview");
  const controlled = signal("overview");
  const controlledLog = signal("none");
  const controlledAsk = signal("none");
  const mobileActive = signal("overview");
  const mobileLog = signal("none");
  const simpleLog = signal("none");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">TOC fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 200 }}>
          <ToneToc
            testID="toc-basic"
            items={ITEMS}
            offsets={OFFSETS}
            scrollY={scrollY()}
            scrollRef={contentScroll()}
            onActiveChange={(id) => {
              basicActive.set(id);
              activeLog.set(`active ${id}`);
            }}
            onItemClick={(item) => clickLog.set(`click ${item.id} ${item.title}`)}
          />
        </View>
        <View style={{ width: 200 }}>
          <ToneToc
            testID="toc-controlled"
            items={ITEMS}
            activeId={controlled()}
            onActiveChange={(id) => controlledAsk.set(`ask ${id}`)}
            onItemClick={(item) => controlledLog.set(`pick ${item.id}`)}
          />
          <View
            testID="toc-ctrl-set-limits"
            role="button"
            focusable
            onPress={() => controlled.set("limits")}
            style={{ padding: 6, alignSelf: "flex-start" }}
          >
            <Text>set limits</Text>
          </View>
        </View>
        <View style={{ width: 200 }}>
          <ToneToc
            testID="toc-levels"
            items={LEVEL_ITEMS}
            onActiveChange={(id) => simpleLog.set(`levels ${id}`)}
          />
        </View>
        <View style={{ width: 200 }}>
          <ToneToc
            testID="toc-mixed"
            items={MIXED_ITEMS}
            title={null}
            ariaLabel="Section map"
            onItemClick={(item) => simpleLog.set(`mixed ${item.id}`)}
          />
        </View>
      </View>

      <Text testID="toc-basic-status" style={{ fontSize: 12, color: muted() }}>
        {`y ${scrollY()} · active ${basicActive()} · ${activeLog()} · ${clickLog()}`}
      </Text>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <Scroll
          testID="toc-content-scroll"
          ref={(node: ScrollRef) => {
            contentScroll.set(node);
          }}
          scrollValue={scrollValue}
          scrollEventThrottle={0}
          onScroll={(e) => scrollY.set(e.offset.y)}
          scrollbar={false}
          bounces={false}
          style={{
            height: 240,
            width: 360,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            borderRadius: 10,
          }}
        >
          <View testID="toc-content-body">
            <Section testID="toc-sec-overview" height={300} title="Overview" />
            <Section testID="toc-sec-auth" height={320} title="Authentication" />
            <Section testID="toc-sec-limits" height={320} title="Rate Limits" />
            <Section testID="toc-sec-webhooks" height={260} title="Webhooks" />
          </View>
        </Scroll>
        <View style={{ width: 220 }}>
          <ToneToc
            testID="toc-mobile"
            items={ITEMS}
            forceMobileTrigger
            onActiveChange={(id) => {
              mobileActive.set(id);
              mobileLog.set(`active ${id}`);
            }}
            onItemClick={(item) => mobileLog.set(`click ${item.id}`)}
          />
        </View>
        <View style={{ width: 220 }}>
          <ToneToc
            testID="toc-zh"
            items={[
              { id: "overview", title: "快速概览", badge: "v2" },
              { id: "auth", title: "身份认证", depth: 1 },
              { id: "webhooks", title: "事件回调", depth: 1 },
            ]}
            locale="zh-CN"
          />
          <View style={{ height: 12 }} />
          <ToneToc
            testID="toc-zh-mobile"
            items={[
              { id: "overview", title: "快速概览", badge: "v2" },
              { id: "auth", title: "身份认证", depth: 1 },
            ]}
            locale="zh-CN"
            forceMobileTrigger
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <ToneButton
          testID="toc-empty-wrap-button"
          size="xs"
          variant="secondary"
          label="noop"
          onPress={() => simpleLog.set("noop")}
        />
        <View style={{ width: 160 }}>
          <ToneToc testID="toc-empty" items={[]} title={null} />
        </View>
        <Text testID="toc-simple-log" style={{ fontSize: 12, color: muted() }}>{`simple ${simpleLog()}`}</Text>
        <View style={{ width: 200 }}>
          <ToneToc testID="toc-rtl" items={ITEMS} locale="ar" title="محتويات" />
        </View>
        <Text testID="toc-controlled-log" style={{ fontSize: 12, color: muted() }}>{`controlled ${controlledLog()} · ${controlledAsk()}`}</Text>
        <Text testID="toc-mobile-status" style={{ fontSize: 12, color: muted() }}>{`mobile ${mobileActive()} · ${mobileLog()}`}</Text>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TocFixture />
  </Window>
));
