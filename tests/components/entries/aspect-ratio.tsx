import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneAspectRatio, aspectRatioFitStyle } from "nsh-tone";

function AspectRatioFixture() {
  const ratio = signal(16 / 9);
  const rounded = signal<"none" | "xl">("none");
  const bg = String(token("tone-bg"));
  const surface = String(token("tone-bg-subtle"));
  const border = String(token("tone-border"));
  const ink = String(token("tone-ink"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg }}>
      <Text>AspectRatio fixtures</Text>
      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View testID="ar-col-a" style={{ width: 320, gap: 12 }}>
          <ToneAspectRatio testID="ar-default" accessibilityLabel="Default frame">
            <View testID="ar-default-child" style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <ToneAspectRatio
            testID="ar-4-3"
            ratio={4 / 3}
            rounded="lg"
            style={{ borderWidth: 1, borderColor: border, backgroundColor: surface }}
          >
            <Text style={{ color: ink }}>4 : 3</Text>
          </ToneAspectRatio>
          <ToneAspectRatio testID="ar-square" ratio={1} rounded="xl">
            <View style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <ToneAspectRatio testID="ar-invalid" ratio={0} />
          <ToneAspectRatio testID="ar-negative" ratio={-2} />
          <ToneAspectRatio testID="ar-nan" ratio={Number.NaN} />
        </View>
        <View testID="ar-col-b" style={{ width: 320, gap: 12 }}>
          <ToneAspectRatio
            testID="ar-16-9"
            ratio={16 / 9}
            rounded="md"
            style={{ borderWidth: 1, borderColor: border, backgroundColor: surface }}
          >
            <View testID="ar-abs-child" style={{ position: "absolute", left: 12, top: 8, width: 40, height: 30, backgroundColor: border }} />
            <View testID="ar-overflow-child" style={{ width: 400, height: 400, backgroundColor: surface }} />
          </ToneAspectRatio>
          <ToneAspectRatio testID="ar-21-9" ratio={21 / 9} rounded="sm">
            <View style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <ToneAspectRatio testID="ar-style" ratio={1} rounded="lg" style={{ aspectRatio: 2, borderRadius: 4, padding: 6 }}>
            <View testID="ar-style-child" style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <ToneAspectRatio testID="ar-inline" ratio={2} style={{ aspectRatio: 4 }}>
            <View style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
        </View>
        <View testID="ar-col-c" style={{ width: 320, gap: 12 }}>
          <ToneAspectRatio testID="ar-dyn" ratio={ratio()} rounded={rounded()} accessibilityLabel="Live frame">
            <View style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <ToneButton testID="ar-btn-square" label="Square" size="sm" onPress={() => ratio.set(1)} />
            <ToneButton testID="ar-btn-wide" label="Wide" size="sm" onPress={() => ratio.set(16 / 9)} />
            <ToneButton testID="ar-btn-round" label="Round" size="sm" onPress={() => rounded.set(rounded() === "xl" ? "none" : "xl")} />
          </View>
          <ToneAspectRatio testID="ar-fit" ratio={1} fit="cover">
            <View testID="ar-fit-child" style={{ flex: 1, backgroundColor: surface }} />
          </ToneAspectRatio>
          <Text testID="ar-fit-cover">{JSON.stringify(aspectRatioFitStyle("cover"))}</Text>
          <Text testID="ar-fit-contain">{JSON.stringify(aspectRatioFitStyle("contain"))}</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><AspectRatioFixture /></Window>);
