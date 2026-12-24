import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const single: ToneMobileNavEntry[] = [
  {
    key: "only",
    title: "Only",
    render: () => (
      <View testID="variant-single-content" style={{ flex: 1, padding: 12 }}>
        <Text>Single page</Text>
      </View>
    ),
  },
];

function VariantsFixture() {
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Text>Mobile nav variants</Text>
      <View testID="variant-empty-frame" style={{ width: 300, height: 80, overflow: "hidden" }}>
        <ToneMobileNavStack testID="variant-empty" stack={[]} />
      </View>
      <View testID="variant-zh-frame" style={{ width: 300, height: 160, overflow: "hidden" }}>
        <ToneMobileNavStack testID="variant-zh" stack={single} locale="zh-CN" />
      </View>
      <View testID="variant-full-frame" style={{ width: 300, height: 100, overflow: "hidden" }}>
        <ToneMobileNavStack testID="variant-full" stack={single} contained={false} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <VariantsFixture />
  </Window>
));
