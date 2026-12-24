import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCarousel, ToneIcon, toneFontFamily, type ToneCarouselSlide, type ToneIconName } from "nsh-tone";

const SLIDES: { id: string; label: string; icon: ToneIconName; kicker: string; title: string; note: string }[] = [
  { id: "design", label: "Design tokens", icon: "layers", kicker: "FOUNDATION", title: "Design tokens", note: "362 classified tokens across light and dark canvases." },
  { id: "theme", label: "Theme pipeline", icon: "sun-moon", kicker: "THEMING", title: "Theme pipeline", note: "Schema → theme.json → Tailwind extension, generated once." },
  { id: "components", label: "Native components", icon: "cpu", kicker: "NSH BASE", title: "Native components", note: "116 atoms built on nsh/base with Tone looks and tokens." },
  { id: "gallery", label: "Gallery shell", icon: "settings", kicker: "GALLERY", title: "Gallery shell", note: "Playground, acceptance shots and the bilingual docs site." },
];

const slides: ToneCarouselSlide[] = SLIDES.map((s) => ({
  id: s.id,
  label: s.label,
  content: (
    <View style={{ flex: 1, justifyContent: "space-between" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: String(token("tone-bg-muted")), alignItems: "center", justifyContent: "center" }}>
            <ToneIcon name={s.icon} size={16} tint={String(token("tone-ink"))} />
          </View>
          <Text style={{ fontSize: 12, fontWeight: 600, color: String(token("tone-ink-muted")), letterSpacing: 0.4, fontFamily: toneFontFamily("system") }}>{s.kicker}</Text>
        </View>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>{`${SLIDES.indexOf(s) + 1} / ${SLIDES.length}`}</Text>
      </View>
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 18, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>{s.title}</Text>
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>{s.note}</Text>
      </View>
    </View>
  ),
}));

function CarouselShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCarousel</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI carousel · framed slides · raised arrows · pill pagination · looping · swipe and keys
        </Text>
      </View>
      <ToneCarousel testID="shot-carousel" accessibilityLabel="Tone features" slides={slides} defaultIndex={1} looping height={180} />
    </View>
  );
}

mount(() => <Window id="main"><CarouselShot /></Window>);
