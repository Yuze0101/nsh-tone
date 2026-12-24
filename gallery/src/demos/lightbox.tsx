import { Image, signal, Text, token, View } from "nsh";
import { ToneLightbox, type ToneLightboxItem } from "nsh-tone";
import img1 from "../assets/lightbox-1.png";
import img2 from "../assets/lightbox-2.png";
import img3 from "../assets/lightbox-3.png";
import img4 from "../assets/lightbox-4.png";

const ITEMS: ToneLightboxItem[] = [
  { src: img1, title: "Mountain lake", caption: "Dawn over the ridge", alt: "Mountain lake at dawn" },
  { src: img2, title: "Forest path", caption: "Light through the pines", alt: "Forest path" },
  { src: img3, title: "Ocean cliffs", caption: "Waves below the headland", alt: "Ocean cliffs" },
  { src: img4, title: "Desert dunes", caption: "Wind-carved ridges", alt: "Desert dunes" },
];

const ink = () => String(token("tone-ink"));
const inkMuted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `lightbox` (ToneLightbox): an open button plus three
 * image previews that open the fullscreen always-dark viewer at a slide,
 * with a controlled index and a live status line.
 */
export function LightboxDemo() {
  const open = signal(false);
  const index = signal(0);
  const changes = signal(0);
  const closes = signal(0);
  const show = (next?: number) => {
    if (next !== undefined) index.set(next);
    open.set(true);
  };
  return (
    <View testID="demo-lb-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <View
          testID="demo-lb-open"
          role="button"
          accessibilityLabel="Open lightbox gallery"
          onPress={() => show()}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: subtle(),
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: 500, color: ink() }}>Open lightbox</Text>
        </View>
        <View
          testID="demo-lb-thumb-0"
          role="button"
          accessibilityLabel="Mountain lake"
          onPress={() => show(0)}
          style={{ width: 72, height: 48, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: border() }}
        >
          <Image src={img1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </View>
        <View
          testID="demo-lb-thumb-1"
          role="button"
          accessibilityLabel="Forest path"
          onPress={() => show(1)}
          style={{ width: 72, height: 48, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: border() }}
        >
          <Image src={img2} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </View>
        <View
          testID="demo-lb-thumb-2"
          role="button"
          accessibilityLabel="Ocean cliffs"
          onPress={() => show(2)}
          style={{ width: 72, height: 48, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: border() }}
        >
          <Image src={img3} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </View>
      </View>
      <Text testID="demo-lb-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`slide ${index()} · changes ${changes()} · closes ${closes()}`}
      </Text>
      <ToneLightbox
        testID="demo-lb"
        open={open()}
        onClose={() => {
          open.set(false);
          closes.update((n) => n + 1);
        }}
        items={ITEMS}
        index={index()}
        onIndexChange={(next) => {
          index.set(next);
          changes.update((n) => n + 1);
        }}
      />
    </View>
  );
}
