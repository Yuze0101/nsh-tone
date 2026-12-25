import { mount, Text, token, View, type JSX } from "nsh";
import { Window } from "nsh/desktop";
import { ToneNumberKeyboard, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const surface = () => String(token("tone-bg-surface"));

function StateCard(props: { caption: string; children: JSX.Element }) {
  return (
    <View
      style={{
        width: 340,
        gap: 6,
        padding: 8,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: surface(),
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: muted(),
          fontFamily: toneFontFamily("system"),
          paddingHorizontal: 6,
          paddingTop: 2,
        }}
      >
        {props.caption}
      </Text>
      {props.children}
    </View>
  );
}

function NumberKeyboardShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneNumberKeyboard
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI numeric keypad · default / sidebar · extra key · header · disabled
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StateCard caption="default · en · header + extra key">
          <ToneNumberKeyboard
            testID="shot-nkb-default"
            inline
            locale="en"
            title="Payment PIN"
            onClose={noop}
            onInput={noop}
          />
        </StateCard>
        <StateCard caption="sidebar · zh · confirm CTA">
          <ToneNumberKeyboard
            testID="shot-nkb-sidebar"
            inline
            mode="sidebar"
            locale="zh-CN"
            title="付款金额"
            onClose={noop}
            onInput={noop}
            onConfirm={noop}
          />
        </StateCard>
        <StateCard caption="sidebar · confirm disabled · no extra key">
          <ToneNumberKeyboard
            testID="shot-nkb-disabled"
            inline
            mode="sidebar"
            locale="en"
            title="Confirm disabled"
            confirmDisabled
            extraKey={null}
            onClose={noop}
            onInput={noop}
            onConfirm={noop}
          />
        </StateCard>
        <StateCard caption="default · disabled root · spacer">
          <ToneNumberKeyboard
            testID="shot-nkb-off"
            inline
            disabled
            locale="en"
            extraKey={null}
            onInput={noop}
          />
        </StateCard>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <NumberKeyboardShot />
  </Window>
));
