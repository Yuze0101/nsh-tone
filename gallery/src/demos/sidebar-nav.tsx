import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneSidebarNav, type ToneSidebarNavGroup } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function groupsFor(zh: boolean): ReadonlyArray<ToneSidebarNavGroup> {
  return [
    {
      label: zh ? "工作区" : "Workspace",
      items: [
        { id: "inbox", label: zh ? "收件箱" : "Inbox", icon: "bell", badge: 4 },
        {
          id: "projects",
          label: zh ? "项目" : "Projects",
          icon: "layers",
          children: [
            { id: "website", label: zh ? "官网" : "Website" },
            { id: "mobile", label: zh ? "移动端" : "Mobile", badge: 2 },
          ],
        },
        { id: "members", label: zh ? "成员" : "Members", icon: "heart" },
        { id: "settings", label: zh ? "设置" : "Settings", icon: "settings" },
      ],
    },
    {
      label: zh ? "管理" : "Manage",
      items: [
        { id: "billing", label: zh ? "账单" : "Billing", icon: "file-text", badge: "Pro" },
        { id: "audit", label: zh ? "审计日志" : "Audit log", icon: "shield-check" },
      ],
    },
  ];
}

/**
 * Gallery demo for `sidebar-nav` (ToneSidebarNav): an interactive expanded
 * rail with badges and collapsible Projects children beside a collapsed
 * icon-only rail (right-side tooltips and Projects flyout), sharing one active
 * id and an EN/中文 locale toggle.
 */
export function SidebarNavDemo() {
  const active = signal("inbox");
  const last = signal("none");
  const zh = signal(false);
  const pick = (source: string, id: string) => {
    active.set(id);
    last.set(`${source}:${id}`);
  };
  return (
    <View testID="demo-sn-wrap" style={{ gap: 12, alignItems: "flex-start" }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View
          style={{
            width: 230,
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneSidebarNav
            testID="demo-sn-expanded"
            groups={groupsFor(zh())}
            activeId={active()}
            locale={zh() ? "zh-CN" : "en"}
            onSelect={(id) => pick("expanded", id)}
          />
        </View>
        <View
          style={{
            width: 76,
            padding: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            backgroundColor: String(token("tone-bg-surface")),
          }}
        >
          <ToneSidebarNav
            testID="demo-sn-collapsed"
            groups={groupsFor(zh())}
            activeId={active()}
            collapsed
            locale={zh() ? "zh-CN" : "en"}
            onSelect={(id) => pick("collapsed", id)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-sn-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "English" : "中文"}
          onPress={() => zh.set(!zh())}
        />
        <Text testID="demo-sn-status" style={{ fontSize: 12, color: muted() }}>
          {`active ${active()} · last ${last()}`}
        </Text>
      </View>
    </View>
  );
}
