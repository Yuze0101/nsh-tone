import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneLocaleSwitcher } from "nsh-tone";

mount(() => (
  <Window id="main">
    <View
      testID="narrow-root"
      style={{ flex: 1, padding: 16, gap: 10, backgroundColor: String(token("tone-bg")), alignItems: "flex-start" }}
    >
      <ToneLocaleSwitcher testID="ls-mobile" defaultValue="en" mobileSheet />
      <Text>narrow locale fixture</Text>
    </View>
  </Window>
));
