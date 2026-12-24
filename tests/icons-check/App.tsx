import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneIcon,
  ToneIconBell,
  ToneIconTrash,
  ToneIconSend,
  ToneIconSearch,
  ToneIconSettings,
  ToneIconRefresh,
  ToneIconCheck,
  ToneIconCopy,
  ToneIconSparkles,
  ToneIconSunMoon,
  ToneIconLock,
  ToneIconMenu,
  ToneIconHeart,
  ToneIconBookmark,
  ToneIconFolder,
  ToneIconTerminal,
  ToneIconDownload,
  ToneIconUpload,
  ToneIconEye,
  ToneIconZap,
  ToneIconShield,
  ToneIconPlus,
  ToneIconArrowRight,
  ToneIconLayers,
  TONE_ICON_SIZES,
  LUCIDE_ICON_NAMES,
  toneIconSvgDataUri,
  toneIconNameFor,
  ToneThemeController,
} from "nsh-tone";

function App() {
  const step = signal(0);
  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneIcon testID="icon-12" name="search" size={12} />
        <ToneIcon testID="icon-14" name="search" size={14} />
        <ToneIcon testID="icon-16" name="search" size={16} />
        <ToneIcon testID="icon-20" name="search" size={20} />
        <ToneIcon testID="icon-24" name="search" size={24} />
        <ToneIcon testID="icon-xs" name="bell" size="xs" />
        <ToneIcon testID="icon-sm" name="bell" size="sm" />
        <ToneIcon testID="icon-md" name="bell" size="md" />
        <ToneIcon testID="icon-lg" name="bell" size="lg" />
        <ToneIcon testID="icon-xl" name="bell" size="xl" />
      </View>
      <View style={{ flexDirection: "row", gap: 4, flexWrap: "wrap" }}>
        <ToneIcon testID="n-bell" name="bell" />
        <ToneIcon testID="n-trash" name="trash" />
        <ToneIcon testID="n-send" name="send" />
        <ToneIcon testID="n-search" name="search" />
        <ToneIcon testID="n-settings" name="settings" />
        <ToneIcon testID="n-refresh" name="refresh-cw" />
        <ToneIcon testID="n-check" name="check" />
        <ToneIcon testID="n-copy" name="copy" />
        <ToneIcon testID="n-cpu" name="cpu" />
        <ToneIcon testID="n-sunmoon" name="sun-moon" />
        <ToneIcon testID="n-lock" name="lock" />
        <ToneIcon testID="n-menu" name="menu" />
        <ToneIcon testID="n-heart" name="heart" />
        <ToneIcon testID="n-bookmark" name="bookmark" />
        <ToneIcon testID="n-folder" name="folder" />
        <ToneIcon testID="n-terminal" name="terminal" />
        <ToneIcon testID="n-download" name="download" />
        <ToneIcon testID="n-upload" name="upload" />
        <ToneIcon testID="n-eye" name="eye" />
        <ToneIcon testID="n-zap" name="zap" />
        <ToneIcon testID="n-shield" name="shield-check" />
        <ToneIcon testID="n-plus" name="plus" />
        <ToneIcon testID="n-arrow-right" name="arrow-right" />
        <ToneIcon testID="n-layers" name="layers" />
        <ToneIcon testID="n-warning" name="triangle-alert" />
        <ToneIcon testID="n-error" name="circle-alert" />
        <ToneIcon testID="n-success" name="circle-check" />
        <ToneIcon testID="n-close" name="x" />
        <ToneIcon testID="n-chevron-down" name="chevron-down" />
        <ToneIcon testID="n-chevron-right" name="chevron-right" />
      </View>
      <View style={{ flexDirection: "row", gap: 4 }}>
        <ToneIconBell testID="named-bell" tint={token("tone-danger")} />
        <ToneIconTrash testID="named-trash" size="lg" tint={token("tone-danger-ink")} />
        <ToneIconSend testID="named-send" />
        <ToneIconSearch testID="named-search" />
        <ToneIconSettings testID="named-settings" />
        <ToneIconRefresh testID="named-refresh" />
        <ToneIconCheck testID="named-check" />
        <ToneIconCopy testID="named-copy" />
        <ToneIconSparkles testID="named-sparkles" />
        <ToneIconSunMoon testID="named-sunmoon" />
        <ToneIconLock testID="named-lock" />
        <ToneIconMenu testID="named-menu" />
        <ToneIconHeart testID="named-heart" />
        <ToneIconBookmark testID="named-bookmark" />
        <ToneIconFolder testID="named-folder" />
        <ToneIconTerminal testID="named-terminal" />
        <ToneIconDownload testID="named-download" />
        <ToneIconUpload testID="named-upload" />
        <ToneIconEye testID="named-eye" />
        <ToneIconZap testID="named-zap" />
        <ToneIconShield testID="named-shield" />
        <ToneIconPlus testID="named-plus" />
        <ToneIconArrowRight testID="named-arrow-right" />
        <ToneIconLayers testID="named-layers" />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneIcon testID="abs-16" name="search" size={16} strokeWidth={1.5} absoluteStrokeWidth />
        <ToneIcon testID="thick" name="heart" size={20} strokeWidth={2.25} tint={token("tone-accent")} />
        <ToneIcon testID="sized" name="layers" size="xl" />
      </View>
      <Text testID="counts">{`${LUCIDE_ICON_NAMES.length}/${TONE_ICON_SIZES.xl}/${toneIconNameFor("warning")}`}</Text>
      <Text testID="svg">{toneIconSvgDataUri("bell", { tint: "#123456", strokeWidth: 1.5 }).slice(0, 60)}</Text>
      <View testID="cycle" onPress={() => ToneThemeController.setAccent(step() % 2 === 0 ? "cobalt" : "crimson")}>
        <Text>cycle</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
