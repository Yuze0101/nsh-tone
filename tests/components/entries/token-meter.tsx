import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTokenMeter } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const MAIN_BREAKDOWN = { system: 4200, history: 18400, files: 21000, output: 4600 };
const ZH_BREAKDOWN = { system: 10000, history: 40000, files: 30000, output: 10000 };

function Fixture() {
  const mainTray = signal(0);
  const mainLog = signal<string[]>([]);
  const zhTray = signal(0);
  const zhLog = signal<string[]>([]);

  return (
    <View
      testID="tk-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 20,
        backgroundColor: bg(),
      }}
    >
      <View style={{ width: 560, alignItems: "flex-end", gap: 6 }}>
        <ToneTokenMeter
          testID="tk-main"
          usedTokens={48200}
          maxTokens={128000}
          breakdown={MAIN_BREAKDOWN}
          cacheHitRate={0.78}
          estimatedCostUsd={0.14}
          tokensPerSec={92}
          model="claude-sonnet-4.5"
          align="end"
          locale="en"
          onOpenTray={() => {
            mainTray.set(mainTray() + 1);
            mainLog.set([...mainLog(), `tray:${mainTray()}`]);
          }}
        />
        <Caption testID="tk-main-log">{`tray:${mainTray()} | ${mainLog().join(" ; ") || "none"}`}</Caption>
      </View>

      <View style={{ width: 560, alignItems: "flex-start", gap: 6 }}>
        <ToneTokenMeter
          testID="tk-default"
          usedTokens={48200}
          maxTokens={128000}
          align="start"
          locale="en"
        />
      </View>

      <View style={{ width: 560, alignItems: "flex-end", gap: 6 }}>
        <ToneTokenMeter
          testID="tk-zh"
          usedTokens={90000}
          maxTokens={128000}
          breakdown={ZH_BREAKDOWN}
          cacheHitRate={0.95}
          estimatedCostUsd={0.5}
          tokensPerSec={42}
          model="tone-pro"
          align="end"
          locale="zh-CN"
          onOpenTray={() => {
            zhTray.set(zhTray() + 1);
            zhLog.set([...zhLog(), `tray:${zhTray()}`]);
          }}
        />
        <Caption testID="tk-zh-log">{`tray:${zhTray()} | ${zhLog().join(" ; ") || "none"}`}</Caption>
      </View>

      <View style={{ width: 560, alignItems: "flex-start", gap: 6 }}>
        <ToneTokenMeter
          testID="tk-danger"
          usedTokens={120000}
          maxTokens={128000}
          cacheHitRate={0.5}
          align="start"
          locale="en"
        />
      </View>

      <View style={{ width: 560, alignItems: "flex-start", gap: 6 }}>
        <ToneTokenMeter
          testID="tk-zero"
          usedTokens={0}
          maxTokens={0}
          align="start"
          locale="en"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
