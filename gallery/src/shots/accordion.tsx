import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { AccordionDemo } from "../demos/accordion";

function AccordionShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneAccordion</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI accordion · single + multiple · turning chevron · disabled
        </Text>
      </View>
      <AccordionDemo />
      <AccordionDemo initialValue={["tokens", "motion"]} multiple />
    </View>
  );
}

mount(() => <Window id="main"><AccordionShot /></Window>);
