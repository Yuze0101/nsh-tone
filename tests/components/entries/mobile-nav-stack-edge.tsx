import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

function EdgeFixture() {
  const depth = signal(2);
  const log = signal("none");
  const stack = (): ToneMobileNavEntry[] => {
    const entries: ToneMobileNavEntry[] = [
      {
        key: "root",
        title: "Root",
        render: () => (
          <View testID="edge-root" style={{ flex: 1, padding: 12 }}>
            <Text>Edge root</Text>
          </View>
        ),
      },
    ];
    if (depth() >= 2) {
      entries.push({
        key: "detail",
        title: "Detail",
        render: () => (
          <View testID="edge-detail" style={{ flex: 1, padding: 12 }}>
            <Text>Edge detail</Text>
          </View>
        ),
      });
    }
    return entries;
  };
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Text testID="edge-log">{log()}</Text>
      <View style={{ width: 300, height: 200, overflow: "hidden" }}>
        <ToneMobileNavStack
          testID="edge-stack"
          stack={stack()}
          edgeSwipeBack={false}
          popThreshold={0.5}
          edgeWidth={36}
          onPop={() => {
            log.set("pop");
            depth.set(Math.max(1, depth() - 1));
          }}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <EdgeFixture />
  </Window>
));
