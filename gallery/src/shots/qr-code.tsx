import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneQrCode, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

function QrCodeShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
          ToneQrCode
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI QR code · ISO V1–V10 byte encoder · Canvas modules · logo cutout · SVG export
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
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <ToneQrCode
            testID="shot-qr-main"
            value="https://tonenote.example/order/42"
            size={136}
            caption="Rounded · 136pt"
            downloadable
          />
          <ToneQrCode
            testID="shot-qr-logo"
            value="https://tonenote.example/brand"
            size={100}
            logo={<Text style={{ fontSize: 16, fontWeight: 600, color: ink() }}>T</Text>}
            caption="Logo · ECC-H"
          />
          <ToneQrCode
            testID="shot-qr-dots"
            value="DOTS-PAYLOAD-2026"
            size={92}
            moduleStyle="dots"
            quietZone={2}
            caption="Dots · quiet 2"
          />
          <ToneQrCode
            testID="shot-qr-square"
            value="INV-2026-001"
            size={92}
            moduleStyle="square"
            caption="Square"
          />
          <ToneQrCode
            testID="shot-qr-zh"
            value="https://tonenote.example/zh"
            size={92}
            locale="zh"
            downloadable
            caption="扫码查看"
          />
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
          <ToneQrCode testID="shot-qr-overflow" value={"x".repeat(300)} size={200} caption="Overflow" />
          <ToneQrCode
            testID="shot-qr-invert"
            value="Dark paper"
            size={92}
            invertOnDark
            caption="invertOnDark"
          />
          <ToneQrCode
            testID="shot-qr-empty"
            value=""
            size={92}
            ariaLabel="Site default"
            caption="Site default"
          />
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
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Encoder</Text>
          <Text style={{ fontSize: 12, color: muted() }}>Byte mode V1–10 · Reed–Solomon · 8-mask penalty · overflow alert</Text>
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
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Modules &amp; paper</Text>
          <Text style={{ fontSize: 12, color: muted() }}>Rounded / dots / square · 4-module quiet zone · light paper in dark mode</Text>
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
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>Logo &amp; export</Text>
          <Text style={{ fontSize: 12, color: muted() }}>ECC-H cutout ≤22% · caption row · SVG export via onExport</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <QrCodeShot />
  </Window>
));
