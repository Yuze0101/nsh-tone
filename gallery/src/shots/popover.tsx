import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { PopoverDemo } from "../demos/popover";

function PopoverShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>TonePopover</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI popover · anchored card · header/body/footer · close button
        </Text>
      </View>
      <PopoverDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><PopoverShot /></Window>);
