import { Image, signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneGlass,
  ToneIcon,
  ToneSegmentedControl,
  toneFontFamily,
  type ToneGlassClarity,
  type ToneGlassGlintMode,
  type ToneGlassRadius,
  type ToneGlassTier,
  GLASS_MEDIA_STOP_BLUR,
} from "nsh-tone";
import cover from "../assets/lightbox-1.png";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const secondary = () => String(token("tone-ink-secondary"));
const recessed = () => String(token("tone-bg-recessed"));
const border = () => String(token("tone-border"));

type Stop = "clear" | "regular" | "frosted" | "solid";

const STOP_BLUR = GLASS_MEDIA_STOP_BLUR;

const STOPS: ReadonlyArray<{ value: Stop; label: string }> = [
  { value: "clear", label: "Clear" },
  { value: "regular", label: "Regular" },
  { value: "frosted", label: "Frosted" },
  { value: "solid", label: "Solid" },
];

const TIERS: ReadonlyArray<{ value: ToneGlassTier; label: string }> = [
  { value: "floating", label: "floating" },
  { value: "bar", label: "bar" },
];

const RADII: ReadonlyArray<{ value: ToneGlassRadius; label: string }> = [
  { value: "none", label: "none" },
  { value: "md", label: "md" },
  { value: "lg", label: "lg" },
  { value: "xl", label: "xl" },
  { value: "pill", label: "pill" },
];

const GLINT_MODES: ReadonlyArray<{ value: ToneGlassGlintMode; label: string }> = [
  { value: "press", label: "press" },
  { value: "hover", label: "hover" },
  { value: "both", label: "both" },
];

const DROP_MAX_X = 548;
const DROP_MAX_Y = 196;

