import { signal, Text, token, View } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneVirtualDataGrid,
  popoverDescriptionStyle,
  popoverTitleStyle,
  type ToneVirtualGridColumn,
} from "nsh-tone";

type NodeRow = {
  id: string;
  service: string;
  region: string;
  latencyMs: number;
  requests: number;
  status: string;
};

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

const SERVICES = ["gateway", "auth", "search", "billing"] as const;
const REGIONS = ["hkg-edge", "sin-edge", "fra-edge", "nyc-edge"] as const;

const NODES: NodeRow[] = Array.from({ length: 200 }, (_, i) => ({
  id: `node-${String(i + 1).padStart(3, "0")}`,
  service: SERVICES[i % SERVICES.length]!,
  region: REGIONS[i % REGIONS.length]!,
  latencyMs: 12 + (i % 45),
  requests: 1000 + i * 37,
  status: i % 9 === 0 ? "degraded" : i % 13 === 0 ? "offline" : "healthy",
}));

const COLUMNS: ToneVirtualGridColumn<NodeRow>[] = [
  {
    id: "id",
    header: "Node",
    accessorKey: "id",
    size: 108,
    footer: (rows) => `${rows.length} nodes`,
  },
  { id: "service", header: "Svc", accessorKey: "service", size: 98 },
  { id: "region", header: "Region", accessorKey: "region", size: 112 },
  {
    id: "latencyMs",
    header: "P95",
    accessorKey: "latencyMs",
    size: 96,
    align: "right",
    numeric: true,
    cell: (row) => `${row.latencyMs}ms`,
    footer: (rows) =>
      rows.length === 0
        ? "—"
        : `avg ${Math.round(rows.reduce((sum, row) => sum + row.latencyMs, 0) / rows.length)}ms`,
  },
  {
    id: "requests",
    header: "Reqs",
    accessorKey: "requests",
    size: 100,
    align: "right",
    numeric: true,
    footer: (rows) => String(rows.reduce((sum, row) => sum + row.requests, 0)),
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    size: 130,
    cell: (row) => (
      <ToneBadge
        testID={`demo-vdg-badge-${row.id}`}
        tone={row.status === "healthy" ? "success" : row.status === "degraded" ? "warning" : "danger"}
        size="sm"
        label={row.status}
      />
    ),
    filterOptions: [
      { value: "healthy", label: "Healthy" },
      { value: "degraded", label: "Degraded" },
      { value: "offline", label: "Offline" },
    ],
  },
];

/**
 * Gallery demo for `virtual-data-grid` (ToneVirtualDataGrid): a 200-row
 * edge-node fleet with virtualized rows, pinned Node/Status columns, sorting,
 * status column filters, search, column visibility, expandable details,
 * checkbox selection with a floating bulk Drain bar, summary footer and
 * loading/empty/mobile preview switches.
 */
export function VirtualDataGridDemo() {
  const selected = signal<string[]>(["node-002"]);
  const action = signal("ready");
  const loading = signal(false);
  const empty = signal(false);
  const mobile = signal(false);

  const statusLine = () =>
    `${empty() ? 0 : NODES.length} rows · ${selected().length} selected · ${action()}`;

  return (
    <View testID="demo-vdg-wrap" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Text style={{ ...popoverTitleStyle(), color: ink() }}>Virtual Data Grid 虚拟滚动网格</Text>
        <Text
          testID="demo-vdg-status"
          style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
        >
          {statusLine()}
        </Text>
      </View>
      <Text style={popoverDescriptionStyle()}>
        Virtualized rows · pinned columns · sort · filter · column visibility · expandable details · selection and footer.
      </Text>
      <ToneVirtualDataGrid<NodeRow>
        testID="demo-vdg"
        locale="en"
        data={empty() ? [] : NODES}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        height={330}
        initialPinning={{ left: ["id"], right: ["status"] }}
        selectedRowIds={selected()}
        onSelectionChange={(ids) => {
          selected.set(ids);
          action.set("select");
        }}
        defaultExpandedRowIds={["node-003"]}
        renderSubRow={(row) =>
          `Weight 100 · 4 vCPU · 16 GB · ${row.region} · ${row.service} shard ${row.requests} req/min`
        }
        selectable
        enableColumnVisibility
        loading={loading()}
        skeletonRows={5}
        forceMobile={mobile() ? true : undefined}
        onRowClick={(row) => action.set(`open:${row.id}`)}
        bulkActions={(ids, clear) => (
          <ToneButton
            testID="demo-vdg-drain"
            size="xs"
            variant="secondary"
            label={`Drain ${ids.length}`}
            onPress={() => {
              clear();
              action.set(`drain:${ids.join(",")}`);
            }}
          />
        )}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-vdg-loading-toggle"
          size="xs"
          variant="ghost"
          label={loading() ? "Ready" : "Loading"}
          onPress={() => {
            loading.set(!loading());
            empty.set(false);
            action.set("loading");
          }}
        />
        <ToneButton
          testID="demo-vdg-empty-toggle"
          size="xs"
          variant="ghost"
          label={empty() ? "Restore rows" : "Empty"}
          onPress={() => {
            empty.set(!empty());
            loading.set(false);
            action.set("empty");
          }}
        />
        <ToneButton
          testID="demo-vdg-mobile-toggle"
          size="xs"
          variant="ghost"
          label={mobile() ? "Desktop" : "Mobile cards"}
          onPress={() => {
            mobile.set(!mobile());
            action.set("mobile");
          }}
        />
        <ToneButton
          testID="demo-vdg-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            selected.set(["node-002"]);
            loading.set(false);
            empty.set(false);
            mobile.set(false);
            action.set("ready");
          }}
        />
        <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
          Pinned Node / Status · 728pt grid · expands node-003
        </Text>
      </View>
    </View>
  );
}
