import { signal, Text, token, View } from "nsh";
import { ToneBreadcrumb, ToneButton } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const COLLAPSED = [
  { label: "工作区", href: "#workspace" },
  { label: "文档", onClick: () => {} },
  { label: "指南", href: "/guides" },
  { label: "接口", href: "https://example.com/api" },
  { label: "组件", href: "/components" },
  { label: "按钮" },
];

/**
 * Gallery demo for `breadcrumb` (ToneBreadcrumb): an interactive trail whose
 * links trim the depth (restore puts Button back), plus a medium-size trail
 * and a Chinese six-crumb trail collapsed behind an ellipsis menu.
 */
export function BreadcrumbDemo() {
  const depth = signal(3);
  const last = signal("none");
  const trail = () =>
    [
      { label: "Workspace", href: "#workspace", icon: "folder" as const, onClick: () => { depth.set(1); last.set("Workspace"); } },
      { label: "Components", href: "#components", onClick: () => { depth.set(2); last.set("Components"); } },
      { label: "Button" },
    ].slice(0, depth());
  return (
    <View testID="demo-bc-wrap" style={{ gap: 12, alignItems: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 30 }}>
        <ToneBreadcrumb testID="demo-bc" items={trail()} />
        {depth() < 3 ? (
          <ToneButton
            testID="demo-bc-restore"
            size="sm"
            variant="secondary"
            label="Restore"
            onPress={() => {
              depth.set(3);
              last.set("Restore");
            }}
          />
        ) : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
        <ToneBreadcrumb
          testID="demo-bc-md"
          size="md"
          items={[
            { label: "Docs", href: "#docs" },
            { label: "UI", href: "#ui" },
            { label: "Breadcrumb" },
          ]}
        />
        <ToneBreadcrumb
          testID="demo-bc-collapsed"
          maxItems={4}
          locale="zh"
          items={COLLAPSED.map((item) =>
            item.label === "文档"
              ? { label: "文档", onClick: () => last.set("文档") }
              : item
          )}
          onNavigate={(href, item) => last.set(`nav ${href} ${item.label}`)}
        />
      </View>
      <Text testID="demo-bc-status" style={{ fontSize: 12, color: muted() }}>
        {`depth ${depth()} · last ${last()}`}
      </Text>
    </View>
  );
}
