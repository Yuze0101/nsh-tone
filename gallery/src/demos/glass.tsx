import {
  cleanup,
  createAnimatedValue,
  Image,
  PanResponder,
  reduceMotion,
  signal,
  Text,
  token,
  untracked,
  View,
  type AnimatedNode,
  type AnimatedValue,
  type GestureResponderEvent,
  type PanResponderGestureState,
} from "nsh";
import {
  ToneButton,
  ToneGlass,
  ToneIcon,
  ToneSegmentedControl,
  toneFontFamily,
  TONE_SPRINGS,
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

const PILL_TOP = 118;
const STAGE_HEIGHT = 280;
const DRAG_MARGIN = 8;
const DRAG_ELASTIC = 0.08;
const DRAG_SLOP = 3;

const clampValue = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const resistValue = (v: number, lo: number, hi: number): number => {
  if (v < lo) return lo + (v - lo) * DRAG_ELASTIC;
  if (v > hi) return hi + (v - hi) * DRAG_ELASTIC;
  return v;
};

export function GlassDemo() {
  const locale = signal<"en" | "zh">("en");
  const stop = signal<Stop>("regular");
  const tier = signal<ToneGlassTier>("floating");
  const radius = signal<ToneGlassRadius>("xl");
  const glint = signal<ToneGlassGlintMode>("press");
  const offset = signal({ x: 0, y: 0 });
  const presses = signal(0);
  const dragging = signal(false);
  const stageSize = signal({ width: 0, height: STAGE_HEIGHT });
  const pillSize = signal({ width: 0, height: 0 });
  // The pill is translated on the UI thread; the offset signal mirrors where it rests.
  const xAnim: AnimatedValue = untracked(() => createAnimatedValue(0));
  const yAnim: AnimatedValue = untracked(() => createAnimatedValue(0));
  let dragStart = { x: 0, y: 0 };
  let dragTarget = { x: 0, y: 0 };
  let origin = { x: 0, y: 0 };
  let active = false;
  let moved = false;

  const zh = (): boolean => locale() === "zh";
  const media = (): boolean => stop() !== "solid";
  const clarity = (): ToneGlassClarity | undefined => (stop() === "clear" ? "clear" : stop() === "frosted" ? "frosted" : undefined);
  const statusLine = (): string =>
    `${locale()} · ${tier()} · ${stop()} · ${radius()} · glint:${glint()} · presses:${presses()} · at:${Math.round(offset().x)},${Math.round(offset().y)}`;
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
    height: STAGE_HEIGHT,
    borderRadius: 22,
    borderCurve: "continuous" as const,
    borderWidth: 1,
    borderColor: border(),
    overflow: "hidden" as const,
    backgroundColor: recessed(),
  });

  const pillSlotStyle = () => ({
    translate: [xAnim, yAnim] as [AnimatedNode, AnimatedNode],
    cursor: dragging() ? ("grabbing" as const) : ("grab" as const),
    userSelect: "none" as const,
  });

  cleanup(() => {
    void xAnim.stop();
    void yAnim.stop();
  });

  const dragBounds = () => {
    const stage = stageSize();
    const pill = pillSize();
    const half = Math.max(0, (stage.width - pill.width) / 2 - DRAG_MARGIN);
    const maxY = Math.max(0, stage.height - DRAG_MARGIN - pill.height - PILL_TOP);
    return { minX: -half, maxX: half, minY: DRAG_MARGIN - PILL_TOP, maxY };
  };

  const resetOffset = () => {
    void xAnim.stop();
    void yAnim.stop();
    xAnim.set(0);
    yAnim.set(0);
    offset.set({ x: 0, y: 0 });
    dragStart = { x: 0, y: 0 };
    dragTarget = { x: 0, y: 0 };
  };

  const settleDrag = () => {
    if (!active) return;
    active = false;
    if (!moved) return;
    moved = false;
    dragging.set(false);
    offset.set({ x: dragTarget.x, y: dragTarget.y });
    if (reduceMotion()) {
      xAnim.set(dragTarget.x);
      yAnim.set(dragTarget.y);
      return;
    }
    const s = TONE_SPRINGS.gentle ?? { stiffness: 320, damping: 34, mass: 1 };
    void xAnim.spring(dragTarget.x, { stiffness: s.stiffness, damping: s.damping, mass: s.mass });
    void yAnim.spring(dragTarget.y, { stiffness: s.stiffness, damping: s.damping, mass: s.mass });
  };

  // Live pointer drag (Tone's framer-motion `drag` with `dragConstraints` +
  // `dragElastic: 0.08`, no momentum): the pill itself follows the pointer
  // while it is held, resists past the stage edges and springs back on release.
  // The responder is claimed on press so the offset is measured from where the
  // pointer went down; a press that lifts without moving stays a plain click.
  const panHandlers = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e: GestureResponderEvent) => {
      void xAnim.stop();
      void yAnim.stop();
      origin = { x: e.pageX, y: e.pageY };
      dragStart = { x: offset().x, y: offset().y };
      dragTarget = { x: dragStart.x, y: dragStart.y };
      active = true;
    },
    onPanResponderMove: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!active) return;
      const dx = g.moveX - origin.x;
      const dy = g.moveY - origin.y;
      if (!moved) {
        if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return;
        moved = true;
        dragging.set(true);
      }
      const b = dragBounds();
      const rawX = dragStart.x + dx;
      const rawY = dragStart.y + dy;
      dragTarget = {
        x: clampValue(rawX, b.minX, b.maxX),
        y: clampValue(rawY, b.minY, b.maxY),
      };
      const next = {
        x: resistValue(rawX, b.minX, b.maxX),
        y: resistValue(rawY, b.minY, b.maxY),
      };
      xAnim.set(next.x);
      yAnim.set(next.y);
      offset.set(next);
    },
    onPanResponderRelease: settleDrag,
    onPanResponderTerminate: settleDrag,
  }).panHandlers;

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
              resetOffset();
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
        onLayout={(e) => {
          const w = e.bounds.size.width;
          const h = e.bounds.size.height;
          if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 && (w !== stageSize().width || h !== stageSize().height)) {
            stageSize.set({ width: w, height: h });
          }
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
            style={pillSlotStyle()}
            onLayout={(e) => {
              const w = e.bounds.size.width;
              const h = e.bounds.size.height;
              if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 && (w !== pillSize().width || h !== pillSize().height)) {
                pillSize.set({ width: w, height: h });
              }
            }}
            {...panHandlers}
          >
            <ToneGlass
              testID="demo-gl-pill"
              tier="floating"
              media={media()}
              clarity={clarity()}
              rounded="pill"
              interactive
              glintMode="both"
              accessibilityLabel={zh() ? "玻璃胶囊演示，可拖动，按空格触发高光" : "Glass pill demo, draggable, press Space for the glint"}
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
          {zh() ? "拖动胶囊在照片上移动 · 悬停查看高光" : "Drag the pill around the photo · hover for the glint"}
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
