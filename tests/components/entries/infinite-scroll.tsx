import { mount, signal, Text, token, View } from "nsh";
import { Scroll } from "nsh";
import { Window } from "nsh/desktop";
import { ToneInfiniteScroll } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

const ROW_HEIGHT = 48;
const PAGE = 4;
const INITIAL = 9;
const VIEWPORT = 220;

function Row(props: { index: number }) {
  return (
    <View
      testID={`is-row-${props.index}`}
      style={{
        height: ROW_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: String(token("tone-border-subtle")),
      }}
    >
      <Text style={{ fontSize: 14, color: ink() }}>{`Feed item #${props.index + 1}`}</Text>
      <Text style={{ fontSize: 13, color: muted() }}>{`${props.index + 1}m`}</Text>
    </View>
  );
}

function InfiniteScrollFixture() {
  const count = signal(INITIAL);
  const offsetY = signal(0);
  const viewportH = signal(VIEWPORT);
  const events = signal<ReadonlyArray<string>>([]);
  const failMode = signal<"none" | "message" | "generic">("none");
  const externalError = signal<boolean | string>(false);
  const controlledLoading = signal(false);
  const disabled = signal(false);
  const customLoading = signal(true);
  let page = 0;
  const push = (message: string) => events.set([...events(), message]);
  const limit = 25;

  const loadMore = () => {
    if (externalError() !== false) externalError.set(false);
    page += 1;
    push(`start:${page}`);
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        const mode = failMode();
        if (mode === "message") {
          failMode.set("none");
          push(`reject:Network down`);
          reject(new Error("Network down"));
          return;
        }
        if (mode === "generic") {
          failMode.set("none");
          push(`reject:generic`);
          reject("plain failure");
          return;
        }
        count.update((n) => Math.min(limit, n + PAGE));
        push(`done:${count()}`);
        resolve();
      }, 400);
    });
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 360, gap: 6 }}>
          <Text testID="is-count" style={{ fontSize: 12, color: muted() }}>
            {`${count()} / ${limit}`}
          </Text>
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
              testID="is-main-scroll"
              style={{ width: "100%", height: "100%" }}
              onScroll={(e) => {
                offsetY.set(e.offset.y);
                viewportH.set(e.size.height);
              }}
            >
              <Each of={Array.from({ length: count() }, (_, i) => i)} key={(i) => i}>
                {(i) => <Row index={i()} />}
              </Each>
              <ToneInfiniteScroll
                testID="is-main"
                hasMore={count() < limit}
                disabled={disabled()}
                loading={controlledLoading() ? true : undefined}
                error={externalError()}
                scrollOffset={offsetY()}
                viewportHeight={viewportH()}
                onLoadMore={loadMore}
              />
            </Scroll>
          </View>
          <Text testID="is-log" style={{ fontSize: 12, color: muted() }}>
            {events().join(" · ")}
          </Text>
        </View>
        <View style={{ width: 360, gap: 12 }}>
          <View style={{ borderWidth: 1, borderColor: border(), borderRadius: 12 }}>
            <ToneInfiniteScroll
              testID="is-zh"
              locale="zh-CN"
              hasMore={false}
              onLoadMore={() => {}}
            />
          </View>
          <View style={{ borderWidth: 1, borderColor: border(), borderRadius: 12 }}>
            <ToneInfiniteScroll
              testID="is-custom"
              hasMore
              loading={customLoading()}
              loadingLabel="Fetching more…"
              onLoadMore={() => {}}
            />
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <View
              testID="is-ctl-msg"
              role="button"
              onPress={() => failMode.set("message")}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Fail message</Text>
            </View>
            <View
              testID="is-ctl-generic"
              role="button"
              onPress={() => failMode.set("generic")}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Fail generic</Text>
            </View>
            <View
              testID="is-ctl-ext-str"
              role="button"
              onPress={() => externalError.set("Sync failed")}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Ext string</Text>
            </View>
            <View
              testID="is-ctl-ext-bool"
              role="button"
              onPress={() => externalError.set(true)}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Ext bool</Text>
            </View>
            <View
              testID="is-ctl-loading"
              role="button"
              onPress={() => controlledLoading.set(!controlledLoading())}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Toggle loading</Text>
            </View>
            <View
              testID="is-ctl-disabled"
              role="button"
              onPress={() => disabled.set(!disabled())}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Toggle disabled</Text>
            </View>
            <View
              testID="is-ctl-end"
              role="button"
              onPress={() => count.set(limit)}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>End feed</Text>
            </View>
            <View
              testID="is-ctl-reset"
              role="button"
              onPress={() => {
                count.set(INITIAL);
                page = 0;
                failMode.set("none");
                externalError.set(false);
                controlledLoading.set(false);
                disabled.set(false);
              }}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: border(), borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, color: ink() }}>Reset</Text>
            </View>
          </View>
          <Text testID="is-flags" style={{ fontSize: 12, color: muted() }}>
            {`fail:${failMode()} · ext:${String(externalError())} · loading:${String(controlledLoading())} · disabled:${String(disabled())}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <InfiniteScrollFixture />
  </Window>
));
