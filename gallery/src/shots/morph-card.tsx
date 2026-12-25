import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneMorphCard, toneFontFamily } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

function MorphCardShot() {
  const noop = () => {};
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: ink(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneMorphCard
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted(),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI morphing card · shared bounds · aspect guardrail clip morph · floating dialog
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 350 }}>
          <ToneMorphCard
            testID="shot-mc-token"
            id="shot-token"
            title="Design token audit"
            meta="Updated today"
            badge={<ToneBadge tone="success" dot label="Pass" />}
            summary="Unified optical tokens and keyboard polish across every surface."
            detail="All semantic colour, radius, shadow and motion parameters derive from a single schema for light and dark parity."
            locale="en"
            onOpenChange={noop}
          />
        </View>
        <View style={{ width: 350 }}>
          <ToneMorphCard
            testID="shot-mc-notes"
            id="shot-notes"
            title="v1.3 Release notes"
            meta="12 updates"
            badge={<ToneBadge tone="neutral" label="New" />}
            summary="Shared-bounds cards glide into a floating detail dialog, switching to clip when ratios diverge."
            detail="Full changelog and migration guide inside. Long content stays inside the viewport's height budget."
            locale="en"
            onOpenChange={noop}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 350 }}>
          <ToneMorphCard
            testID="shot-mc-zh"
            id="shot-zh"
            title="设计令牌审计"
            meta="今日更新"
            badge={<ToneBadge tone="accent" label="新" />}
            summary="点击卡片平滑展开详情，比例差异大时自动切换为无拉伸裁切过渡。"
            detail="所有语义颜色、圆角、阴影与微动效参数统一由单一 schema 派生。"
            locale="zh-CN"
            onOpenChange={noop}
          />
        </View>
        <View style={{ width: 350 }}>
          <ToneMorphCard
            testID="shot-mc-rtl"
            id="shot-rtl"
            title="RTL card"
            meta="dir rtl"
            badge={<ToneBadge tone="info" label="RTL" />}
            summary="Right-to-left card with a mirrored header row and start-aligned text."
            detail="Expanded detail body follows the right-to-left reading direction."
            locale="ar"
            onOpenChange={noop}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MorphCardShot />
  </Window>
));
