import { mount, Text, token, View, type JSX } from "nsh";
import { Window } from "nsh/desktop";
import { ToneRollingNumber, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

function Sample(props: { label: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 4, width: 128 }}>
      <Text style={{ fontSize: 12, color: muted() }}>{props.label}</Text>
      <View style={{ height: 26 }}>
        {props.children}
      </View>
    </View>
  );
}

function sampleStyle() {
  return { fontSize: 18, fontWeight: 500, lineHeight: 26, color: ink() };
}

function RollingNumberShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneRollingNumber
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI rolling numbers · tabular digits · Intl currency, percent and compact tiers
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 14,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 12, color: muted() }}>Distance today · en-US</Text>
          <ToneRollingNumber
            testID="shot-rn-main"
            value={1842.5}
            decimals={1}
            suffix=" km"
            suffixClassName="text-sm font-medium"
            locale="en"
            style={{ fontSize: 44, fontWeight: 600, lineHeight: 52, color: ink() }}
          />
          <Text style={{ fontSize: 12, color: muted() }}>
            440ms digit roll · cubic-bezier(0.23, 1, 0.32, 1) · wrap uses the spin curve (0.22, 1, 0.36, 1)
          </Text>
        </View>
        <View style={{ height: 1, backgroundColor: String(token("tone-border-subtle")) }} />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Sample label="Negative currency">
            <ToneRollingNumber
              testID="shot-rn-neg"
              value={-1248.5}
              decimals={1}
              prefix="$"
              locale="en"
              style={sampleStyle()}
            />
          </Sample>
          <Sample label="Percent">
            <ToneRollingNumber testID="shot-rn-percent" value={0.142} percent locale="en" style={sampleStyle()} />
          </Sample>
          <Sample label="Compact · en">
            <ToneRollingNumber testID="shot-rn-compact-en" value={12345} compact locale="en" style={sampleStyle()} />
          </Sample>
          <Sample label="Compact · zh">
            <ToneRollingNumber testID="shot-rn-compact-zh" value={12345} compact locale="zh" style={sampleStyle()} />
          </Sample>
          <Sample label="Parsed string">
            <ToneRollingNumber testID="shot-rn-parsed" value="$48,290" locale="en" style={sampleStyle()} />
          </Sample>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Sample label="Sign always">
            <ToneRollingNumber
              testID="shot-rn-plus"
              value={12}
              signDisplay="always"
              locale="en"
              style={sampleStyle()}
            />
          </Sample>
          <Sample label="ASCII minus">
            <ToneRollingNumber
              testID="shot-rn-ascii"
              value={-5}
              asciiMinus
              locale="en"
              style={sampleStyle()}
            />
          </Sample>
          <Sample label="Decimals 2">
            <ToneRollingNumber
              testID="shot-rn-decimals"
              value={3.1}
              decimals={2}
              locale="en"
              style={sampleStyle()}
            />
          </Sample>
          <Sample label="Fallback">
            <ToneRollingNumber
              testID="shot-rn-fallback"
              value={Number.NaN}
              fallback="N/A"
              locale="en"
              style={sampleStyle()}
            />
          </Sample>
          <Sample label="Static string">
            <ToneRollingNumber testID="shot-rn-static" value="v1.0.1" locale="en" style={sampleStyle()} />
          </Sample>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Digit roll</Text>
          <Text style={{ fontSize: 12, color: muted() }}>440ms transform · 9→0 / 0→9 spin curve · right-aligned place values</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Trend</Text>
          <Text style={{ fontSize: 12, color: muted() }}>auto from value delta · 1 up · -1 down · 0 crossfade 220ms ease-out</Text>
        </View>
        <View
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: card(),
            gap: 3,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Reduced / instant</Text>
          <Text style={{ fontSize: 12, color: muted() }}>Digits swap immediately · non-numeric strings and NaN stay static</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <RollingNumberShot />
  </Window>
));
