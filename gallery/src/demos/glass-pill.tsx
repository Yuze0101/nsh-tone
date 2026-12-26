import { Image, signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneGlassPill,
  ToneIcon,
  ToneKbd,
  ToneSegmentedControl,
  toneFontFamily,
  type ToneGlassClarity,
} from "nsh-tone";
import photo from "../assets/lightbox-2.png";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const successInk = () => String(token("tone-success-ink"));
const border = () => String(token("tone-border"));
const recessed = () => String(token("tone-bg-recessed"));

type Selected = "optics" | "search" | "live" | "none";
type Surface = "floating" | "media-clear" | "media-frosted" | "media-tinted";

const SURFACES: ReadonlyArray<{ value: Surface; label: string }> = [
  { value: "floating", label: "paper" },
  { value: "media-clear", label: "media · clear" },
  { value: "media-frosted", label: "media · frosted" },
  { value: "media-tinted", label: "media · tinted" },
];

export function GlassPillDemo() {
  const locale = signal<"en" | "zh">("en");
  const selected = signal<Selected>("optics");
  const surface = signal<Surface>("floating");
  const presses = signal(0);

  const zh = (): boolean => locale() === "zh";
  const media = (): boolean => surface() !== "floating";
  const clarity = (): ToneGlassClarity | undefined =>
    surface() === "media-clear" ? "clear" : surface() === "media-frosted" ? "frosted" : surface() === "media-tinted" ? "tinted" : undefined;
  const statusLine = (): string => `${locale()} · selected:${selected()} · ${surface()} · presses:${presses()}`;
  const ring = (id: Selected) => selected() === id;

  const pick = (id: Selected) => {
    selected.set(id);
    presses.set(presses() + 1);
  };

  return (
    <View testID="demo-gp" style={{ gap: 12, width: "100%" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneButton
            testID="demo-gp-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "清除选择" : "Clear selection"}
            onPress={() => {
              selected.set("none");
              presses.set(0);
            }}
          />
          <ToneButton
            testID="demo-gp-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>
        <Text
          testID="demo-gp-readout"
          style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}
        >
          {`${surface()} · ${ring("optics") ? "optics" : ring("search") ? "search" : ring("live") ? "live" : "none"}`}
        </Text>
      </View>

      <View
        testID="demo-gp-stage"
        style={{
          position: "relative",
          width: "100%",
          height: 260,
          borderRadius: 22,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: border(),
          overflow: "hidden",
          backgroundColor: recessed(),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          testID="demo-gp-photo"
          src={photo}
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <ToneGlassPill
            testID="demo-gp-optics"
            interactive
            media={media()}
            clarity={clarity()}
            selected={ring("optics")}
            icon={<ToneIcon name="layers" size={14} tint={ink()} />}
            accessibilityLabel={zh() ? "光学图层" : "Optics Layer"}
            onPress={() => pick("optics")}
          >
            {zh() ? "光学图层" : "Optics Layer"}
          </ToneGlassPill>
          <ToneGlassPill
            testID="demo-gp-search"
            interactive
            media={media()}
            clarity={clarity()}
            selected={ring("search")}
            icon={<ToneIcon name="search" size={14} tint={ink()} />}
            badge={<ToneKbd keys={["⌘", "K"]} variant="flat" size="sm" />}
            accessibilityLabel={zh() ? "快捷搜索" : "Quick Search"}
            onPress={() => pick("search")}
          >
            {zh() ? "快捷搜索" : "Quick Search"}
          </ToneGlassPill>
          <ToneGlassPill
            testID="demo-gp-live"
            interactive
            media={media()}
            clarity={clarity()}
            selected={ring("live")}
            icon={<ToneIcon name="zap" size={14} tint={successInk()} />}
            badge={surface() === "floating" ? (zh() ? "新" : "New") : undefined}
            accessibilityLabel={zh() ? "实时同步" : "Live Sync"}
            onPress={() => pick("live")}
          >
            {zh() ? "实时同步" : "Live Sync"}
          </ToneGlassPill>
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <ToneSegmentedControl
          testID="demo-gp-surfaces"
          size="sm"
          locale="en"
          accessibilityLabel="Pill surface"
          value={surface()}
          onChange={(next) => surface.set(next as Surface)}
          options={SURFACES}
        />
        <Text testID="demo-gp-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {zh() ? "点击胶囊切换选中描边 · 悬停查看高光" : "Click a capsule to move the accent ring · hover for the glint"}
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <ToneGlassPill testID="demo-gp-plain">Plain capsule</ToneGlassPill>
        <ToneGlassPill testID="demo-gp-count" badge={3}>Inbox</ToneGlassPill>
        <ToneGlassPill testID="demo-gp-hover" interactive glintMode="both" badge="Beta">
          Hover glint
        </ToneGlassPill>
        <ToneGlassPill testID="demo-gp-bar" tier="bar" badge="⌘P">
          Bar tier
        </ToneGlassPill>
        <Text testID="demo-gp-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {statusLine()}
        </Text>
      </View>
    </View>
  );
}
