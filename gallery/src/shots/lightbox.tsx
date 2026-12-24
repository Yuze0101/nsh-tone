import { mount, signal, View, token } from "nsh";
import { Window } from "nsh/desktop";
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

function LightboxShot() {
  const open = signal(true);
  const index = signal(0);
  return (
    <View style={{ flex: 1, backgroundColor: String(token("tone-bg")) }}>
      <ToneLightbox
        testID="shot-lb"
        open={open()}
        onClose={() => open.set(false)}
        items={ITEMS}
        index={index()}
        onIndexChange={(next) => index.set(next)}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <LightboxShot />
  </Window>
));
