import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const stack: ToneMobileNavEntry[] = [
  {
    key: "root",
    title: "Static root",
    render: () => (
      <View testID="nopop-root" style={{ flex: 1, padding: 12 }}>
        <Text>No-pop root</Text>
      </View>
    ),
  },
  {
    key: "detail",
    title: "Static detail",
    render: () => (
      <View testID="nopop-detail" style={{ flex: 1, padding: 12 }}>
        <Text>No-pop detail</Text>
      </View>
    ),
  },
];

mount(() => (
  <Window id="main">
    <View style={{ padding: 20 }}>
      <Text>No-pop fixture</Text>
      <View style={{ width: 300, height: 200, overflow: "hidden" }}>
        <ToneMobileNavStack testID="nopop" stack={stack} />
      </View>
    </View>
  </Window>
));
