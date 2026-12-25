import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMorphCard } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function MorphCardFixture() {
  const log = signal("none");
  const controlled = signal(false);
  const push = (entry: string) => log.set(append(log(), entry));

  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <Text>MorphCard fixtures</Text>
        <View
          testID="mc-scheme"
          role="button"
          accessibilityLabel="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
        >
          <Text>Toggle scheme</Text>
        </View>
        <Text testID="mc-log">{log()}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 260 }}>
          <ToneMorphCard
            testID="mc-basic"
            id="basic"
            title="Release notes"
            meta="12 updates"
            summary="Unified optical tokens and keyboard polish across every component, ready to review in one place."
            detail="Full changelog and migration guide inside. Every semantic colour, radius, shadow and motion parameter derives from the shared schema."
            badge={<Text testID="mc-badge-jsx" style={{ fontSize: 12, color: String(token("tone-ink")) }}>Pass</Text>}
            locale="en"
            onOpenChange={(v) => push(`basic:${v}`)}
          />
        </View>
        <View style={{ width: 260 }}>
          <ToneMorphCard
            testID="mc-zh"
            id="zh"
            title="设计令牌审计"
            meta="今日更新"
            summary="点击卡片平滑展开详情，比例差异大时自动切换为无拉伸裁切过渡。"
            detail="所有语义颜色、圆角、阴影与微动效参数统一由单一 schema 派生，确保明暗双模一致性。"
            maxWidth="sm"
            locale="zh-CN"
            onOpenChange={(v) => push(`zh:${v}`)}
          />
        </View>
        <View style={{ width: 260 }}>
          <ToneMorphCard
            testID="mc-rtl"
            id="rtl"
            title="RTL card"
            meta="meta"
            summary="Right to left layout card with mirrored header order and start alignment."
            detail="Expanded detail in right to left direction."
            locale="ar"
            onOpenChange={(v) => push(`rtl:${v}`)}
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 280 }}>
          <ToneMorphCard
            testID="mc-controlled"
            id="controlled"
            title="Controlled card"
            meta="Remote open"
            badge="New"
            summary="Opened and closed from outside through the controlled open prop."
            detail="The parent owns the open state; close requests report onOpenChange(false) and wait for the parent to update."
            maxWidth="lg"
            locale="en"
            open={controlled()}
            onOpenChange={(v) => {
              push(`controlled:${v}`);
              controlled.set(v);
            }}
          />
        </View>
        <View style={{ width: 480 }}>
          <ToneMorphCard
            testID="mc-wide"
            id="wide"
            title="Wide strip card 480"
            summary="Short summary on a wide card pushes the aspect ratio guard into clip mode."
            detail="Clip-mode detail sits inside the floating panel without sharing bounds with the card."
            maxWidth="md"
            locale="en"
            onOpenChange={(v) => push(`wide:${v}`)}
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
        <View style={{ width: 260 }}>
          <ToneMorphCard
            testID="mc-jsx"
            id="jsx"
            title="Custom slots"
            meta="JSX body"
            summary={
              <Text testID="mc-jsx-summary-text" style={{ fontSize: 13, color: String(token("tone-ink")) }}>
                Custom summary rendered as passed
              </Text>
            }
            detail={
              <Text testID="mc-jsx-detail-text" style={{ fontSize: 14, color: String(token("tone-ink")) }}>
                Custom expanded detail rendered as passed
              </Text>
            }
            locale="en"
            onOpenChange={(v) => push(`jsx:${v}`)}
          />
        </View>
        <View style={{ width: 240 }}>
          <ToneMorphCard
            testID="mc-xl"
            id="xl"
            title="XL panel"
            meta="maxWidth xl"
            summary="A narrow tall card that keeps the shared-bounds layout mode while expanding to an xl panel."
            detail="Expanded panel max width is 576pt, clamped by the 16pt viewport gutter when the window is narrower."
            maxWidth="xl"
            locale="en"
            onOpenChange={(v) => push(`xl:${v}`)}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <View
            testID="mc-open-controlled"
            role="button"
            accessibilityLabel="Open controlled"
            onPress={() => controlled.set(true)}
            style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
          >
            <Text>Open controlled</Text>
          </View>
          <View
            testID="mc-close-controlled"
            role="button"
            accessibilityLabel="Close controlled"
            onPress={() => controlled.set(false)}
            style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
          >
            <Text>Close controlled</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MorphCardFixture />
  </Window>
));
