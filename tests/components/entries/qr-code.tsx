import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneQrCode } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function QrCodeFixture() {
  const mainValue = signal("https://tonenote.example/order/42");
  const overflowVal = signal("x".repeat(300));
  const overflowLogoVal = signal("y".repeat(130));
  const exportInfo = signal("none");
  const exportDark = signal("none");
  const mainErr = signal("none");
  const logoErr = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, width: 740, backgroundColor: bg() }}>
      <Text testID="root-title">QR code fixtures</Text>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <ToneQrCode
          testID="qr-main"
          value={mainValue()}
          caption="Scan to open order"
          downloadable
          onExport={(svg, filename) => exportInfo.set(`${filename}:${svg.length}:${svg.includes("<svg") ? "svg" : "bad"}`)}
        />
        <ToneQrCode
          testID="qr-logo"
          value="https://tonenote.example/brand"
          size={140}
          errorCorrectionLevel="L"
          logo={<Text testID="qr-logo-mark" style={{ fontSize: 20, fontWeight: 600 }}>T</Text>}
          caption="Brand logo"
        />
        <ToneQrCode
          testID="qr-dots"
          value="DOTS-PAYLOAD-2026"
          size={96}
          moduleStyle="dots"
          quietZone={2}
          errorCorrectionLevel="Q"
          caption="Dots"
        />
        <ToneQrCode
          testID="qr-square"
          value="INV-2026-001"
          size={96}
          moduleStyle="square"
          caption="Square"
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <ToneQrCode
          testID="qr-invert"
          value="Invert on dark"
          size={96}
          invertOnDark
          downloadable
          downloadFilename="dark-qr.svg"
          caption="Invert on dark"
          onExport={(svg, filename) => exportDark.set(`${filename}:${svg.length}`)}
        />
        <ToneQrCode testID="qr-badquiet" value="QUIET" size={96} quietZone={0} errorCorrectionLevel="H" caption="Quiet 0" />
        <ToneQrCode testID="qr-empty" value="" size={96} ariaLabel="Site default" caption="Empty" />
        <ToneQrCode
          testID="qr-aria"
          value="https://tonenote.example/menu"
          size={96}
          ariaLabel="Menu QR"
          accessibilityDescription="Points to the menu"
          caption={<Text testID="qr-caption-text">Custom caption</Text>}
        />
        <ToneQrCode
          testID="qr-zh"
          value="https://tonenote.example/zh"
          size={96}
          locale="zh"
          downloadable
          caption="扫码查看"
        />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <ToneQrCode
          testID="qr-overflow"
          value={overflowVal()}
          size={120}
          caption="Too long"
          onError={(e) => mainErr.set(e.message)}
        />
        <ToneQrCode testID="qr-overflow-zh" value={overflowVal()} size={60} locale="zh" />
        <ToneQrCode
          testID="qr-overflow-logo"
          value={overflowLogoVal()}
          size={120}
          logo={<Text>L</Text>}
          onError={(e) => logoErr.set(e.message)}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View testID="qr-change" onPress={() => mainValue.set("https://tonenote.example/order/99")}>
          <Text>Change</Text>
        </View>
        <View
          testID="qr-fix"
          onPress={() => {
            overflowVal.set("https://ok.example/fixed");
            overflowLogoVal.set("https://ok.example/fixed");
          }}
        >
          <Text>Fix</Text>
        </View>
        <View testID="qr-toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
      <Text testID="qr-value-log" style={{ fontSize: 12, color: muted() }}>{`value:${mainValue()}`}</Text>
      <Text testID="qr-export-log" style={{ fontSize: 12, color: muted() }}>{`export:${exportInfo()}`}</Text>
      <Text testID="qr-export-dark-log" style={{ fontSize: 12, color: muted() }}>{`dark:${exportDark()}`}</Text>
      <Text testID="qr-error-log" style={{ fontSize: 12, color: muted() }}>{`err:${mainErr()}|${logoErr()}`}</Text>
      <Text testID="qr-tail" style={{ fontSize: 12, color: muted() }}>End of qr code fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <QrCodeFixture />
  </Window>
));
