import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneImageCompare } from "nsh-tone";
import dawn from "../assets/lightbox-1.png";
import forest from "../assets/lightbox-2.png";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `image-compare` (ToneImageCompare): a 16 / 10 comparator
 * between two plates with a controlled split (25 / 50 / 75 presets + readout),
 * horizontal / vertical orientation toggle, plus a vertical pair and a
 * disabled one; prefix `demo-ic-`.
 */
export function ImageCompareDemo() {
  const split = signal(50);
  const orientation = signal<"horizontal" | "vertical">("horizontal");
  const last = signal("none");
  const vertical = (): boolean => orientation() === "vertical";
  return (
    <View testID="demo-ic" style={{ gap: 12, width: "100%", maxWidth: 720, alignItems: "center" }}>
      <View style={{ width: "100%", gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-ic-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              Image compare
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              Hairline split · drag or arrow keys · 1% with Shift · double press resets
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
            <ToneButton
              testID="demo-ic-orient"
              size="xs"
              variant="ghost"
              label={vertical() ? "Vertical" : "Horizontal"}
              onPress={() => orientation.set(vertical() ? "horizontal" : "vertical")}
            />
            {[25, 50, 75].map((pct) => (
              <View
                testID={`demo-ic-preset-${pct}`}
                role="button"
                accessibilityLabel={`Set ${pct}%`}
                accessibilityState={{ pressed: Math.round(split()) === pct }}
                onPress={() => {
                  split.set(pct);
                  last.set(`preset ${pct}`);
                }}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 8,
                  borderCurve: "continuous",
                  borderWidth: 1,
                  borderColor: Math.round(split()) === pct ? String(token("tone-border-strong")) : border(),
                  backgroundColor: Math.round(split()) === pct ? subtle() : String(token("tone-bg-surface")),
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: Math.round(split()) === pct ? 600 : 500, color: ink() }}>{pct}%</Text>
              </View>
            ))}
            <Text testID="demo-ic-readout" style={{ fontSize: 13, color: muted() }}>
              {`${Math.round(split())}%`}
            </Text>
          </View>
        </View>
        <View style={{ width: "100%", maxWidth: 560 }}>
          <ToneImageCompare
            testID="demo-ic-main"
            beforeSrc={dawn}
            afterSrc={forest}
            beforeAlt="Mountain lake at dawn"
            afterAlt="Forest clearing plate"
            beforeLabel="Before"
            afterLabel="After"
            value={split()}
            orientation={orientation()}
            onValueChange={(pct) => {
              split.set(pct);
              last.set(`split ${pct}%`);
            }}
          />
        </View>
        <View
          testID="demo-ic-status-row"
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: subtle(),
          }}
        >
          <Text testID="demo-ic-status" style={{ fontSize: 12, color: muted() }}>
            {`${vertical() ? "vertical" : "horizontal"} · ${Math.round(split())}%`}
          </Text>
          <Text testID="demo-ic-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
            {last()}
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, width: "100%" }}>
          <View style={{ width: 240, gap: 4 }}>
            <Text style={{ fontSize: 12, color: muted() }}>Vertical · default 35%</Text>
            <ToneImageCompare
              testID="demo-ic-vert"
              beforeSrc={dawn}
              afterSrc={forest}
              orientation="vertical"
              defaultValue={35}
              aspectRatio="4 / 3"
              beforeLabel="Dawn"
              afterLabel="Forest"
              onValueChange={(pct) => last.set(`vertical ${pct}%`)}
            />
          </View>
          <View style={{ width: 240, gap: 4 }}>
            <Text style={{ fontSize: 12, color: muted() }}>Disabled</Text>
            <ToneImageCompare
              testID="demo-ic-disabled"
              beforeSrc={dawn}
              afterSrc={forest}
              defaultValue={60}
              aspectRatio="4 / 3"
              disabled
            />
          </View>
        </View>
      </View>
    </View>
  );
}
