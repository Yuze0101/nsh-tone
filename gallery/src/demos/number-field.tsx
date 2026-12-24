import { signal, Text, View, token } from "nsh";
import { ToneNumberField } from "nsh-tone";

const show = (value: number | null) => (value === null ? "empty" : String(value));

/**
 * Gallery demo for `number-field` (ToneNumberField): controlled tickets,
 * price with prefix/suffix, right-hand controls column, an inline-error
 * quantity field that clears when stepped up, and a disabled size-sm case.
 */
export function NumberFieldDemo() {
  const tickets = signal<number | null>(2);
  const price = signal<number | null>(19.95);
  const temp = signal<number | null>(null);
  const quantity = signal<number | null>(0);
  return (
    <View testID="demo-number-field" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 142 }}>
          <ToneNumberField
            testID="demo-nf-tickets"
            label="Tickets"
            description="1 to 10"
            required
            value={tickets()}
            min={1}
            max={10}
            step={1}
            onChange={({ value }) => tickets.set(value)}
          />
        </View>
        <View style={{ width: 166 }}>
          <ToneNumberField
            testID="demo-nf-price"
            label="Price"
            prefix="$"
            suffix="USD"
            value={price()}
            min={0}
            max={1000}
            step={0.05}
            onChange={({ value }) => price.set(value)}
          />
        </View>
        <View style={{ width: 140 }}>
          <ToneNumberField
            testID="demo-nf-temp"
            label="Temp"
            suffix="°C"
            controlsRight
            placeholder="Not set"
            min={-20}
            max={40}
            step={0.5}
            onChange={({ value }) => temp.set(value)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 170 }}>
          <ToneNumberField
            testID="demo-nf-quantity"
            label="Quantity"
            description="Whole units only"
            error={(quantity() ?? 0) < 1 ? "Must be at least 1" : undefined}
            value={quantity()}
            min={1}
            step={1}
            onChange={({ value }) => quantity.set(value)}
          />
        </View>
        <View style={{ width: 180 }}>
          <ToneNumberField testID="demo-nf-locked" label="Locked" size="sm" disabled value={3} />
        </View>
      </View>
      <Text testID="demo-nf-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Tickets ${show(tickets())} · Price ${show(price())} · Temp ${show(temp())} · Qty ${show(quantity())}`}
      </Text>
    </View>
  );
}
