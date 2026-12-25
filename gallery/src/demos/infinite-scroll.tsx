import { signal, Text, token, View } from "nsh";
import { Scroll, type ScrollRef } from "nsh";
import { ToneButton, ToneInfiniteScroll } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

const ROW = 44;
const PAGE = 3;
const INITIAL = 8;
const LIMIT = 14;
const VIEWPORT = 220;
const THRESHOLD = 40;

/**
 * Gallery demo for `infinite-scroll` (ToneInfiniteScroll): a bounded feed
 * that auto-loads pages near the bottom, with error toggle and reset.
 */
export function InfiniteScrollDemo() {
  const count = signal(INITIAL);
  const offsetY = signal(0);
  const viewportH = signal(VIEWPORT);
  const error = signal(false);
  const loads = signal(0);
  let scroll: ScrollRef | undefined;

  const loadMore = () => {
    error.set(false);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        count.update((n) => Math.min(LIMIT, n + PAGE));
        loads.update((n) => n + 1);
        resolve();
      }, 360);
    });
  };

  return (
    <View testID="demo-is-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Text testID="demo-is-count" style={{ fontSize: 13, color: muted(), fontVariant: ["tabular-nums"] }}>
          {`${count()} / ${LIMIT} items · ${loads()} loads`}
        </Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton
            testID="demo-is-error"
            variant="secondary"
            size="xs"
            label={error() ? "Clear" : "Error"}
            onPress={() => error.set(!error())}
          />
          <ToneButton
            testID="demo-is-reset"
            variant="ghost"
            size="xs"
            label="Reset"
            onPress={() => {
              error.set(false);
              count.set(INITIAL);
              loads.set(0);
              offsetY.set(0);
              scroll?.scrollTo({ y: 0, animated: false });
            }}
          />
        </View>
      </View>
      <View
        style={{
          height: VIEWPORT,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: surface(),
          overflow: "hidden",
        }}
      >
        <Scroll
          ref={(node: ScrollRef) => {
            scroll = node;
          }}
          testID="demo-is-scroll"
          style={{ width: "100%", height: "100%" }}
          onScroll={(e) => {
            offsetY.set(e.offset.y);
            viewportH.set(e.size.height);
          }}
        >
          <Each of={Array.from({ length: count() }, (_, i) => i)} key={(i) => i}>
            {(i) => (
              <View
                testID={`demo-is-row-${i() + 1}`}
                style={{
                  height: ROW,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                  borderBottomWidth: 1,
                  borderBottomColor: String(token("tone-border-subtle")),
                }}
              >
                <Text style={{ fontSize: 14, color: ink() }}>{`Activity #${i() + 1}`}</Text>
                <Text style={{ fontSize: 13, color: muted() }}>{`${i() + 1}m`}</Text>
              </View>
            )}
          </Each>
          <ToneInfiniteScroll
            testID="demo-is"
            locale="en"
            hasMore={count() < LIMIT}
            error={error() ? "Network error" : false}
            threshold={THRESHOLD}
            scrollOffset={offsetY()}
            viewportHeight={viewportH()}
            onLoadMore={loadMore}
          />
        </Scroll>
      </View>
      <Text testID="demo-is-log" style={{ fontSize: 12, color: muted() }}>
        {error() ? "error latched · retry or clear" : "scroll near the bottom to load more"}
      </Text>
    </View>
  );
}
