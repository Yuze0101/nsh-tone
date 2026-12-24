import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneBadge,
  ToneButton,
  ToneDataTable,
  toneFontFamily,
  type ToneDataTableColumn,
  type ToneDataTableDensity,
  type ToneDataTableSort,
} from "nsh-tone";

type Endpoint = {
  id: string;
  path: string;
  method: string;
  status: string;
  p95: number;
  region: string;
};

const endpoints: Endpoint[] = [
  { id: "search", path: "/v1/search", method: "POST", status: "200", p95: 84, region: "us" },
  { id: "embeddings", path: "/v1/embeddings", method: "POST", status: "429", p95: 112, region: "eu" },
  { id: "models", path: "/v1/models", method: "GET", status: "200", p95: 21, region: "us" },
  { id: "chat", path: "/v1/chat", method: "POST", status: "200", p95: 48, region: "ap" },
  { id: "files", path: "/v1/files", method: "GET", status: "200", p95: 33, region: "us" },
  { id: "audio", path: "/v1/audio", method: "POST", status: "500", p95: 205, region: "eu" },
  { id: "images", path: "/v1/images", method: "POST", status: "200", p95: 190, region: "us" },
  { id: "billing", path: "/v1/billing", method: "GET", status: "200", p95: 42, region: "eu" },
  { id: "users", path: "/v1/users", method: "GET", status: "200", p95: 27, region: "ap" },
  { id: "keys", path: "/v1/keys", method: "GET", status: "403", p95: 12, region: "us" },
  { id: "usage", path: "/v1/usage", method: "GET", status: "200", p95: 38, region: "eu" },
  { id: "logs", path: "/v1/logs", method: "GET", status: "200", p95: 99, region: "us" },
];

type Person = { id: string; name: string; team: string };
const people: Person[] = [
  { id: "a", name: "Ada", team: "Core" },
  { id: "b", name: "Ben", team: "Docs" },
  { id: "c", name: "Cleo", team: "Core" },
  { id: "d", name: "Dan", team: "Docs" },
];

type CardRow = { id: string; path: string; method: string; status: string; p95: number };
const manualRows: Person[] = [...people, { id: "e", name: "Eve", team: "Ops" }];

const cardRows: CardRow[] = [
  { id: "search", path: "/v1/search", method: "POST", status: "200", p95: 84 },
  { id: "embed", path: "/v1/embeddings", method: "POST", status: "429", p95: 112 },
  { id: "models", path: "/v1/models", method: "GET", status: "200", p95: 21 },
];

function statusTone(status: string): "success" | "warning" | "danger" {
  return status === "200" ? "success" : status === "429" ? "warning" : "danger";
}

