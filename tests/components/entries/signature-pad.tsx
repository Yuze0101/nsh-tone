import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneField, ToneForm, ToneSignaturePad } from "nsh-tone";

const PNG_PREFIX = "data:image/png;base64,";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

/** Decodes the head (and, for the stored-block fallback PNG, the first ink pixel) of a data URL. */
function describeUrl(url: unknown): string {
  if (url === null) return "null";
  if (typeof url !== "string" || url.length === 0) return "empty";
  if (!url.startsWith(PNG_PREFIX)) return "bad-prefix";
  try {
    const b64 = url.slice(PNG_PREFIX.length);
    const head = atob(b64.slice(0, 32));
    const sig = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i += 1) {
      if (head.charCodeAt(i) !== sig[i]) return "bad-sig";
    }
    const w =
      (head.charCodeAt(16) << 24) |
      (head.charCodeAt(17) << 16) |
      (head.charCodeAt(18) << 8) |
      head.charCodeAt(19);
    const h =
      (head.charCodeAt(20) << 24) |
      (head.charCodeAt(21) << 16) |
      (head.charCodeAt(22) << 8) |
      head.charCodeAt(23);
    let ink = "rgb?";
    try {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      let off = 8;
      let idat: Uint8Array | null = null;
      while (off + 8 <= bytes.length) {
        const len =
          (bytes[off]! << 24) | (bytes[off + 1]! << 16) | (bytes[off + 2]! << 8) | bytes[off + 3]!;
        const type = String.fromCharCode(bytes[off + 4]!, bytes[off + 5]!, bytes[off + 6]!, bytes[off + 7]!);
        if (type === "IDAT") idat = bytes.slice(off + 8, off + 8 + len);
        off += 12 + len;
      }
      if (idat && idat[0] === 0x78) {
        let p = 2;
        const raw: number[] = [];
        while (p + 5 < idat.length - 4) {
          const final = idat[p]! & 1;
          const len = idat[p + 1]! | (idat[p + 2]! << 8);
          for (let i = 0; i < len; i += 1) raw.push(idat[p + 5 + i]!);
          p += 5 + len;
          if (final) break;
        }
        const rowBytes = 1 + w * 4;
        let found: number[] | null = null;
        for (let y = 0; y < h && !found; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const idx = y * rowBytes + 1 + x * 4;
            if (raw[idx + 3]! > 0) {
              found = [raw[idx]!, raw[idx + 1]!, raw[idx + 2]!];
              break;
            }
          }
        }
        if (found) ink = `rgb${found[0]},${found[1]},${found[2]}`;
      }
    } catch {
      // native-rendered PNG: only the header is checked
    }
    return `png:${w}x${h}:${url.length}:${ink}`;
  } catch {
    return "decode-fail";
  }
}

function SignaturePadFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(append(log(), entry));
  const report = (name: string) => (url: string | null) => push(`${name}:${describeUrl(url)}`);

  return (
    <View style={{ width: "100%", height: "100%", padding: 16, gap: 10 }}>
      <Text>SignaturePad fixtures</Text>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 400 }}>
          <ToneSignaturePad
            testID="sp-main"
            id="sp-main"
            accessibilityLabel="Signature"
            onChange={report("main")}
          />
        </View>
        <View style={{ width: 260, gap: 10 }}>
          <ToneSignaturePad
            testID="sp-compact"
            height={96}
            strokeWidth={3}
            placeholder="Compact sign"
            accessibilityLabel="Compact signature"
            onChange={report("compact")}
          />
          <ToneSignaturePad
            testID="sp-disabled"
            height={96}
            disabled
            accessibilityLabel="Disabled signature"
            onChange={report("disabled")}
          />
          <ToneSignaturePad
            testID="sp-readonly"
            height={96}
            readOnly
            accessibilityLabel="Readonly signature"
            onChange={report("readonly")}
          />
        </View>
        <View style={{ width: 276, gap: 10 }}>
          <ToneSignaturePad
            testID="sp-zh"
            height={120}
            locale="zh-CN"
            accessibilityLabel="中文签名"
            onChange={report("zh")}
          />
          <ToneSignaturePad
            testID="sp-invalid"
            height={120}
            error="Signature is required"
            required
            accessibilityLabel="Invalid signature"
            onChange={report("invalid")}
          />
          <ToneField
            testID="sp-field"
            label="Signer"
            description="Draw your signature"
            controlId="sp-field-control"
            name="signer"
          >
            <ToneSignaturePad testID="sp-field-pad" height={96} />
          </ToneField>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneForm
          testID="sp-form"
          onSubmit={(e) => push(`form:${describeUrl(e.values.signature)}`)}
          style={{ width: 300, gap: 8 }}
        >
          <ToneSignaturePad
            testID="sp-form-pad"
            name="signature"
            height={96}
            accessibilityLabel="Form signature"
          />
          <ToneButton testID="sp-form-submit" type="submit" size="sm" label="Submit signature" />
        </ToneForm>
        <ToneForm
          testID="sp-form-err"
          errors={{ signature: "Sign the waiver" }}
          style={{ width: 300, gap: 8 }}
        >
          <ToneSignaturePad
            testID="sp-form-err-pad"
            name="signature"
            height={96}
            accessibilityLabel="Form signature error"
          />
        </ToneForm>
        <View style={{ width: 300 }}>
          <ToneSignaturePad
            testID="sp-nobase"
            height={96}
            showBaseline={false}
            exportInkColor="#336699"
            placeholder="Sign on paper"
            accessibilityLabel="Paper signature"
            onChange={report("nobase")}
          />
        </View>
      </View>
      <Text testID="sp-log">{log()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SignaturePadFixture />
  </Window>
));
