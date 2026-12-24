import { signal, Text, View, token } from "nsh";
import { ToneTreeView, popoverDescriptionStyle, popoverLook, popoverTitleStyle, type ToneTreeNode } from "nsh-tone";

/**
 * Gallery demo for `tree-view` (ToneTreeView): a file tree with folder/file
 * icons and mono labels, plus a checkable permissions tree with bottom-up
 * checkbox cascade, reporting selection, expansion and checked ids.
 */
export function TreeViewDemo(
  props: { initialSelected?: string; initialExpanded?: string[]; initialChecked?: string[] } = {},
) {
  const selected = signal(props.initialSelected ?? "button.tsx");
  const expanded = signal<string[]>(props.initialExpanded ?? ["src", "ui"]);
  const checked = signal<string[]>(props.initialChecked ?? ["docs"]);
  const files: ToneTreeNode[] = [
    {
      id: "src",
      label: "src",
      kind: "folder",
      children: [
        { id: "main.tsx", label: "main.tsx", kind: "file" },
        {
          id: "ui",
          label: "ui",
          kind: "folder",
          children: [
            { id: "button.tsx", label: "button.tsx", kind: "file", badge: "Tone" },
            { id: "card.tsx", label: "card.tsx", kind: "file" },
          ],
        },
      ],
    },
    { id: "README.md", label: "README.md", kind: "file" },
  ];
  const permissions: ToneTreeNode[] = [
    {
      id: "workspace",
      label: "Workspace",
      children: [
        {
          id: "read",
          label: "Read",
          children: [
            { id: "docs", label: "Docs" },
            { id: "source", label: "Source" },
          ],
        },
        { id: "write", label: "Write" },
        { id: "admin", label: "Admin", disabled: true },
      ],
    },
    { id: "notify", label: "Notifications" },
  ];
  const descStyle = () => ({ fontSize: 13, color: String(token("tone-ink-muted")) });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Tree view 树形目录</Text>
          <Text
            testID="demo-tree-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {`Selected: ${selected()} · ${expanded().length} open`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          A Tone tree: 12pt turning chevrons, 14pt indent guides, mono file rows and checkable permissions with leaf-truth cascade.
        </Text>
        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: String(token("tone-border")), paddingVertical: 4 }}>
          <ToneTreeView
            testID="demo-tree"
            nodes={files}
            accessibilityLabel="Project files"
            selectedId={selected()}
            expandedIds={expanded()}
            onSelect={(next) => selected.set(next)}
            onExpandedChange={(ids) => expanded.set(ids)}
          />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: String(token("tone-ink-secondary")) }}>Permissions · 权限</Text>
          <Text
            testID="demo-tree-check-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {`Checked: ${checked().join(",") || "none"}`}
          </Text>
        </View>
        <ToneTreeView
          testID="demo-tree-check"
          nodes={permissions}
          accessibilityLabel="Permissions"
          defaultExpanded={["workspace", "read"]}
          checkable
          checkedIds={checked()}
          onCheckedChange={(ids) => checked.set(ids)}
        />
        <Text testID="demo-tree-hint" style={descStyle()}>
          Space toggles a focused checkbox row; Right/Left expand/collapse; typing jumps by label.
        </Text>
      </View>
    </View>
  );
}