export function GlassDemo() {
  const locale = signal<"en" | "zh">("en");
  const stop = signal<Stop>("regular");
  const tier = signal<ToneGlassTier>("floating");
  const radius = signal<ToneGlassRadius>("xl");
  const glint = signal<ToneGlassGlintMode>("press");
  const offset = signal({ x: 0, y: 0 });
  const presses = signal(0);
  const dragOver = signal(false);

  const zh = (): boolean => locale() === "zh";
  const media = (): boolean => stop() !== "solid";
  const clarity = (): ToneGlassClarity | undefined => (stop() === "clear" ? "clear" : stop() === "frosted" ? "frosted" : undefined);
  const statusLine = (): string =>
    `${locale()} · ${tier()} · ${stop()} · ${radius()} · glint:${glint()} · presses:${presses()}`;
  const stopLabel = (s: Stop): string => (s === "solid" ? "solid" : `media · ${s}`);
  const pillLabel = (): string => (stop() === "solid" ? (zh() ? "实底浮层" : "Solid Overlay") : zh() ? "媒体磨砂" : "Media Glass");

  const stepStop = (dir: number) => {
    const i = STOPS.findIndex((s) => s.value === stop());
    const next = STOPS[(i + dir + STOPS.length) % STOPS.length]!;
    stop.set(next.value);
  };

  const stageStyle = () => ({
    position: "relative" as const,
    width: "100%" as const,
    height: 280,
    borderRadius: 22,
    borderCurve: "continuous" as const,
    borderWidth: 1,
    borderColor: border(),
    overflow: "hidden" as const,
    backgroundColor: recessed(),
    boxShadow: dragOver()
      ? `0 0 0 2px ${secondary()}`
      : undefined,
  });

  const pillSlotStyle = () => ({
    transform: `translate(${offset().x}px, ${offset().y}px)` as const,
  });

  return (
    <View testID="demo-gl" style={{ gap: 12, width: "100%" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneButton
            testID="demo-gl-next-stop"
            size="xs"
            variant="secondary"
            label={zh() ? "下一档" : "Next stop"}
            onPress={() => stepStop(1)}
          />
          <ToneButton
            testID="demo-gl-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置位置" : "Reset pill"}
            onPress={() => {
              offset.set({ x: 0, y: 0 });
              presses.set(0);
            }}
          />
          <ToneButton
            testID="demo-gl-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>
        <Text
          testID="demo-gl-readout"
          style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}
        >
          {`${stopLabel(stop())} · ${STOP_BLUR[stop()]}px`}
        </Text>
      </View>

      <View
        testID="demo-gl-stage"
        canDrop={(v) => (v as { kind?: string } | null)?.kind === "glass-pill"}
        onDragEnter={() => dragOver.set(true)}
        onDragLeave={() => dragOver.set(false)}
        onDrop={({ value, x, y, width }) => {
          const v = value as { kind?: string };
          dragOver.set(false);
          if (v.kind !== "glass-pill") return;
          const maxX = Math.max(0, Math.round(width / 2 - 100));
          offset.set({
            x: Math.max(-maxX, Math.min(maxX, Math.round(x - width / 2))),
            y: Math.max(-110, Math.min(DROP_MAX_Y, Math.round(y - 138))),
          });
        }}
        style={stageStyle()}
      >
        <Image
          testID="demo-gl-photo"
          src={cover}
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        />
        <ToneGlass
          testID="demo-gl-bar"
          as="header"
          tier="bar"
          rounded="none"
          style={{ position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 16, paddingVertical: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
        >
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, fontWeight: 500, color: ink() }}>
            {`tier="${tier()}"`}
          </Text>
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: secondary() }}>
            {zh() ? "bar · 实底" : "bar · solid"}
          </Text>
        </ToneGlass>
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", paddingTop: 118, pointerEvents: "box-none" }}>
          <View
            testID="demo-gl-pill-slot"
            dragValue={{ kind: "glass-pill" }}
            style={pillSlotStyle()}
          >
            <ToneGlass
              testID="demo-gl-pill"
              tier="floating"
              media={media()}
              clarity={clarity()}
              rounded="pill"
              interactive
              glintMode="both"
              accessibilityLabel={zh() ? "玻璃胶囊演示，按空格触发高光" : "Glass pill demo, press Space for the glint"}
              onPress={() => presses.set(presses() + 1)}
              style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, paddingVertical: 10 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <ToneIcon name="layers" size={14} tint={ink()} />
                <Text testID="demo-gl-pill-label" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>{pillLabel()}</Text>
                <Text testID="demo-gl-pill-blur" style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: secondary() }}>
                  {`${STOP_BLUR[stop()]}px`}
                </Text>
              </View>
            </ToneGlass>
          </View>
        </View>
        <ToneGlass
          testID="demo-gl-chip"
          tier="floating"
          rounded="md"
          style={{ position: "absolute", right: 12, bottom: 12, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 6 }}
        >
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12.5, fontWeight: 500, color: ink() }}>tier="floating"</Text>
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12.5, color: muted() }}>floating · solid</Text>
        </ToneGlass>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <ToneSegmentedControl
          testID="demo-gl-stops"
          size="sm"
          locale={locale()}
          accessibilityLabel={zh() ? "媒体磨砂档位" : "Media glass stop"}
          value={stop()}
          onChange={(next) => stop.set(next as Stop)}
          options={STOPS}
        />
        <Text testID="demo-gl-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {zh() ? "拖动胶囊到照片上方 · 悬停查看高光" : "Drag the pill over the photo · hover for the glint"}
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <ToneSegmentedControl
          testID="demo-gl-tiers"
          size="sm"
          locale="en"
          accessibilityLabel="Glass tier"
          value={tier()}
          onChange={(next) => tier.set(next as ToneGlassTier)}
          options={TIERS}
        />
        <ToneSegmentedControl
          testID="demo-gl-radii"
          size="sm"
          locale="en"
          accessibilityLabel="Glass radius"
          value={radius()}
          onChange={(next) => radius.set(next as ToneGlassRadius)}
          options={RADII}
        />
        <ToneSegmentedControl
          testID="demo-gl-glints"
          size="sm"
          locale="en"
          accessibilityLabel="Glint mode"
          value={glint()}
          onChange={(next) => glint.set(next as ToneGlassGlintMode)}
          options={GLINT_MODES}
        />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <ToneGlass
          testID="demo-gl-switch"
          tier={tier()}
          rounded={radius()}
          interactive
          glintMode={glint()}
          style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 8 }}
        >
          <Text testID="demo-gl-switch-text" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
            {`${tier()} · ${radius()} · ${zh() ? "样例" : "sample"}`}
          </Text>
        </ToneGlass>
        <Text testID="demo-gl-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {statusLine()}
        </Text>
      </View>
    </View>
  );
}
