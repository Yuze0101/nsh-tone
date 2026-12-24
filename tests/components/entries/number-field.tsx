import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneNumberField } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

const show = (value: number | null) => (value === null ? "null" : String(value));

function NumberFieldFixture() {
  const tickets = signal<number | null>(2);
  const price = signal<number | null>(19.95);
  const lg = signal<number | null>(10);
  const qty = signal<number | null>(0);
  const qtyError = signal<string | boolean | null>("Must be positive");
  const changes = signal("none");
  const submits = signal("none");
  const events = signal("none");
  const addChange = (entry: string) => changes.set(append(changes() ?? "none", entry));
  const addSubmit = (entry: string) => submits.set(append(submits() ?? "none", entry));
  const addEvent = (entry: string) => events.set(append(events() ?? "none", entry));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text>Number field fixtures</Text>
        <ToneButton
          testID="nf-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton testID="nf-set-42" label="Set 42" size="sm" variant="secondary" onPress={() => tickets.set(42)} />
        <ToneButton testID="nf-set-null" label="Set null" size="sm" variant="secondary" onPress={() => tickets.set(null)} />
        <ToneButton testID="nf-set-price" label="Set price 5.5" size="sm" variant="secondary" onPress={() => price.set(5.5)} />
        <ToneButton testID="nf-clear-error" label="Clear error" size="sm" variant="secondary" onPress={() => qtyError.set(null)} />
        <ToneButton testID="nf-flag-error" label="Flag error" size="sm" variant="secondary" onPress={() => qtyError.set(true)} />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 220 }}>
          <ToneNumberField
            testID="nf-basic"
            label="Tickets"
            description="Up to 10 per order"
            required
            value={tickets()}
            min={1}
            max={10}
            step={1}
            onChange={({ value }) => {
              tickets.set(value);
              addChange(`basic:${show(value)}`);
            }}
            onSubmit={({ value }) => addSubmit(`basic:${show(value)}`)}
            onFocus={() => addEvent("basic:focus")}
            onBlur={() => addEvent("basic:blur")}
          />
        </View>
        <View style={{ width: 260 }}>
          <ToneNumberField
            testID="nf-price"
            label="Price"
            prefix="$"
            suffix="USD"
            value={price()}
            min={0}
            max={100}
            step={0.05}
            onChange={({ value }) => {
              price.set(value);
              addChange(`price:${show(value)}`);
            }}
            onSubmit={({ value }) => addSubmit(`price:${show(value)}`)}
          />
        </View>
        <View style={{ width: 220 }}>
          <ToneNumberField
            testID="nf-right"
            label="Temperature"
            suffix="°C"
            controlsRight
            placeholder="Not set"
            min={-20}
            max={40}
            step={0.5}
            onChange={({ value }) => addChange(`right:${show(value)}`)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 160 }}>
          <ToneNumberField
            testID="nf-sm"
            label="Small"
            size="sm"
            defaultValue={0}
            min={0}
            max={5}
            onChange={({ value }) => addChange(`sm:${show(value)}`)}
          />
        </View>
        <View style={{ width: 200 }}>
          <ToneNumberField
            testID="nf-lg"
            label="Large"
            size="lg"
            align="start"
            prefix="Qty"
            value={lg()}
            min={0}
            max={100}
            step={10}
            onChange={({ value }) => {
              lg.set(value);
              addChange(`lg:${show(value)}`);
            }}
          />
        </View>
        <View style={{ width: 180 }}>
          <ToneNumberField testID="nf-disabled" label="Disabled" disabled value={5} />
        </View>
        <View style={{ width: 180 }}>
          <ToneNumberField testID="nf-readonly" label="Locked" readonly defaultValue={7} />
        </View>
        <View style={{ width: 170 }}>
          <ToneNumberField
            testID="nf-free"
            label="Free"
            suffix="kg"
            defaultValue={1}
            step={0.5}
            onChange={({ value }) => addChange(`free:${show(value)}`)}
            onSubmit={({ value }) => addSubmit(`free:${show(value)}`)}
          />
        </View>
        <View style={{ width: 220 }}>
          <ToneNumberField
            testID="nf-invalid"
            label="Quantity"
            description="Whole units only"
            required
            error={qtyError()}
            value={qty()}
            min={0}
            step={1}
            onChange={({ value }) => {
              qty.set(value);
              addChange(`qty:${show(value)}`);
            }}
          />
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="nf-values">{`tickets:${show(tickets())} price:${show(price())} lg:${show(lg())} qty:${show(qty())}`}</Text>
        <Text testID="nf-changes">{changes()}</Text>
        <Text testID="nf-submits">{submits()}</Text>
        <Text testID="nf-events">{events()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><NumberFieldFixture /></Window>);
