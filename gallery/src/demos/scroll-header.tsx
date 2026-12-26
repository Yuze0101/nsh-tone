import { Image, reduceMotion, Scroll, signal, Text, token, View, type ScrollRef } from "nsh";
import {
  ToneButton,
  ToneIcon,
  ToneScrollHeader,
  ToneSegmentedControl,
  toneFontFamily,
} from "nsh-tone";
import banner from "../assets/lightbox-3.png";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const surface = () => String(token("tone-bg-surface"));
const border = () => String(token("tone-border"));
const accentInk = () => String(token("tone-accent-ink"));
const successInk = () => String(token("tone-success-ink"));

type Variant = "glass" | "plain" | "feather" | "bordered";

const VARIANTS: ReadonlyArray<{ value: Variant; label: string }> = [
  { value: "glass", label: "Glass" },
  { value: "plain", label: "Plain" },
  { value: "feather", label: "Feather" },
  { value: "bordered", label: "Bordered" },
];

const VARIANTS_ZH: ReadonlyArray<{ value: Variant; label: string }> = [
  { value: "glass", label: "玻璃" },
  { value: "plain", label: "素面" },
  { value: "feather", label: "羽化" },
  { value: "bordered", label: "底边线" },
];

const ROWS: ReadonlyArray<{ name: string; nameZh: string; tag: string; accent: boolean }> = [
  { name: "Homepage Redesign", nameZh: "首页改版方案", tag: "v2.4", accent: true },
  { name: "Dark Mode Polish", nameZh: "深色模式细节", tag: "Ready", accent: false },
  { name: "Mobile Navigation", nameZh: "移动端导航优化", tag: "Review", accent: false },
  { name: "Copy & Localization", nameZh: "多语言文案校对", tag: "Auto", accent: true },
  { name: "Motion Tokens", nameZh: "动效令牌整理", tag: "Draft", accent: false },
  { name: "Icon Subset", nameZh: "图标子集补充", tag: "Ready", accent: false },
];

export function ScrollHeaderDemo() {
  const locale = signal<"en" | "zh">("en");
  const variant = signal<Variant>("glass");
  const scrollY = signal(0);
  const scrollRef = signal<ScrollRef | null>(null);

  const zh = (): boolean => locale() === "zh";
  const scrolled = (): boolean => scrollY() > 12;
  const statusLine = (): string => `${locale()} · variant:${variant()} · scrolled:${scrolled()} · y:${scrollY()}`;
  const variantLabel = (): string => (variant() === "glass" ? "tone-glass-bar" : variant() === "plain" ? "tone-bg" : variant() === "feather" ? "tone-edge-blur-top" : "bordered-at-rest");

  const toggleScroll = () => {
    const target = scrollY() < 120 ? 220 : 0;
    const ref = scrollRef();
    if (ref) ref.scrollTo({ y: target, animated: !reduceMotion() });
  };

  const headerTitle = (): string => (zh() ? "Tone Studio 工作台" : "Tone Studio");

  return (
    <View testID="demo-sh" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneSegmentedControl
            testID="demo-sh-variants"
            size="sm"
            locale={locale()}
            accessibilityLabel={zh() ? "吸顶栏样式" : "Header variant"}
            value={variant()}
            onChange={(next) => variant.set(next as Variant)}
            options={zh() ? VARIANTS_ZH : VARIANTS}
          />
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <ToneButton
              testID="demo-sh-scroll"
              size="sm"
              variant="secondary"
              label={scrolled() ? (zh() ? "回顶" : "Top") : zh() ? "滚动" : "Scroll"}
              onPress={toggleScroll}
            />
            <ToneButton
              testID="demo-sh-locale"
              size="xs"
              variant="secondary"
              label={zh() ? "Locale: zh" : "Locale: en"}
              onPress={() => locale.set(zh() ? "en" : "zh")}
            />
          </View>
        </View>

        <View
          testID="demo-sh-stage"
          style={{
            position: "relative",
            width: "100%",
            height: 280,
            borderRadius: 22,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: surface(),
            overflow: "hidden",
          }}
        >
          <Scroll
            testID="demo-sh-scrollview"
            ref={(node: ScrollRef) => {
              scrollRef.set(node);
            }}
            scrollbar={false}
            bounces={false}
            onScroll={(e) => scrollY.set(e.offset.y)}
            style={{ height: 280 }}
          >
            <ToneScrollHeader
              testID="demo-sh-header"
              scrollRef={scrollRef()}
              scrollY={scrollY()}
              threshold={12}
              blur={variant() !== "plain"}
              progressiveBlur={variant() === "feather"}
              borderedAtRest={variant() === "bordered"}
            >
              <View
                testID="demo-sh-header-row"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                  width: "100%",
                }}
              >
                <Text testID="demo-sh-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>
                  {headerTitle()}
                </Text>
                <Text
                  testID="demo-sh-header-state"
                  style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12, color: muted() }}
                >
                  {`y=${scrollY()}`}
                </Text>
              </View>
            </ToneScrollHeader>
            <View testID="demo-sh-banner" style={{ height: 132, borderBottomWidth: 1, borderBottomColor: border(), overflow: "hidden" }}>
              <Image src={banner} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </View>
            <View style={{ padding: 16, gap: 8 }}>
              {ROWS.map((row) => (
                <View
                  testID={`demo-sh-row-${row.tag}`}
                  style={{
                    height: 44,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: border(),
                    backgroundColor: surface(),
                    paddingHorizontal: 14,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <ToneIcon name="layers" size={14} tint={row.accent ? accentInk() : muted()} />
                    <Text style={{ fontSize: 14, fontWeight: 500, color: ink() }}>{zh() ? row.nameZh : row.name}</Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: toneFontFamily("system", "mono"),
                      fontSize: 12,
                      color: row.tag === "Ready" ? successInk() : muted(),
                    }}
                  >
                    {row.tag}
                  </Text>
                </View>
              ))}
            </View>
          </Scroll>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-sh-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "滚动超过 12pt 后吸顶栏凝为实底玻璃纸面" : "Scroll past 12pt to crystallize the sticky header"}
          </Text>
          <Text
            testID="demo-sh-readout"
            style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12, color: muted() }}
          >
            {variantLabel()}
          </Text>
        </View>
        <Text testID="demo-sh-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {statusLine()}
        </Text>
      </View>
    </View>
  );
}
