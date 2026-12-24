import { signal, Text, View, token } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneDataTable,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  type ToneDataTableColumn,
  type ToneDataTableSort,
} from "nsh-tone";

type Member = {
  id: string;
  name: string;
  team: string;
  role: string;
  status: string;
  commits: number;
};

const members: Member[] = [
  { id: "ada", name: "Ada Lovelace", team: "Core", role: "Engineer", status: "Active", commits: 284 },
  { id: "ben", name: "Ben Carter", team: "Design", role: "Designer", status: "Active", commits: 142 },
  { id: "cleo", name: "Cleo Park", team: "Core", role: "Maintainer", status: "Away", commits: 318 },
  { id: "dan", name: "Dan Okafor", team: "Infra", role: "SRE", status: "Active", commits: 96 },
  { id: "eva", name: "Eva Lind", team: "Design", role: "Researcher", status: "Active", commits: 74 },
  { id: "fay", name: "Fay Chen", team: "Core", role: "Engineer", status: "Away", commits: 201 },
  { id: "gus", name: "Gus Meyer", team: "Infra", role: "Engineer", status: "Active", commits: 128 },
];

/**
 * Gallery demo for `data-table` (ToneDataTable): a team directory with
 * search, a Team facet, sortable Name/Commits headers, controlled checkbox
 * selection with a bulk Export action, column visibility, pagination and row
 * clicks, reporting selection, sort, page and the last action in the status
 * line.
 */
export function DataTableDemo() {
  const selected = signal<string[]>(["ada"]);
  const sort = signal<ToneDataTableSort | null>(null);
  const page = signal(1);
  const action = signal("ready");
  const statusLabel = () =>
    `${selected().length} selected · sort ${sort() ? `${sort()!.id}:${sort()!.dir}` : "none"} · page ${page()} · ${action()}`;

  const columns: ToneDataTableColumn<Member>[] = [
    {
      id: "name",
      header: "Name",
      sortable: true,
      sortValue: (row) => row.name,
      cell: (row) => row.name,
    },
    { id: "team", header: "Team", cell: (row) => row.team },
    { id: "role", header: "Role", cell: (row) => row.role },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <ToneBadge
          testID={`demo-dtable-badge-${row.id}`}
          tone={row.status === "Active" ? "success" : "warning"}
          size="sm"
          label={row.status}
        />
      ),
    },
    {
      id: "commits",
      header: "Commits",
      align: "right",
      sortable: true,
      sortValue: (row) => row.commits,
      cell: (row) => String(row.commits),
    },
  ];

  const monoStyle = () => ({
    fontSize: 12,
    color: String(token("tone-ink-muted")),
  });

  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Data Table 数据表格</Text>
          <Text
            testID="demo-dtable-status"
            style={{ ...monoStyle(), flexShrink: 1, numberOfLines: 1 }}
          >
            {statusLabel()}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Search, facet filters, sortable headers, checkbox selection with bulk actions, column visibility and pagination on NSH's virtualized DataTable.
        </Text>
        <ToneDataTable
          testID="demo-dtable"
          accessibilityLabel="Team members"
          data={members}
          columns={columns}
          getRowId={(row) => row.id}
          searchKeys={["name", "team", "role"]}
          searchPlaceholder="Search people"
          facets={[
            {
              id: "team",
              label: "Team",
              getValue: (row) => row.team,
              options: [
                { value: "Core", label: "Core" },
                { value: "Design", label: "Design" },
                { value: "Infra", label: "Infra" },
              ],
            },
          ]}
          selectable
          pageSize={4}
          enableColumnVisibility
          mobileView="scroll"
          sort={sort()}
          onSortChange={(next) => {
            sort.set(next);
            action.set("sort");
          }}
          selectedIds={selected()}
          onSelectionChange={(ids) => {
            selected.set(ids);
            action.set("select");
          }}
          page={page()}
          onPageChange={(nextPage) => {
            page.set(nextPage);
          }}
          onRowClick={(row) => action.set(`open:${row.id}`)}
          bulkActions={(ids) => (
            <ToneButton
              testID="demo-dtable-export"
              variant="secondary"
              size="xs"
              icon="download"
              label={`Export ${ids.length}`}
              onPress={() => action.set(`export:${ids.join(",")}`)}
            />
          )}
        />
      </View>
    </View>
  );
}
