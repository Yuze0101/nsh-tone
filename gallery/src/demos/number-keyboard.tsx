import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneNumberKeyboard, type ToneNumberKeyboardMode } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

const MAX_LEN = 6;

/**
 * Gallery demo for `number-keyboard` (ToneNumberKeyboard): an inline PIN pad
 * with default/sidebar modes, shuffle toggle, masked input readout and
 * confirm/close feedback.
 */
export function NumberKeyboardDemo() {
  const pin = signal("");
  const mode = signal<ToneNumberKeyboardMode>("default");
  const shuffle = signal(false);
  const status = signal("Enter your PIN");

  const masked = () => `${"•".repeat(pin().length)}${"·".repeat(MAX_LEN - pin().length)}`;

  return (
    <View testID="demo-nkb-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text
          testID="demo-nkb-pin"
          style={{ fontSize: 13, color: ink(), fontVariant: ["tabular-nums"] }}
        >
          {`PIN: ${masked()}`}
        </Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton
            testID="demo-nkb-mode"
            variant="secondary"
            size="xs"
            label={mode() === "sidebar" ? "Sidebar" : "Default"}
            onPress={() => {
              mode.set(mode() === "sidebar" ? "default" : "sidebar");
              status.set(mode() === "sidebar" ? "Tap Done to confirm" : "Enter your PIN");
            }}
          />
          <ToneButton
            testID="demo-nkb-shuffle"
            variant="ghost"
            size="xs"
            label={shuffle() ? "Shuffle on" : "Shuffle off"}
            onPress={() => {
              shuffle.set(!shuffle());
              status.set(shuffle() ? "Digits shuffled" : "Digits restored");
            }}
          />
          <ToneButton
            testID="demo-nkb-clear"
            variant="ghost"
            size="xs"
            label="Clear"
            onPress={() => {
              pin.set("");
              status.set("Cleared");
            }}
          />
        </View>
      </View>
      <ToneNumberKeyboard
        testID="demo-nkb"
        inline
        title="Payment PIN"
        locale="en"
        mode={mode()}
        shuffle={shuffle()}
        onInput={(key) => {
          const next = pin().length < MAX_LEN ? pin() + key : pin();
          pin.set(next);
          status.set(next.length === MAX_LEN ? "PIN complete" : "Enter your PIN");
        }}
        onDelete={() => {
          pin.set(pin().slice(0, -1));
          status.set("Deleted");
        }}
        onConfirm={() => {
          status.set(pin().length > 0 ? `Confirmed ${pin().length} digits` : "Enter a PIN first");
        }}
        onClose={() => {
          pin.set("");
          status.set("Keyboard closed");
        }}
      />
      <Text testID="demo-nkb-status" style={{ fontSize: 12, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
