import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneVirtualDataGrid,
  type ToneVirtualGridColumn,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

interface MetricRow extends Record<string, unknown> {
  id: string;
  service: string;
  region: string;
  latencyMs: number;
  requests: number;
  status: string;
}

const REGIONS = ["hkg-edge", "sin-edge", "fra-edge", "nyc-edge"];
const SERVICES = ["gateway", "auth", "search", "billing"];
const ROWS: MetricRow[] = Array.from({ length: 2048 }, (_, i) => ({
  id: `node-${i + 1}`,
  service: SERVICES[i % SERVICES.length]!,
  region: REGIONS[i % REGIONS.length]!,
  latencyMs: 12 + (i % 45),
  requests: 1000 + i * 17,
  status: i % 7 === 0 ? "degraded" : i % 11 === 0 ? "offline" : "healthy",
}));

const COLUMNS: ToneVirtualGridColumn<MetricRow>[] = [
  { id: "id", header: "Node", accessorKey: "id", size: 140 },
  { id: "service", header: "Service", accessorKey: "service", size: 160 },
  { id: "region", header: "Region", accessorKey: "region", size: 130 },
  {
    id: "latencyMs",
    header: "Latency",
    accessorKey: "latencyMs",
    size: 130,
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
    header: "Requests",
    accessorKey: "requests",
    size: 130,
    align: "right",
    numeric: true,
    hideOnMobile: true,
    footer: (rows) => String(rows.reduce((sum, row) => sum + row.requests, 0)),
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    size: 140,
    filterOptions: [
      { value: "healthy", label: "Healthy" },
      { value: "degraded", label: "Degraded" },
      { value: "offline", label: "Offline" },
    ],
  },
];

const SIMPLE_COLUMNS: ToneVirtualGridColumn<MetricRow>[] = [
  { id: "id", header: "Node", accessorKey: "id", size: 160 },
  { id: "region", header: "Region", accessorKey: "region", size: 160 },
  { id: "latencyMs", header: "Latency", accessorKey: "latencyMs", align: "right", cell: (row) => `${row.latencyMs}ms` },
];

const MOBILE_COLUMNS: ToneVirtualGridColumn<MetricRow>[] = [
  { id: "id", header: "Node", accessorKey: "id", size: 160 },
  { id: "region", header: "Region", accessorKey: "region", size: 140 },
  { id: "latencyMs", header: "Latency", accessorKey: "latencyMs", align: "right", numeric: true, cell: (row) => `${row.latencyMs}ms` },
  { id: "requests", header: "Requests", accessorKey: "requests", align: "right", numeric: true, hideOnMobile: true },
  { id: "status", header: "Status", accessorKey: "status" },
];

function VirtualDataGridFixture() {
  const selected = signal<string[]>([]);
  const selectionLog = signal("");
  const rowLog = signal("");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 24, width: 800, backgroundColor: bg() }}>
      <Text testID="root-title" style={{ fontSize: 15, fontWeight: 600 }}>Virtual data grid fixtures</Text>

      <ToneVirtualDataGrid<MetricRow>
        testID="grid"
        data={ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        height={360}
        initialPinning={{ left: ["id"], right: ["status"] }}
        defaultExpandedRowIds={["node-2"]}
        selectable
        selectedRowIds={selected()}
        onSelectionChange={(ids) => {
          selected.set(ids);
          selectionLog.set(ids.join(","));
        }}
        bulkActions={(ids, clear) => (
          <ToneButton
            testID="bulk-archive"
            size="xs"
            variant="secondary"
            label={`Archive ${ids.length}`}
            onPress={() => {
              clear();
              selectionLog.set(`archived:${ids.join(",")}`);
            }}
          />
        )}
        renderSubRow={(row) => `Details for ${row.id} in ${row.region}`}
        enableColumnVisibility
        enableColumnFilters
        onRowClick={(row) => rowLog.set(`clicked:${row.id}`)}
      />

      <ToneVirtualDataGrid<MetricRow>
        testID="loading-grid"
        data={[]}
        columns={SIMPLE_COLUMNS}
        getRowId={(row) => row.id}
        height={220}
        loading
        skeletonRows={4}
        locale="zh"
      />

      <ToneVirtualDataGrid<MetricRow>
        testID="empty-grid"
        data={[]}
        columns={SIMPLE_COLUMNS}
        getRowId={(row) => row.id}
        height={200}
        emptyTitle="Nothing here"
        emptyDescription="Add a node to begin."
      />

      <ToneVirtualDataGrid<MetricRow>
        testID="empty-zh"
        data={[]}
        columns={SIMPLE_COLUMNS}
        getRowId={(row) => row.id}
        height={180}
        locale="zh"
      />

      <ToneVirtualDataGrid<MetricRow>
        testID="mobile-grid"
        data={ROWS.slice(0, 12)}
        columns={MOBILE_COLUMNS}
        getRowId={(row) => row.id}
        height={300}
        forceMobile
        selectable
        defaultExpandedRowIds={["node-2"]}
        renderSubRow={(row) => `Mobile details ${row.id}`}
        onRowClick={(row) => rowLog.set(`mobile:${row.id}`)}
      />

      <ToneVirtualDataGrid<MetricRow>
        testID="mobile-custom"
        data={ROWS.slice(0, 3)}
        columns={MOBILE_COLUMNS}
        getRowId={(row) => row.id}
        height={160}
        forceMobile
        mobileCardRender={(row, index) => (
          <View style={{ padding: 10 }}>
            <Text testID={`custom-card-${row.id}`}>{`Custom ${index + 1}: ${row.id}`}</Text>
          </View>
        )}
      />

      <View style={{ flexDirection: "row", gap: 10 }}>
        <View testID="external-clear" onPress={() => selected.set([])}>
          <Text>Clear selection</Text>
        </View>
        <View testID="toggle-scheme" onPress={scheme}>
          <Text>Toggle scheme</Text>
        </View>
      </View>
      <Text testID="selection-log" style={{ fontSize: 12, color: muted() }}>{selectionLog()}</Text>
      <Text testID="row-log" style={{ fontSize: 12, color: muted() }}>{rowLog()}</Text>
      <Text testID="tail" style={{ fontSize: 12, color: muted() }}>End of virtual data grid fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <VirtualDataGridFixture />
  </Window>
));
