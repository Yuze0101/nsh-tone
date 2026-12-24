import { signal, Text, View, token } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneTable,
  ToneTableBody,
  ToneTableCell,
  ToneTableCaption,
  ToneTableFooter,
  ToneTableHead,
  ToneTableHeader,
  ToneTableRow,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  toneFontFamily,
  type ToneTableDensity,
  type ToneTableSortDirection,
} from "nsh-tone";

/**
 * Gallery demo for `table` (ToneTable): an API latency card with a sortable
 * Endpoint header, selectable rows, status badges, an end-aligned P95 column,
 * a summary footer and compact/default/spacious density buttons, reporting
 * sort, selection and density in the status line.
 */
export function TableDemo(props: { initialSort?: ToneTableSortDirection; initialSelected?: string } = {}) {
  const sortDir = signal<ToneTableSortDirection>(props.initialSort ?? null);
  const selectedId = signal(props.initialSelected ?? "search");
  const density = signal<ToneTableDensity>("default");
  const data = [
    { id: "search", path: "/v1/search", method: "POST", status: "200", p95: "84 ms" },
    { id: "embeddings", path: "/v1/embeddings", method: "POST", status: "429", p95: "112 ms" },
    { id: "models", path: "/v1/models", method: "GET", status: "200", p95: "21 ms" },
    { id: "chat", path: "/v1/chat", method: "POST", status: "200", p95: "48 ms" },
  ];
  const rows = () => {
    const dir = sortDir();
    if (dir === null) return data;
    const sorted = [...data].sort((a, b) => a.path.localeCompare(b.path));
    return dir === "asc" ? sorted : sorted.reverse();
  };
  const cycleSort = () => {
    sortDir.set(sortDir() === null ? "asc" : sortDir() === "asc" ? "desc" : null);
  };
  const densities: ToneTableDensity[] = ["compact", "default", "spacious"];
  const densityLabel = (value: ToneTableDensity) =>
    value === "compact" ? "Compact" : value === "spacious" ? "Spacious" : "Default";
  const monoStyle = () => ({
    fontSize: 12,
    color: String(token("tone-ink-secondary")),
    fontFamily: toneFontFamily("system", "mono"),
  });
  const monoMuted = () => ({
    fontSize: 12,
    color: String(token("tone-ink-muted")),
    fontFamily: toneFontFamily("system", "mono"),
  });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Table 数据表格</Text>
          <Text
            testID="demo-table-status"
            style={{ fontSize: 12, color: String(token("tone-ink-muted")), flexShrink: 1, numberOfLines: 1 }}
          >
            {`sort ${sortDir() ?? "none"} · ${selectedId()} · ${density()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Sortable headers, selectable rows, density paddings, badges, tabular figures and a summary footer inside a paper card.
        </Text>
        <ToneTable testID="demo-table" accessibilityLabel="API latency" density={density()}>
          <ToneTableCaption>Endpoint latency · 接口延迟</ToneTableCaption>
          <ToneTableHeader>
            <ToneTableRow>
              <ToneTableHead testID="demo-table-endpoint" sortable sortDirection={sortDir()} onSort={cycleSort}>
                Endpoint
              </ToneTableHead>
              <ToneTableHead>Method</ToneTableHead>
              <ToneTableHead>Status</ToneTableHead>
              <ToneTableHead align="end">P95</ToneTableHead>
            </ToneTableRow>
          </ToneTableHeader>
          <ToneTableBody>
            {rows().map((row) => (
              <ToneTableRow
                testID={`demo-table-row-${row.id}`}
                selected={selectedId() === row.id}
                onPress={() => selectedId.set(row.id)}
              >
                <ToneTableCell>
                  <Text style={monoStyle()}>{row.path}</Text>
                </ToneTableCell>
                <ToneTableCell>
                  <Text style={monoMuted()}>{row.method}</Text>
                </ToneTableCell>
                <ToneTableCell>
                  <ToneBadge tone={row.status === "200" ? "success" : "warning"} size="sm" label={row.status} />
                </ToneTableCell>
                <ToneTableCell align="end">{row.p95}</ToneTableCell>
              </ToneTableRow>
            ))}
          </ToneTableBody>
          <ToneTableFooter>
            <ToneTableRow>
              <ToneTableCell>4 endpoints</ToneTableCell>
              <ToneTableCell />
              <ToneTableCell>3 OK</ToneTableCell>
              <ToneTableCell align="end">66 ms avg</ToneTableCell>
            </ToneTableRow>
          </ToneTableFooter>
        </ToneTable>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Density 密度</Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {densities.map((value) => (
              <ToneButton
                testID={`demo-table-density-${value}`}
                size="xs"
                variant={density() === value ? "secondary" : "ghost"}
                selected={density() === value}
                label={densityLabel(value)}
                onPress={() => density.set(value)}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