function DataTableFixture() {
  const mainLog = signal("none");
  const stateLog = signal("none");
  const cardsLog = signal("none");
  const ctlLog = signal("none");
  const manualLog = signal("none");

  const density = signal<ToneDataTableDensity>("default");
  const ctlSort = signal<ToneDataTableSort | null>(null);
  const ctlSelected = signal<string[]>(["b"]);
  const ctlPage = signal(1);
  const ctlQuery = signal("");

  const mainColumns: ToneDataTableColumn<Endpoint>[] = [
    {
      id: "name",
      header: "Endpoint",
      sortable: true,
      sortValue: (row) => row.path,
      cell: (row) => row.path,
    },
    { id: "method", header: "Method", cell: (row) => row.method },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <ToneBadge testID={`dt-status-${row.id}`} tone={statusTone(row.status)} size="sm" label={row.status} />
      ),
    },
    {
      id: "p95",
      header: "P95",
      align: "right",
      sortable: true,
      sortValue: (row) => row.p95,
      cell: (row) => `${row.p95} ms`,
    },
    { id: "region", header: "Region", hideBelowMd: true, cell: (row) => row.region },
    {
      id: "actions",
      header: "",
      cell: (row) => (
        <ToneButton
          testID={`dt-action-${row.id}`}
          variant="ghost"
          size="xs"
          label="Open"
          onPress={() => mainLog.set(`open:${row.id}`)}
        />
      ),
    },
  ];

  const cardColumns: ToneDataTableColumn<CardRow>[] = [
    { id: "path", header: "Endpoint", cell: (row) => row.path },
    {
      id: "actions",
      header: "",
      cell: (row) => (
        <ToneButton
          testID={`dt-cards-action-${row.id}`}
          variant="ghost"
          size="xs"
          label="Open"
          onPress={() => cardsLog.set(`open:${row.id}`)}
        />
      ),
    },
    { id: "method", header: "Method", cell: (row) => row.method },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <ToneBadge testID={`dt-cards-badge-${row.id}`} tone={statusTone(row.status)} size="sm" label={row.status} />
      ),
    },
    { id: "p95", header: "P95", align: "right", cell: (row) => `${row.p95} ms` },
  ];

  const ctlColumns: ToneDataTableColumn<Person>[] = [
    {
      id: "cname",
      header: "Name",
      sortable: true,
      sortValue: (row) => row.name,
      cell: (row) => row.name,
    },
    { id: "team", header: "Team", cell: (row) => row.team },
  ];

  const simpleCols: ToneDataTableColumn<Endpoint>[] = [
    { id: "lname", header: "Endpoint", cell: (row) => row.path },
    { id: "lstatus", header: "Status", cell: (row) => row.status },
  ];

  const manualCols: ToneDataTableColumn<Person>[] = [
    { id: "mname", header: "Name", sortable: true, cell: (row) => row.name },
    { id: "mteam", header: "Team", cell: (row) => row.team },
  ];

  const colsCols: ToneDataTableColumn<Endpoint>[] = [
    { id: "cename", header: "Endpoint", cell: (row) => row.path },
    { id: "cmethod", header: "Method", cell: (row) => row.method },
    { id: "cstatus", header: "Status", cell: (row) => row.status },
    { id: "cregion", header: "Region", cell: (row) => row.region },
  ];

  const mono = () => ({
    fontSize: 12,
    color: String(token("tone-ink-secondary")),
    fontFamily: toneFontFamily("system", "mono"),
  });

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 18, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 16, fontWeight: 600, color: String(token("tone-ink")) }}>Data table fixtures</Text>
        <ToneButton
          testID="dt-toggle-scheme"
          size="xs"
          variant="secondary"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneDataTable
          testID="dt-main"
          accessibilityLabel="Endpoints"
          data={endpoints}
          columns={mainColumns}
          getRowId={(row) => row.id}
          searchKeys={["path", "method", "region"]}
          searchPlaceholder="Filter endpoints"
          facets={[
            {
              id: "method",
              label: "Method",
              getValue: (row) => row.method,
              options: [
                { value: "GET", label: "GET" },
                { value: "POST", label: "POST" },
              ],
            },
          ]}
          selectable
          pageSize={5}
          enableColumnVisibility
          onRowClick={(row) => mainLog.set(`row:${row.id}`)}
          onSelectionChange={(ids) => mainLog.set(`selected:${ids.join(",") || "none"}`)}
          onSortChange={(next) => mainLog.set(`sort:${next ? `${next.id}:${next.dir}` : "none"}`)}
          onPageChange={(page) => mainLog.set(`page:${page}`)}
          bulkActions={(ids) => (
            <ToneButton
              testID="dt-bulk-archive"
              variant="secondary"
              size="xs"
              label={`Archive ${ids.length}`}
              onPress={() => mainLog.set(`bulk:${ids.join(",")}`)}
            />
          )}
        />
        <Text testID="dt-main-log" style={mono()}>{mainLog()}</Text>
      </View>

      <View style={{ width: 360 }}>
        <ToneDataTable
          testID="dt-cards"
          data={cardRows}
          columns={cardColumns}
          getRowId={(row) => row.id}
          selectable
          pageSize={10}
          onRowClick={(row) => cardsLog.set(`row:${row.id}`)}
          onSelectionChange={(ids) => cardsLog.set(`selected:${ids.join(",") || "none"}`)}
        />
        <Text testID="dt-cards-log" style={mono()}>{cardsLog()}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 14, flexWrap: "wrap" }}>
        <View style={{ width: 600 }}>
          <ToneDataTable
            testID="dt-loading"
            data={endpoints.slice(0, 2)}
            columns={simpleCols}
            getRowId={(row) => row.id}
            loading
            pageSize={2}
            mobileView="scroll"
          />
        </View>
        <View style={{ width: 600, gap: 6 }}>
          <ToneDataTable
            testID="dt-error"
            data={endpoints.slice(0, 2)}
            columns={simpleCols}
            getRowId={(row) => row.id}
            error="Network timeout"
            mobileView="scroll"
            onRetry={() => stateLog.set("retry")}
          />
          <ToneDataTable
            testID="dt-error-zh"
            data={endpoints.slice(0, 1)}
            columns={simpleCols}
            getRowId={(row) => row.id}
            error
            locale="zh"
            mobileView="scroll"
          />
          <ToneDataTable
            testID="dt-empty"
            data={[]}
            columns={simpleCols}
            emptyTitle="No endpoints yet"
            emptyDescription="Try another filter"
            emptyAction={
              <ToneButton
                testID="dt-empty-action"
                variant="secondary"
                size="sm"
                label="Create endpoint"
                onPress={() => stateLog.set("empty-action")}
              />
            }
            mobileView="scroll"
          />
          <Text testID="dt-state-log" style={mono()}>{stateLog()}</Text>
        </View>
      </View>

      <View style={{ width: 600 }}>
        <ToneDataTable
          testID="dt-cols"
          data={endpoints.slice(0, 2)}
          columns={colsCols}
          getRowId={(row) => row.id}
          enableColumnVisibility
          mobileView="scroll"
        />
      </View>

      <View style={{ width: 600, gap: 6 }}>
        <ToneDataTable
          testID="dt-ctl"
          data={people}
          columns={ctlColumns}
          getRowId={(row) => row.id}
          selectable
          pageSize={2}
          searchKeys={["name", "team"]}
          searchPlaceholder="Search people"
          sort={ctlSort()}
          onSortChange={(next) => {
            ctlSort.set(next);
            ctlLog.set(`sort:${next ? `${next.id}:${next.dir}` : "none"}`);
          }}
          selectedIds={ctlSelected()}
          onSelectionChange={(ids) => {
            ctlSelected.set(ids);
            ctlLog.set(`selected:${ids.join(",") || "none"}`);
          }}
          page={ctlPage()}
          onPageChange={(page) => {
            ctlPage.set(page);
            ctlLog.set(`page:${page}`);
          }}
          searchValue={ctlQuery()}
          onSearchChange={(query) => {
            ctlQuery.set(query);
            ctlLog.set(`query:${query}`);
          }}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton testID="dt-ctl-query-be" size="xs" variant="secondary" label="Query be" onPress={() => ctlQuery.set("be")} />
          <ToneButton
            testID="dt-ctl-toggle-d"
            size="xs"
            variant="secondary"
            label="Toggle d"
            onPress={() => ctlSelected.set(ctlSelected().includes("d") ? ctlSelected().filter((x) => x !== "d") : [...ctlSelected(), "d"])}
          />
          <ToneButton testID="dt-ctl-page2" size="xs" variant="secondary" label="Page 2" onPress={() => ctlPage.set(2)} />
        </View>
        <Text testID="dt-ctl-log" style={mono()}>{ctlLog()}</Text>
      </View>

      <View style={{ width: 600, gap: 6 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton testID="dt-density-compact" size="xs" variant="secondary" label="Compact" onPress={() => density.set("compact")} />
          <ToneButton testID="dt-density-default" size="xs" variant="secondary" label="Default" onPress={() => density.set("default")} />
          <ToneButton testID="dt-density-spacious" size="xs" variant="secondary" label="Spacious" onPress={() => density.set("spacious")} />
        </View>
        <ToneDataTable
          testID="dt-density"
          data={endpoints.slice(0, 2)}
          columns={simpleCols}
          getRowId={(row) => row.id}
          density={density()}
          mobileView="scroll"
        />
      </View>

      <View style={{ width: 600, gap: 6 }}>
        <ToneDataTable
          testID="dt-manual"
          data={manualRows}
          columns={manualCols}
          getRowId={(row) => row.id}
          manual
          totalCount={12}
          page={2}
          pageSize={5}
          mobileView="scroll"
          onSortChange={(next) => manualLog.set(`sort:${next ? `${next.id}:${next.dir}` : "none"}`)}
        />
        <Text testID="dt-manual-log" style={mono()}>{manualLog()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><DataTableFixture /></Window>);
