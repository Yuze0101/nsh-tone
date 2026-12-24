import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneTable, ToneTableBody, ToneTableCell, ToneTableCaption, ToneTableFooter, ToneTableHead, ToneTableHeader, ToneTableRow, toneFontFamily } from "nsh-tone";

type Dir = "asc" | "desc" | null;

function TableFixture() {
  const log = signal("none");
  const sortDir = signal<Dir>(null);
  const selectedId = signal("search");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const note = (line: string) => log.set(line);
  const mono = () => ({ fontSize: 13, color: String(token("tone-ink-secondary")), fontFamily: toneFontFamily("system", "mono") });
  const monoMuted = () => ({ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system", "mono") });

  const data = [
    { id: "docs", ep: "/v1/docs/handbook-v3/revisions", method: "GET", status: "200", p95: "37 ms" },
    { id: "search", ep: "/v1/search", method: "POST", status: "200", p95: "84 ms" },
    { id: "embed", ep: "/v1/embeddings", method: "POST", status: "429", p95: "112 ms" },
  ];
  const rows = () => {
    const dir = sortDir();
    if (dir === null) return data;
    const sorted = [...data].sort((a, b) => a.ep.localeCompare(b.ep));
    return dir === "asc" ? sorted : sorted.reverse();
  };
  const cycleSort = () => {
    const next: Dir = sortDir() === null ? "asc" : sortDir() === "asc" ? "desc" : null;
    sortDir.set(next);
    note(`sort:${next ?? "none"}`);
  };

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Table fixtures</Text>
      <View style={{ width: 720 }}>
        <ToneTable testID="tbl-main" accessibilityLabel="Endpoint latency">
          <ToneTableCaption testID="tbl-caption">Endpoint latency · 接口延迟</ToneTableCaption>
          <ToneTableHeader testID="tbl-head">
            <ToneTableRow testID="tbl-head-row">
              <ToneTableHead testID="h-endpoint" sortable sortDirection={sortDir()} onSort={cycleSort}>
                Endpoint
              </ToneTableHead>
              <ToneTableHead>Method</ToneTableHead>
              <ToneTableHead>Status</ToneTableHead>
              <ToneTableHead testID="h-p95" align="end">P95</ToneTableHead>
            </ToneTableRow>
          </ToneTableHeader>
          <ToneTableBody testID="tbl-body">
            {rows().map((row) => (
              <ToneTableRow
                testID={`tbl-row-${row.id}`}
                selected={selectedId() === row.id}
                onPress={() => {
                  selectedId.set(row.id);
                  note(`pick:${row.id}`);
                }}
              >
                <ToneTableCell testID={`tbl-ep-${row.id}`}>
                  <Text style={mono()}>{row.ep}</Text>
                </ToneTableCell>
                <ToneTableCell testID={`tbl-method-${row.id}`}>
                  <Text style={monoMuted()}>{row.method}</Text>
                </ToneTableCell>
                <ToneTableCell testID={`tbl-status-${row.id}`}>
                  <ToneBadge tone={row.status === "200" ? "success" : "warning"} size="sm" label={row.status} />
                </ToneTableCell>
                <ToneTableCell testID={`tbl-p95-${row.id}`} align="end">{row.p95}</ToneTableCell>
              </ToneTableRow>
            ))}
          </ToneTableBody>
          <ToneTableFooter testID="tbl-foot">
            <ToneTableRow testID="tbl-foot-row">
              <ToneTableCell>3 endpoints</ToneTableCell>
              <ToneTableCell />
              <ToneTableCell>2 OK</ToneTableCell>
              <ToneTableCell align="end">78 ms avg</ToneTableCell>
            </ToneTableRow>
          </ToneTableFooter>
        </ToneTable>
      </View>

      <View style={{ flexDirection: "row", gap: 14 }}>
        <View style={{ width: 340 }}>
          <ToneTable testID="tbl-compact" bordered={false} density="compact">
            <ToneTableHeader>
              <ToneTableRow>
                <ToneTableHead testID="compact-head-name">Name</ToneTableHead>
                <ToneTableHead>Role</ToneTableHead>
              </ToneTableRow>
            </ToneTableHeader>
            <ToneTableBody>
              <ToneTableRow>
                <ToneTableCell testID="compact-cell-name">Ada</ToneTableCell>
                <ToneTableCell testID="compact-cell-role">Engineer</ToneTableCell>
              </ToneTableRow>
            </ToneTableBody>
          </ToneTable>
        </View>
        <View style={{ width: 340 }}>
          <ToneTable testID="tbl-spacious" density="spacious">
            <ToneTableHeader>
              <ToneTableRow>
                <ToneTableHead testID="spacious-head-name">Name</ToneTableHead>
                <ToneTableHead>Role</ToneTableHead>
              </ToneTableRow>
            </ToneTableHeader>
            <ToneTableBody>
              <ToneTableRow>
                <ToneTableCell testID="spacious-cell-name">Ada</ToneTableCell>
                <ToneTableCell testID="spacious-cell-role">Engineer</ToneTableCell>
              </ToneTableRow>
            </ToneTableBody>
          </ToneTable>
        </View>
      </View>

      <View style={{ width: 340 }}>
        <ToneTable testID="tbl-scroll" maxHeight={120} stickyHeader>
          <ToneTableHeader testID="scroll-head">
            <ToneTableRow>
              <ToneTableHead testID="scroll-head-name">Item</ToneTableHead>
              <ToneTableHead align="end">Value</ToneTableHead>
            </ToneTableRow>
          </ToneTableHeader>
          <ToneTableBody>
            {Array.from({ length: 8 }, (_, i) => (
              <ToneTableRow testID={`scroll-row-${i}`}>
                <ToneTableCell testID={`scroll-cell-${i}`}>{`Row ${i + 1}`}</ToneTableCell>
                <ToneTableCell align="end">{`${(i + 1) * 10}%`}</ToneTableCell>
              </ToneTableRow>
            ))}
          </ToneTableBody>
        </ToneTable>
      </View>

      <View style={{ width: 340 }}>
        <ToneTable testID="tbl-wide" style={{ minWidth: 720 }}>
          <ToneTableHeader>
            <ToneTableRow>
              <ToneTableHead>Column A</ToneTableHead>
              <ToneTableHead>Column B</ToneTableHead>
              <ToneTableHead>Column C</ToneTableHead>
              <ToneTableHead>Column D</ToneTableHead>
            </ToneTableRow>
          </ToneTableHeader>
          <ToneTableBody>
            <ToneTableRow>
              <ToneTableCell testID="wide-cell-a">alpha-1</ToneTableCell>
              <ToneTableCell>bravo-2</ToneTableCell>
              <ToneTableCell>charlie-3</ToneTableCell>
              <ToneTableCell>delta-4</ToneTableCell>
            </ToneTableRow>
          </ToneTableBody>
        </ToneTable>
      </View>

      <Text testID="tbl-log">{`Log: ${log()}`}</Text>
      <Text testID="tbl-state">{`Sort: ${sortDir() ?? "none"} · Selected: ${selectedId()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TableFixture /></Window>);
