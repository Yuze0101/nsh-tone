import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneFluidTray, ToneSwitch } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const accentSoft = () => String(token("tone-accent-soft"));
const accentInk = () => String(token("tone-accent-ink"));
const bg = () => String(token("tone-bg"));

export function FluidTrayFixture() {
  const inlineView = signal<"root" | "keys" | "confirm">("root");
  const floatingOpen = signal(false);
  const centerOpen = signal(false);
  const onlineOpen = signal(false);
  const inlineOpen = signal(true);
  const autoRotate = signal(true);
  const copied = signal(false);
  const rotateOpen = signal(false);
  const log = signal("none");

  const inlineTitle = () =>
    inlineView() === "root" ? "Workspace Security" : inlineView() === "keys" ? "API Keys" : "Rotate Secret Key";
  const inlineBack = () =>
    inlineView() === "keys" ? () => inlineView.set("root") : inlineView() === "confirm" ? () => inlineView.set("keys") : undefined;

  const renderBody = (view: "root" | "keys" | "confirm") =>
    view === "root" ? (
      <View testID="ft-inline-root" style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 10, backgroundColor: subtle(), paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ fontSize: 14, color: ink() }}>Auto-rotate tokens</Text>
          <ToneSwitch checked={autoRotate()} onCheckedChange={(next) => autoRotate.set(next)} accessibilityLabel="Auto-rotate tokens" />
        </View>
        <ToneButton testID="ft-inline-next" variant="secondary" size="sm" onPress={() => inlineView.set("keys")}>
          <Text style={{ fontSize: 14, color: ink() }}>Manage API keys (2) →</Text>
        </ToneButton>
      </View>
    ) : view === "keys" ? (
      <View testID="ft-inline-keys" style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 10, backgroundColor: subtle(), paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ fontSize: 13, color: ink() }}>sk_live_94f2•••a8c</Text>
          <ToneButton testID="ft-inline-copy" variant="ghost" size="xs" label={copied() ? "✓" : "Copy"} onPress={() => copied.set(true)} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 10, backgroundColor: subtle(), paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ fontSize: 13, color: ink() }}>sk_edge_22c1•••e09</Text>
          <ToneBadge tone="success" label="Active" />
        </View>
        <ToneButton testID="ft-inline-rotate" variant="destructive" size="sm" label="Rotate production key..." onPress={() => inlineView.set("confirm")} />
      </View>
    ) : (
      <View testID="ft-inline-confirm" style={{ gap: 10 }}>
        <Text style={{ fontSize: 14, color: secondary() }}>The current key expires after a 10-minute grace window.</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton testID="ft-inline-cancel" variant="secondary" size="sm" label="Cancel" onPress={() => inlineView.set("keys")} />
          <ToneButton testID="ft-inline-confirm-btn" variant="primary" size="sm" label="Confirm" onPress={() => inlineView.set("root")} />
        </View>
      </View>
    );

  return (
    <View testID="ft-root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg() }}>
      <Text testID="ft-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Fluid tray fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton testID="ft-open-bottom" size="sm" variant="secondary" label="Open Floating Tray" onPress={() => floatingOpen.set(true)} />
        <ToneButton testID="ft-open-center" size="sm" variant="secondary" label="Open center" onPress={() => centerOpen.set(true)} />
        <ToneButton testID="ft-open-online" size="sm" variant="secondary" label="Open online" onPress={() => onlineOpen.set(true)} />
        <ToneButton testID="ft-toggle-inline" size="sm" variant="secondary" label={inlineOpen() ? "Hide inline" : "Show inline"} onPress={() => inlineOpen.set(!inlineOpen())} />
        <ToneButton testID="ft-close-online" size="sm" variant="ghost" label="Close online" onPress={() => onlineOpen.set(false)} />
      </View>
      <Text testID="ft-log" style={{ fontSize: 12, color: muted() }}>{`Log: ${log()}`}</Text>
      <Text testID="ft-inline-view" style={{ fontSize: 12, color: muted() }}>{`inline ${inlineView()} copied ${copied()}`}</Text>

      {/* Inline always-mounted tray */}
      <View style={{ width: 384 }}>
        <ToneFluidTray
          testID="ft-inline-panel"
          open={inlineOpen()}
          placement="inline"
          viewKey={inlineView()}
          title={inlineTitle()}
          subtitle="Production vault"
          onBack={inlineBack()}
          locale="en"
        >
          {renderBody(inlineView())}
        </ToneFluidTray>
      </View>

      {/* Bottom floating tray (toggled) */}
      <ToneFluidTray
        testID="ft-bottom"
        open={floatingOpen()}
        onOpenChange={(next) => {
          log.set(`bottom ${next}`);
          floatingOpen.set(next);
        }}
        placement="bottom"
        viewKey={inlineView()}
        title={inlineTitle()}
        subtitle="Production vault"
        onBack={inlineBack()}
        locale="en"
      >
        {renderBody(inlineView())}
      </ToneFluidTray>

      {/* Centred floating tray, solid surface */}
      <ToneFluidTray
        testID="ft-center"
        open={centerOpen()}
        onOpenChange={(next) => {
          log.set(`center ${next}`);
          centerOpen.set(next);
        }}
        placement="center"
        surface="solid"
        maxWidth={360}
        viewKey={inlineView()}
        title="Security"
        locale="en"
      >
        <Text style={{ fontSize: 14, color: ink() }}>Centered solid tray</Text>
      </ToneFluidTray>

      {/* Bottom floating tray with showClose=false and dismissible=false */}
      <ToneFluidTray
        testID="ft-online"
        open={onlineOpen()}
        onOpenChange={(next) => {
          log.set(`online ${next}`);
          onlineOpen.set(next);
        }}
        placement="bottom"
        dismissible={false}
        showClose={false}
        viewKey="only"
        title="No dismiss"
        locale="en"
      >
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 14, color: ink() }}>Locked tray</Text>
          <ToneButton testID="ft-online-self" size="sm" variant="secondary" label="Dismiss externally" onPress={() => onlineOpen.set(false)} />
        </View>
      </ToneFluidTray>

      <ToneButton testID="ft-open-rotate" size="sm" variant="secondary" label="Open rotate" onPress={() => rotateOpen.set(true)} />
      <ToneFluidTray
        testID="ft-zh"
        open={rotateOpen()}
        onOpenChange={rotateOpen.set}
        placement="bottom"
        viewKey="zh"
        title="工作区安全设置"
        locale="zh"
      >
        <Text style={{ fontSize: 14, color: ink() }}>中文托盘</Text>
      </ToneFluidTray>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FluidTrayFixture />
  </Window>
));
