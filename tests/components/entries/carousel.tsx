import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCarousel, type ToneCarouselSlide } from "nsh-tone";

function Slide(props: { title: string; note: string; tone?: string }) {
  return (
    <View style={{ flex: 1, justifyContent: "flex-end", gap: 4 }}>
      <Text style={{ fontSize: 18, fontWeight: 600, color: String(token("tone-ink")) }}>{props.title}</Text>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{props.note}</Text>
    </View>
  );
}

function CarouselFixture() {
  const basic = signal(0);
  const loop = signal(2);
  const vertical = signal(0);
  const ctl = signal(0);
  const auto = signal(2);
  const events = signal("none");
  const append = (entry: string) => events.set(events() === "none" ? entry : `${events()}|${entry}`);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const basicSlides: ToneCarouselSlide[] = [
    { id: "design", label: "Design", content: <Slide title="Design tokens" note="362 classified tokens" /> },
    { id: "theme", label: "Theme", content: <Slide title="Theme pipeline" note="Light and dark canvases" /> },
    { id: "gallery", label: "Gallery", content: <Slide title="Gallery shell" note="Native NSH components" /> },
    { id: "tokens", label: "Tokens", content: <Slide title="Token export" note="Tailwind and theme JSON" /> },
  ];
  const loopSlides: ToneCarouselSlide[] = [
    { id: "one", label: "One", content: <Slide title="First" note="Loops forward and back" /> },
    { id: "two", label: "Two", content: <Slide title="Second" note="Second slide" /> },
    { id: "three", label: "Three", content: <Slide title="Third" note="Last slide" /> },
  ];
  const verticalSlides: ToneCarouselSlide[] = [
    { id: "top", label: "Top", content: <Slide title="Top panel" note="Vertical axis" /> },
    { id: "mid", label: "Middle", content: <Slide title="Middle panel" note="Up and Down" /> },
    { id: "bottom", label: "Bottom", content: <Slide title="Bottom panel" note="Snaps per slide" /> },
  ];
  const ctlSlides: ToneCarouselSlide[] = [
    { id: "a", label: "Alpha", content: <Slide title="Alpha" note="Controlled" /> },
    { id: "b", label: "Beta", content: <Slide title="Beta" note="Controlled" /> },
    { id: "c", label: "Gamma", content: <Slide title="Gamma" note="Controlled" /> },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Text>Carousel fixtures</Text>
        <ToneButton testID="c-scheme" label="Toggle scheme" size="sm" variant="ghost" onPress={scheme} />
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <ToneCarousel
            testID="c-basic"
            accessibilityLabel="Featured slides"
            slides={basicSlides}
            index={basic()}
            height={150}
            onChange={({ index }) => {
              basic.set(index);
              append(`basic:${index}`);
            }}
          />
          <Text testID="c-basic-state">{`basic:${basic()}`}</Text>
        </View>
        <View style={{ width: 300 }}>
          <ToneCarousel
            testID="c-loop"
            accessibilityLabel="Looping slides"
            slides={loopSlides}
            index={loop()}
            defaultIndex={1}
            looping
            height={140}
            onChange={({ index }) => {
              loop.set(index);
              append(`loop:${index}`);
            }}
          />
          <Text testID="c-loop-state">{`loop:${loop()}`}</Text>
        </View>
        <View style={{ width: 260 }}>
          <ToneCarousel
            testID="c-vertical"
            accessibilityLabel="Vertical slides"
            slides={verticalSlides}
            index={vertical()}
            orientation="vertical"
            height={150}
            onChange={({ index }) => {
              vertical.set(index);
              append(`vertical:${index}`);
            }}
          />
          <Text testID="c-vertical-state">{`vertical:${vertical()}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 300 }}>
          <ToneCarousel
            testID="c-ctl"
            accessibilityLabel="Controlled slides"
            slides={ctlSlides}
            index={ctl()}
            slideVariant="surface"
            height={130}
            onChange={({ index }) => {
              ctl.set(index);
              append(`ctl:${index}`);
            }}
            onIndexChange={(index) => append(`ctlIndex:${index}`)}
          />
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <ToneButton testID="c-ctl-go2" label="Go 2" size="sm" variant="secondary" onPress={() => ctl.set(2)} />
            <Text testID="c-ctl-state">{`ctl:${ctl()}`}</Text>
          </View>
        </View>
        <View style={{ width: 280 }}>
          <ToneCarousel
            testID="c-minimal"
            accessibilityLabel="Minimal slides"
            slides={loopSlides.slice(0, 2)}
            controls={false}
            pagination={false}
            slideVariant="plain"
            height={120}
            onChange={({ index }) => append(`minimal:${index}`)}
          />
        </View>
        <View style={{ width: 280 }}>
          <ToneCarousel
            testID="c-auto"
            accessibilityLabel="Auto slides"
            slides={loopSlides}
            index={auto()}
            autoPlay
            autoPlayInterval={4000}
            height={120}
            onChange={({ index }) => {
              auto.set(index);
              append(`auto:${index}`);
            }}
          />
          <Text testID="c-auto-state">{`auto:${auto()}`}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        <Text testID="c-events">{events()}</Text>
        <Text testID="c-basic-state2">{`b:${basic()}`}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CarouselFixture /></Window>);
