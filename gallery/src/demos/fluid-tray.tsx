import { signal, Text, token, View } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneFluidTray,
  ToneSwitch,
  toneFontFamily,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));

export function FluidTrayDemo() {
  const locale = signal<"en" | "zh">("en");
  const step = signal<"root" | "keys" | "confirm">("root");
  const autoRotate = signal(true);
  const copied = signal(false);
  const floatingOpen = signal(false);
  const log = signal("none");

  const zh = (): boolean => locale() === "zh";
  const statusLine = (): string => `${locale()} · step:${step()} · auto:${autoRotate()} · floating:${floatingOpen()} · log:${log()}`;
  const title = (): string =>
    step() === "root"
      ? zh()
        ? "工作区安全设置"
        : "Workspace Security"
      : step() === "keys"
        ? zh()
          ? "API 密钥管理"
          : "API Keys"
        : zh()
          ? "确认轮换密钥"
          : "Rotate Secret Key";
  const subtitle = (): string => (zh() ? "生产环境保险库" : "Production vault");
  const onBack = (): (() => void) | undefined =>
    step() === "keys" ? () => step.set("root") : step() === "confirm" ? () => step.set("keys") : undefined;

  const body = () =>
    step() === "root" ? (
      <View testID="demo-ft-body-root" style={{ gap: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderRadius: 10,
            backgroundColor: subtle(),
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: 500, color: ink() }}>
            {zh() ? "自动轮换策略" : "Auto-rotate tokens"}
          </Text>
          <ToneSwitch
            testID="demo-ft-auto"
            checked={autoRotate()}
            onCheckedChange={(next) => autoRotate.set(next)}
            accessibilityLabel={zh() ? "自动轮换策略" : "Auto-rotate tokens"}
          />
        </View>
        <ToneButton
          testID="demo-ft-manage"
          variant="secondary"
          size="sm"
          label={zh() ? "管理访问密钥 (2) →" : "Manage API keys (2) →"}
          onPress={() => step.set("keys")}
        />
      </View>
    ) : step() === "keys" ? (
      <View testID="demo-ft-body-keys" style={{ gap: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderRadius: 10,
            backgroundColor: subtle(),
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: ink() }}>sk_live_94f2•••a8c</Text>
          <ToneButton
            testID="demo-ft-copy"
            variant="ghost"
            size="xs"
            label={copied() ? "✓" : zh() ? "复制" : "Copy"}
            onPress={() => {
              copied.set(true);
              log.set("copy");
            }}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderRadius: 10,
            backgroundColor: subtle(),
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: ink() }}>sk_edge_22c1•••e09</Text>
          <ToneBadge tone="success" label="Active" />
        </View>
        <ToneButton
          testID="demo-ft-rotate"
          variant="destructive"
          size="sm"
          label={zh() ? "轮换生产密钥..." : "Rotate production key..."}
          onPress={() => step.set("confirm")}
        />
      </View>
    ) : (
      <View testID="demo-ft-body-confirm" style={{ gap: 10 }}>
        <Text style={{ fontSize: 14, lineHeight: 20, color: secondary() }}>
          {zh()
            ? "旧密钥将在 10 分钟宽限期后失效，请确认已更新环境变量。"
            : "The current key expires after a 10-minute grace window."}
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton
            testID="demo-ft-cancel"
            variant="secondary"
            size="sm"
            label={zh() ? "取消" : "Cancel"}
            onPress={() => step.set("keys")}
          />
          <ToneButton
            testID="demo-ft-confirm"
            variant="primary"
            size="sm"
            label={zh() ? "确认轮换" : "Confirm"}
            onPress={() => {
              log.set("rotate");
              step.set("root");
            }}
          />
        </View>
      </View>
    );

  return (
    <View testID="demo-ft" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneButton
            testID="demo-ft-open"
            size="sm"
            variant="secondary"
            label={zh() ? "打开底部浮层托盘" : "Open Floating Tray"}
            onPress={() => floatingOpen.set(true)}
          />
          <ToneButton
            testID="demo-ft-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
        </View>

        {/* Inline tray over a quiet obsidian-like stage */}
        <View
          testID="demo-ft-stage"
          style={{
            position: "relative",
            width: "100%",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 28,
            paddingHorizontal: 16,
            borderRadius: 22,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
            overflow: "hidden",
          }}
        >
          <View style={{ width: "100%", maxWidth: 384 }}>
            <ToneFluidTray
              testID="demo-ft-inline"
              open
              placement="inline"
              viewKey={step()}
              title={title()}
              subtitle={subtitle()}
              onBack={onBack()}
              locale={locale()}
            >
              {body()}
            </ToneFluidTray>
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-ft-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "同一表面在多级视图间形变 · 返回键反向过渡" : "One surface morphs across steps · back reverses the slide"}
          </Text>
          <ToneButton
            testID="demo-ft-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              step.set("root");
              copied.set(false);
              log.set("none");
            }}
          />
        </View>
        <Text testID="demo-ft-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {statusLine()}
        </Text>

        <ToneFluidTray
          testID="demo-ft-floating"
          open={floatingOpen()}
          onOpenChange={(next) => {
            log.set(`open:${next}`);
            floatingOpen.set(next);
          }}
          placement="bottom"
          viewKey={step()}
          title={title()}
          subtitle={subtitle()}
          onBack={onBack()}
          locale={locale()}
        >
          {body()}
        </ToneFluidTray>
      </View>
    </View>
  );
}
