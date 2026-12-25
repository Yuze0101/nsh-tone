import { mount, Text, token, View, type JSX } from "nsh";
import { Window } from "nsh/desktop";
import { ToneInfiniteScroll, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function StateCard(props: { caption: string; children: JSX.Element }) {
  return (
    <View
      style={{
        width: 340,
        gap: 4,
        padding: 6,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: surface(),
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: muted(),
          fontFamily: toneFontFamily("system"),
          paddingHorizontal: 8,
          paddingTop: 2,
        }}
      >
        {props.caption}
      </Text>
      {props.children}
    </View>
  );
}

function InfiniteScrollShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneInfiniteScroll
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI feed sentinel · threshold auto-load · loading · retry · end rail · zh
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StateCard caption="loading · en (controlled)">
          <ToneInfiniteScroll testID="shot-is-loading-en" locale="en" hasMore loading onLoadMore={noop} />
        </StateCard>
        <StateCard caption="loading · zh (controlled)">
          <ToneInfiniteScroll testID="shot-is-loading-zh" locale="zh-CN" hasMore loading onLoadMore={noop} />
        </StateCard>
        <StateCard caption="error · message">
          <ToneInfiniteScroll testID="shot-is-error-msg" locale="en" hasMore error="Network down" onLoadMore={noop} />
        </StateCard>
        <StateCard caption="error · default zh">
          <ToneInfiniteScroll testID="shot-is-error-zh" locale="zh-CN" hasMore error onLoadMore={noop} />
        </StateCard>
        <StateCard caption="end · en">
          <ToneInfiniteScroll testID="shot-is-end-en" locale="en" hasMore={false} onLoadMore={noop} />
        </StateCard>
        <StateCard caption="end · zh">
          <ToneInfiniteScroll testID="shot-is-end-zh" locale="zh-CN" hasMore={false} onLoadMore={noop} />
        </StateCard>
        <StateCard caption="idle · en (paused trigger)">
          <ToneInfiniteScroll testID="shot-is-idle-en" locale="en" hasMore disabled onLoadMore={noop} />
        </StateCard>
        <StateCard caption="idle · zh (paused trigger)">
          <ToneInfiniteScroll testID="shot-is-idle-zh" locale="zh-CN" hasMore disabled onLoadMore={noop} />
        </StateCard>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <InfiniteScrollShot />
  </Window>
));
