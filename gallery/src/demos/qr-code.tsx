import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneQrCode,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneQrCodeStyle,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `qr-code` (ToneQrCode): a live QR whose payload and module
 * style switch from preset buttons, companion dots/logo codes and an SVG
 * export button that reports filename and size in the status line.
 */
export function QrCodeDemo() {
  const preset = signal<"url" | "text" | "long">("url");
  const style = signal<ToneQrCodeStyle>("rounded");
  const exported = signal("none");
  const presets = [
    { id: "url", label: "Order URL", value: "https://tonenote.example/order/42" },
    { id: "text", label: "Short text", value: "TONE-2026" },
    { id: "long", label: "Too long", value: "x".repeat(300) },
  ] as const;
  const styles: ToneQrCodeStyle[] = ["rounded", "dots", "square"];
  const value = () => presets.find((item) => item.id === preset())!.value;
  const styleLabel = (s: ToneQrCodeStyle) => (s === "rounded" ? "Rounded" : s === "dots" ? "Dots" : "Square");

  return (
    <View testID="demo-qr-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>QR Code 矢量二维码</Text>
          <Text
            testID="demo-qr-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`preset ${preset()} · style ${style()} · export ${exported()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Zero-dependency ISO byte-mode encoder drawn on Canvas: rounded, dots and square modules, logo cutout and SVG export.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <ToneQrCode
            testID="demo-qr-main"
            value={value()}
            size={128}
            moduleStyle={style()}
            caption="Scan to open order"
            downloadable
            downloadFilename="order-qr.svg"
            onExport={(svg, filename) => exported.set(`${filename} · ${svg.length} chars`)}
          />
          <ToneQrCode
            testID="demo-qr-dots"
            value="HELLO-TONE-2026"
            size={88}
            moduleStyle="dots"
            caption="Dots"
          />
          <ToneQrCode
            testID="demo-qr-logo"
            value="https://tonenote.example/brand"
            size={100}
            logo={<Text style={{ fontSize: 16, fontWeight: 600 }}>T</Text>}
            caption="Logo · ECC-H"
          />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          {presets.map((item) => (
            <ToneButton
              testID={`demo-qr-preset-${item.id}`}
              size="xs"
              variant={preset() === item.id ? "secondary" : "ghost"}
              selected={preset() === item.id}
              label={item.label}
              onPress={() => {
                exported.set("none");
                preset.set(item.id);
              }}
            />
          ))}
          {styles.map((s) => (
            <ToneButton
              testID={`demo-qr-style-${s}`}
              size="xs"
              variant={style() === s ? "secondary" : "ghost"}
              selected={style() === s}
              label={styleLabel(s)}
              onPress={() => style.set(s)}
            />
          ))}
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Byte mode V1–V10 · ECC L/M/Q/H · 4-module quiet zone · light paper in dark mode · logo upgrades to ECC-H
      </Text>
    </View>
  );
}
