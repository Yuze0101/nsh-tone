import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTreeView, type ToneTreeNode } from "nsh-tone";

function TreeViewFixture() {
  const log = signal("none");
  const expandedLog = signal("none");
  const selected = signal("runtime");
  const expanded = signal(["eng", "platform"]);
  const checked = signal<string[]>([]);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const note = (line: string) => log.set(line);

  const orgNodes: ToneTreeNode[] = [
    {
      id: "eng",
      label: "Engineering",
      badge: "12",
      children: [
        {
          id: "platform",
          label: "Platform",
          children: [
            { id: "runtime", label: "Runtime" },
            { id: "renderer", label: "Renderer", disabled: true },
          ],
        },
        { id: "product", label: "Product" },
      ],
    },
    { id: "design", label: "Design", badge: "4" },
    { id: "ops", label: "Operations", disabled: true },
  ];

  const fileNodes: ToneTreeNode[] = [
    {
      id: "src",
      label: "src",
      kind: "folder",
      children: [
        { id: "main", label: "main.tsx", kind: "file" },
        {
          id: "ui",
          label: "ui",
          kind: "folder",
          children: [{ id: "button", label: "button.tsx", kind: "file" }],
        },
      ],
    },
    { id: "readme", label: "README.md", kind: "file" },
  ];

  const checkNodes: ToneTreeNode[] = [
    {
      id: "permissions",
      label: "Permissions",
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

  const manyNodes: ToneTreeNode[] = Array.from({ length: 130 }, (_, i) => ({
    id: `n${i}`,
    label: `Row ${i + 1}`,
    badge: i === 0 ? "new" : undefined,
  }));

  const iconNodes: ToneTreeNode[] = [
    { id: "layers", label: "Layers", icon: <Text>◆</Text>, badge: "2" },
    { id: "cpu", label: "Compute" },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Tree view fixtures</Text>
      <View style={{ width: 320 }}>
        <ToneTreeView
          testID="tv-default"
          nodes={orgNodes}
          accessibilityLabel="Organisation"
          selectedId={selected()}
          expandedIds={expanded()}
          onSelect={(next) => {
            selected.set(next);
            note(`select ${next}`);
          }}
          onExpandedChange={(ids) => {
            expanded.set(ids);
            expandedLog.set(ids.join(","));
          }}
        />
      </View>
      <View style={{ width: 320 }}>
        <ToneTreeView
          testID="tv-files"
          nodes={fileNodes}
          defaultExpanded={["src"]}
          onSelect={(next) => note(`file ${next}`)}
          onExpandedChange={(ids) => expandedLog.set(ids.join(","))}
        />
      </View>
      <View style={{ width: 320 }}>
        <ToneTreeView
          testID="tv-check"
          nodes={checkNodes}
          defaultExpanded={["permissions", "read"]}
          checkable
          checkedIds={checked()}
          onCheckedChange={(ids) => {
            checked.set(ids);
            note(`checked ${ids.join(",")}`);
          }}
        />
      </View>
      <View style={{ width: 320 }}>
        <ToneTreeView
          testID="tv-uncontrolled-check"
          nodes={checkNodes}
          defaultExpanded={["permissions"]}
          checkable
          defaultCheckedIds={["docs"]}
          onCheckedChange={(ids) => note(`uncontrolled ${ids.join(",")}`)}
        />
      </View>
      <View style={{ width: 320 }}>
        <ToneTreeView
          testID="tv-icons"
          nodes={iconNodes}
          renderIcon={() => <Text>●</Text>}
          onSelect={(next) => note(`icon ${next}`)}
        />
      </View>
      <View style={{ width: 320 }}>
        <ToneTreeView testID="tv-many" nodes={manyNodes} onSelect={(next) => note(`many ${next}`)} />
      </View>
      <Text testID="log">{`Log: ${log()}`}</Text>
      <Text testID="expanded-log">{`Expanded: ${expandedLog()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TreeViewFixture /></Window>);
