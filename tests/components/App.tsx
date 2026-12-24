import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, toneFontFamily } from "nsh-tone";

function App() {
  return (
    <View style={{ flex: 1, padding: 20, gap: 10 }}>
      <ToneButton label="Save" onPress={() => {}} />
      <Text style={{ fontFamily: toneFontFamily("system") }}>NSH Tone components</Text>
    </View>
  );
}

mount(() => <Window id="main"><App /></Window>);
