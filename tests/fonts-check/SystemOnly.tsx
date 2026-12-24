import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import "nsh-tone/fonts/system";
import { toneFontFamily } from "nsh-tone/fonts";

function App() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text testID="sys" style={{ fontFamily: toneFontFamily("system"), fontSize: 15 }}>
        系统CJK-only
      </Text>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
