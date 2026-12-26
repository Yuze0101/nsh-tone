import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneInlineReview,
  type ToneInlineReviewStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

const ORIGINAL = "maxRetries: 1, timeoutMs: 2000, keepAlive: false";
const PROPOSED = "maxRetries: 3, timeoutMs: 5000, keepAlive: true";
const RATIONALE_EN = "Keep-alive with bounded retries removes 92% of connection spikes.";
const RATIONALE_ZH = "开启长连接与指数退避，可减少 92% 的瞬时连接抖动。";

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

function ControlledReview() {
  const status = signal<ToneInlineReviewStatus>("pending");
  const log = signal<string[]>([]);
  return (
    <View testID="ir-ctl-wrap" style={{ gap: 6 }}>
      <ToneInlineReview
        testID="ir-ctl"
        original={ORIGINAL}
        proposed={PROPOSED}
        confidence={0.96}
        source={{ label: "client-pool.ts:42", href: "https://example.com/client-pool" }}
        status={status()}
        locale="en"
        rationale={RATIONALE_EN}
        onStatusChange={(next) => {
          status.set(next);
          log.set([...log(), `status:${next}`]);
        }}
        onAccept={(proposed) => log.set([...log(), `accept:${proposed}`])}
        onRevert={(original) => log.set([...log(), `revert:${original}`])}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton
          testID="ir-ctl-reset"
          size="xs"
          variant="secondary"
          label="Reset"
          onPress={() => {
            status.set("pending");
            log.set([]);
          }}
        />
      </View>
      <Caption testID="ir-ctl-log">{`${status()} | ${log().join(" ; ") || "none"}`}</Caption>
    </View>
  );
}

function Fixture() {
  return (
    <View
      testID="ir-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 16,
        backgroundColor: bg(),
      }}
    >
      <ToneInlineReview
        testID="ir-main"
        original={ORIGINAL}
        proposed={PROPOSED}
        confidence={0.86}
        source={{ label: "client-pool.ts:42" }}
        locale="en"
        rationale={RATIONALE_EN}
      />
      <ControlledReview />
      <ToneInlineReview
        testID="ir-compact"
        original="pageCap: 50"
        proposed="pageCap: 100"
        confidence={0.55}
        source={{ label: "unsafe-source", href: "javascript:alert(1)" }}
        defaultStatus="accepted"
        compact
        locale="en"
        rationale={
          <View testID="ir-compact-rationale-node" style={{ flexDirection: "row" }}>
            <Text testID="ir-compact-rationale-text" style={{ fontSize: 14, color: muted() }}>
              Caps pages to keep responses fast.
            </Text>
          </View>
        }
      />
      <ToneInlineReview
        testID="ir-zh"
        original={ORIGINAL}
        proposed={PROPOSED}
        confidence={0.7}
        source={{ label: "client-pool.ts:42" }}
        locale="zh-CN"
        rationale={RATIONALE_ZH}
      />
      <ToneInlineReview
        testID="ir-unc"
        original="timeoutMs: 2000"
        proposed="timeoutMs: 5000"
        locale="en"
      />
      <ToneInlineReview
        testID="ir-equal"
        original="keepAlive: true"
        proposed="keepAlive: true"
        locale="en"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
