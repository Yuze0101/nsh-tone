import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneNumberField, toneFontFamily } from "nsh-tone";

function NumberFieldShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneNumberField</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI number field · recessed well · flush −/+ steppers · prefix/suffix · controlsRight · sizes · error
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 210 }}>
          <ToneNumberField testID="shot-nf-tickets" label="Tickets" description="Up to 10 per order" required defaultValue={2} min={1} max={10} />
        </View>
        <View style={{ width: 230 }}>
          <ToneNumberField testID="shot-nf-price" label="Price" prefix="$" suffix="USD" defaultValue={19.95} min={0} max={100} step={0.05} />
        </View>
        <View style={{ width: 200 }}>
          <ToneNumberField testID="shot-nf-temp" label="Temperature" suffix="°C" controlsRight placeholder="Not set" defaultValue={21.5} min={-20} max={40} step={0.5} />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 130 }}>
          <ToneNumberField testID="shot-nf-small" label="Small" size="sm" defaultValue={0} min={0} max={5} />
        </View>
        <View style={{ width: 180 }}>
          <ToneNumberField testID="shot-nf-large" label="Large" size="lg" align="start" prefix="Qty" defaultValue={10} min={0} max={100} step={10} />
        </View>
        <View style={{ width: 200 }}>
          <ToneNumberField testID="shot-nf-invalid" label="Quantity" description="Whole units only" required error="Must be positive" defaultValue={0} min={0} />
        </View>
        <View style={{ width: 130 }}>
          <ToneNumberField testID="shot-nf-locked" label="Locked" disabled defaultValue={5} />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><NumberFieldShot /></Window>);
