import { signal, Text, View, token } from "nsh";
import { ToneCarousel, ToneIcon, type ToneCarouselSlide, type ToneIconName } from "nsh-tone";

const SLIDES: { id: string; label: string; icon: ToneIconName; kicker: string; title: string; note: string }[] = [
  {
    id: "design",
    label: "Design tokens",
    icon: "layers",
    kicker: "FOUNDATION",
    title: "Design tokens",
    note: "362 classified tokens across light and dark canvases.",
  },
  {
    id: "theme",
    label: "Theme pipeline",
    icon: "sun-moon",
    kicker: "THEMING",
    title: "Theme pipeline",
    note: "Schema → theme.json → Tailwind extension, generated once.",
  },
  {
    id: "components",
    label: "Native components",
    icon: "cpu",
    kicker: "NSH BASE",
    title: "Native components",
    note: "116 atoms built on nsh/base with Tone looks and tokens.",
  },
  {
    id: "gallery",
    label: "Gallery shell",
    icon: "settings",
    kicker: "GALLERY",
    title: "Gallery shell",
    note: "Playground, acceptance shots and the bilingual docs site.",
  },
];

/**
 * Gallery demo for `carousel` (ToneCarousel): looping framed slides with
 * raised arrows, pill-dot pagination and a live status line.
 */
export function CarouselDemo() {
  const current = signal(0);
  const slides: ToneCarouselSlide[] = SLIDES.map((s) => ({
    id: s.id,
    label: s.label,
    content: (
      <View style={{ flex: 1, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: String(token("tone-bg-muted")),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ToneIcon name={s.icon} size={16} tint={String(token("tone-ink"))} />
            </View>
            <Text style={{ fontSize: 12, fontWeight: 600, color: String(token("tone-ink-muted")), letterSpacing: 0.4 }}>{s.kicker}</Text>
          </View>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`${SLIDES.indexOf(s) + 1} / ${SLIDES.length}`}</Text>
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 18, fontWeight: 600, color: String(token("tone-ink")) }}>{s.title}</Text>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{s.note}</Text>
        </View>
      </View>
    ),
  }));
  return (
    <View testID="demo-carousel" style={{ gap: 8 }}>
      <ToneCarousel
        testID="demo-carousel-slides"
        accessibilityLabel="Tone features"
        slides={slides}
        index={current()}
        looping
        height={150}
        onChange={({ index }) => current.set(index)}
      />
      <Text testID="demo-carousel-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Slide ${current() + 1} / ${SLIDES.length} · ${SLIDES[current()]!.label}`}
      </Text>
    </View>
  );
}
