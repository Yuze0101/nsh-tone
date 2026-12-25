/**
 * NSH GenUI extended component adapters (33 components): feedback (`StatusView`),
 * input (`Form`, `ColorPicker`), data (`KpiCard`, `DataTable`, `VirtualDataGrid`,
 * `CodeBlock`, `Markdown`, `Timeline`), charts (11), overlays (4) and AI-native
 * surfaces (9).
 *
 * Where an NSH Tone component exists it is wrapped directly (`ToneStatusView`,
 * `ToneColorPicker`, `ToneKpiCard`, `ToneDataTable`, `ToneCodeBlock`, `ToneProse`,
 * `ToneTimeline`, `ToneDialog`, `ToneSheet`, `ToneDrawer`, `ToneConfirmDialog`,
 * `ToneToolTrace`, `ToneApprovalCard`). Charts and the remaining AI/data
 * surfaces are lightweight NSH View/Text compositions until the dedicated
 * standalone components (charts package / VirtualDataGrid / AI primitives)
 * land in later P2 items; they keep the catalog prop/event contracts and theme
 * tokens.
 */
import {
  Image,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  ToneApprovalCard,
  ToneBadge,
  ToneButton,
  ToneCodeBlock,
  ToneCollapsible,
  ToneColorPicker,
  ToneConfirmDialog,
  ToneDataTable,
  ToneDialog,
  ToneDrawer,
  ToneKpiCard,
  ToneProgress,
  ToneProse,
  ToneSheet,
  ToneStatusView,
  ToneTimeline,
  ToneToolTrace,
} from "../ui/index";
import { toneColor } from "../looks";
import { normalizeSafeCatalogUrl } from "./core/index.ts";
import type {
  ToneComponentImplementation,
  ToneComponentRenderContext,
} from "./registry.tsx";

type AnyProps = Record<string, any>;

function propsOf(ctx: ToneComponentRenderContext): () => AnyProps {
  return () => ctx.props() as AnyProps;
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function safeArray<T = any>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function safeUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length === 0) return undefined;
  return normalizeSafeCatalogUrl(raw);
}

function isBound(ctx: ToneComponentRenderContext, name: string): boolean {
  return typeof ctx.bindings()[name] === "function";
}

function readCell(row: unknown, key: string): unknown {
  if (typeof row !== "object" || row === null || Array.isArray(row)) return undefined;
  if (key === "__proto__" || key === "constructor" || key === "prototype") return undefined;
  return Object.hasOwn(row, key) ? (row as Record<string, unknown>)[key] : undefined;
}

function formatCellDisplay(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value) ?? "—";
  } catch {
    return "—";
  }
}

// ── Shared styles/tokens ─────────────────────────────────────────────────────

const INK = "tone-ink";
const SECONDARY = "tone-ink-secondary";
const MUTED = "tone-ink-muted";
const BORDER = "tone-border-subtle";
const CARD = "tone-bg-card";
const MUTED_SURFACE = "tone-bg-muted";

function panelStyle(extra?: ViewStyle): ViewStyle {
  return {
    flexDirection: "column",
    gap: 8,
    padding: 12,
    width: "100%",
    minWidth: 0,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: toneColor(BORDER),
    backgroundColor: toneColor(CARD),
    ...(extra ?? {}),
  };
}

function bodyStyle(): TextStyle {
  return { fontSize: 14, lineHeight: 21, color: toneColor(INK) };
}

function captionStyle(): TextStyle {
  return { fontSize: 12, lineHeight: 17, color: toneColor(MUTED) };
}

function secondaryStyle(): TextStyle {
  return { fontSize: 13, lineHeight: 19, color: toneColor(SECONDARY) };
}

function titleStyle(): TextStyle {
  return { fontSize: 14, lineHeight: 20, fontWeight: "600", color: toneColor(INK) };
}

function monoStyle(): TextStyle {
  return { fontSize: 12, lineHeight: 18, color: toneColor(SECONDARY) };
}

const CHART_COUNT = 8;

function chartColor(raw: unknown, index: number): string {
  if (typeof raw === "string") {
    const match = /^var\(--(tone-[a-z0-9-]+)\)$/.exec(raw.trim());
    if (match && match[1]) return toneColor(match[1]);
  }
  return toneColor(`tone-chart-${(index % CHART_COUNT) + 1}`);
}

function deltaInk(tone: unknown): string {
  if (tone === "success") return toneColor("tone-success-ink");
  if (tone === "danger" || tone === "destructive") return toneColor("tone-danger-ink");
  return toneColor(SECONDARY);
}

function statusInk(status: unknown): string {
  switch (status) {
    case "success":
    case "done":
    case "approved":
      return toneColor("tone-success-ink");
    case "error":
    case "rejected":
      return toneColor("tone-danger-ink");
    case "running":
    case "in_progress":
      return toneColor("tone-info-ink");
    case "awaiting_approval":
    case "pending":
    case "queued":
      return toneColor("tone-warning-ink");
    default:
      return toneColor(MUTED);
  }
}

// ── Small reusable NSH helpers ───────────────────────────────────────────────

function MiniTable(props: {
  headers: () => string[];
  rows: () => ReadonlyArray<ReadonlyArray<unknown>>;
  testID?: string;
  onRowPress?: (row: ReadonlyArray<unknown>, index: number) => void;
}) {
  const headers = () => props.headers();
  const rows = () => props.rows();
  return (
    <Scroll testID={props.testID} style={{ width: "100%", borderWidth: 1, borderColor: toneColor(BORDER), borderRadius: 8 }}>
      <View style={{ flexDirection: "column", minWidth: 240 }}>
        <View style={{ flexDirection: "row", backgroundColor: toneColor(MUTED_SURFACE) }}>
          <Each of={headers()} key={(_h, i) => i}>
            {(header) => (
              <View style={{ flex: 1, minWidth: 70, paddingHorizontal: 8, paddingVertical: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: toneColor(SECONDARY) }}>{header()}</Text>
              </View>
            )}
          </Each>
        </View>
        <Each of={rows()} key={(_r, i) => i}>
          {(row, index) => (
            <View
              testID={props.testID ? `${props.testID}-row-${index()}` : undefined}
              onPress={props.onRowPress ? () => props.onRowPress!(row(), index()) : undefined}
              style={{
                flexDirection: "row",
                borderTopWidth: 1,
                borderTopColor: toneColor(BORDER),
              }}
            >
              <Each of={row()} key={(_c, i) => i}>
                {(cell) => (
                  <View style={{ flex: 1, minWidth: 70, paddingHorizontal: 8, paddingVertical: 6 }}>
                    <Text style={{ fontSize: 13, color: toneColor(INK) }}>{formatCellDisplay(cell())}</Text>
                  </View>
                )}
              </Each>
            </View>
          )}
        </Each>
      </View>
    </Scroll>
  );
}

function SeriesLegend(props: {
  items: () => ReadonlyArray<{ readonly key: string; readonly label: string; readonly color: string }>;
}) {
  return (
    <If when={props.items().length > 0}>
      {() => (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <Each of={props.items()} key={(item) => item.key}>
            {(item) => (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: item().color }} />
                <Text style={captionStyle()}>{item().label}</Text>
              </View>
            )}
          </Each>
        </View>
      )}
    </If>
  );
}

function chartLabels(p: () => AnyProps): () => string[] {
  return () => safeArray(p().labels).map((v) => str(v));
}

function chartSeriesProp(key: string) {
  return (p: () => AnyProps): () => any[] => () => safeArray(p()[key]);
}

function pointValues(series: ReadonlyArray<any>, index: number): number[] {
  return series.map((s) => num(safeArray(s?.data)[index], 0));
}

function seriesMax(series: ReadonlyArray<any>): number {
  let max = 0;
  for (const s of series) {
    for (const raw of safeArray(s?.data)) {
      const v = num(raw, 0);
      if (v > max) max = v;
    }
  }
  return max > 0 ? max : 1;
}

function legendItems(series: ReadonlyArray<any>, keyName = "series") {
  return series.map((s, index) => ({
    key: `${keyName}-${str(s?.id, String(index))}`,
    label: str(s?.label ?? s?.id, `Series ${index + 1}`),
    color: chartColor(s?.colorVar, index),
  }));
}

function PointsChart(props: {
  ctx: ToneComponentRenderContext;
  p: () => AnyProps;
  series: () => any[];
  mode: "bars" | "dots" | "combo";
  lineSeries?: () => any[];
}) {
  const { ctx, p, series, mode } = props;
  const labels = chartLabels(p);
  const lineSeries = () => (props.lineSeries ? props.lineSeries() : []);
  const allSeries = () => [...series(), ...lineSeries()];
  const max = () => seriesMax(allSeries());
  const height = () => Math.max(60, Math.min(180, num(p().height, 120)));
  const barHeight = (value: number) => Math.max(2, Math.round((Math.max(0, value) / max()) * height()));
  const dotBottom = (value: number) => Math.max(0, Math.round((Math.max(0, value) / max()) * height()) - 4);
  const legend = () => {
    if (p().showLegend === false) return [];
    return [
      ...legendItems(series(), "bar"),
      ...legendItems(lineSeries(), "line"),
    ];
  };

  return (
    <View testID={ctx.testID} accessibilityLabel={p().ariaLabel} style={panelStyle()}>
      <If
        when={labels().length > 0 && allSeries().length > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, height: height() + 40 }}>
            <Each of={labels()} key={(_l, i) => i}>
              {(label, rootIndex) => {
                const idx = rootIndex();
                const pointValuesAt = () => {
                  const bars = pointValues(series(), idx);
                  const lines = pointValues(lineSeries(), idx);
                  return [...bars, ...lines];
                };
                return (
                  <View
                    testID={`${ctx.testID}-point-${idx}`}
                    accessibilityLabel={`${label()}: ${pointValuesAt().join(", ")}`}
                    onPress={() =>
                      ctx.emit("pointClick", { index: idx, label: label(), values: pointValuesAt() })
                    }
                    style={{ flex: 1, minWidth: 0, alignItems: "center", justifyContent: "flex-end", gap: 4 }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 3, height: height() }}>
                      <If when={mode !== "dots" || series().length > 0}>
                        {() => (
                          <Each of={series()} key={(s, i) => `${str(s?.id, "s")}-${i}`}>
                            {(s, si) => {
                              const value = () => num(safeArray(s().data)[idx], 0);
                              const h = () => barHeight(value());
                              return (
                                <View
                                  style={{
                                    width: mode === "combo" ? 9 : 12,
                                    height: h(),
                                    borderRadius: 3,
                                    backgroundColor: chartColor(s().colorVar, si()),
                                  }}
                                />
                              );
                            }}
                          </Each>
                        )}
                      </If>
                      <Each of={lineSeries()} key={(s, i) => `${str(s?.id, "l")}-${i}`}>
                        {(s, si) => {
                          const value = () => num(safeArray(s().data)[idx], 0);
                          const isArea = () => !!s().area;
                          return (
                            <View
                              style={{
                                width: 10,
                                height: height(),
                                justifyContent: "flex-end",
                                alignItems: "center",
                              }}
                            >
                              {isArea() ? (
                                <View
                                  style={{
                                    position: "absolute",
                                    bottom: 0,
                                    width: 8,
                                    height: hForArea(dotBottom, value()),
                                    borderRadius: 2,
                                    backgroundColor: chartColor(s().colorVar, series().length + si()),
                                    opacity: 0.5,
                                  }}
                                />
                              ) : null}
                              <View
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: 4,
                                  marginBottom: dotBottom(value()),
                                  backgroundColor: chartColor(s().colorVar, series().length + si()),
                                }}
                              />
                            </View>
                          );
                        }}
                      </Each>
                    </View>
                    <If when={!!p().showValues}>
                      {() => (
                        <Text style={{ fontSize: 12, color: toneColor(MUTED) }}>
                          {pointValuesAt().join("/")}
                        </Text>
                      )}
                    </If>
                    <Text style={{ fontSize: 12, color: toneColor(MUTED) }}>{label()}</Text>
                  </View>
                );
              }}
            </Each>
          </View>
        )}
      </If>
      <SeriesLegend items={legend} />
    </View>
  );
}

function hForArea(dotBottom: (value: number) => number, value: number): number {
  return Math.max(2, dotBottom(value) + 4);
}

// ── Feedback/input extensions (3) ────────────────────────────────────────────

function StatusViewAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const status = () => str(p().status, "empty");
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneStatusView
        testID={ctx.testID}
        status={status() as never}
        title={p().title}
        description={p().description}
        code={p().code}
        traceId={p().traceId}
        illustration={p().illustration}
        compact={p().compact}
        primaryAction={
          p().primaryActionLabel
            ? {
                label: str(p().primaryActionLabel),
                onClick: () => ctx.emit("primaryAction", { status: status() }),
              }
            : undefined
        }
        secondaryAction={
          p().secondaryActionLabel
            ? {
                label: str(p().secondaryActionLabel),
                onClick: () => ctx.emit("secondaryAction", { status: status() }),
              }
            : undefined
        }
      />
    </View>
  );
}

function FormAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const failedCount = signal(0);
  const gap = () => ({ xs: 6, sm: 10, md: 16, lg: 24 }[str(p().gap, "md")] ?? 16);
  const formId = () => str(p().formId, ctx.elementKey);
  const showFooter = () => Boolean(p().showActions || p().submitLabel || p().resetLabel);

  const submit = () => {
    if (p().disabled) return;
    const validation = ctx.validateForm(ctx.elementKey);
    if (!validation.valid) {
      failedCount.set(validation.fields.length);
      return;
    }
    failedCount.set(0);
    ctx.emit("submit", { formId: formId(), values: ctx.state() });
  };

  const reset = () => {
    failedCount.set(0);
    ctx.clearFieldErrors();
    ctx.emit("reset", { formId: formId() });
  };

  return (
    <View testID={ctx.testID} style={{ flexDirection: "column", width: "100%", minWidth: 0, gap: gap() }}>
      <If when={p().title || p().description}>
        {() => (
          <View style={{ flexDirection: "column", gap: 2 }}>
            {p().title ? <Text style={titleStyle()}>{str(p().title)}</Text> : null}
            {p().description ? <Text style={captionStyle()}>{str(p().description)}</Text> : null}
          </View>
        )}
      </If>
      <View style={{ flexDirection: "column", gap: gap(), minWidth: 0 }}>{ctx.children}</View>
      <If when={failedCount() > 0}>
        {() => (
          <View
            testID={`${ctx.testID}-summary`}
            role="alert"
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: toneColor("tone-danger-border"),
              backgroundColor: toneColor("tone-danger-soft"),
              paddingHorizontal: 10,
              paddingVertical: 8,
            }}
          >
            <Text style={{ fontSize: 12, color: toneColor("tone-danger-ink") }}>
              {`Please resolve ${failedCount()} highlighted validation ${failedCount() === 1 ? "error" : "errors"} before submitting.`}
            </Text>
          </View>
        )}
      </If>
      <If when={showFooter()}>
        {() => (
          <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8, alignItems: "center" }}>
            {p().resetLabel ? (
              <ToneButton
                testID={`${ctx.testID}-reset`}
                label={str(p().resetLabel)}
                variant="ghost"
                size="sm"
                disabled={!!p().disabled}
                onPress={reset}
              />
            ) : null}
            <ToneButton
              testID={`${ctx.testID}-submit`}
              label={str(p().submitLabel ?? "Submit")}
              variant="primary"
              size="sm"
              disabled={!!p().disabled}
              onPress={submit}
            />
          </View>
        )}
      </If>
    </View>
  );
}

function ColorPickerAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "value");
  const value = () =>
    bound() ? (p().value ?? p().defaultValue ?? undefined) : (p().value as string | undefined);
  const presets = () =>
    safeArray<any>(p().swatches)
      .map((entry) => (typeof entry === "string" ? entry : str(entry?.value)))
      .filter((entry) => entry.length > 0);
  return (
    <ToneColorPicker
      testID={ctx.testID}
      label={p().label}
      value={value()}
      defaultValue={p().defaultValue}
      format={p().format ?? p().defaultFormat}
      showAlpha={p().showAlpha}
      presets={presets().length > 0 ? presets() : undefined}
      size={p().size ?? "md"}
      disabled={p().disabled}
      accessibilityLabel={p().ariaLabel ?? p().label}
      onChange={(event: { value: string }) => {
        ctx.bindings().value?.(event.value);
        ctx.emit("change", { value: event.value });
      }}
    />
  );
}

// ── Data & content extensions (6) ────────────────────────────────────────────

function KpiCardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const href = () => safeUrl(p().href);
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneKpiCard
        testID={ctx.testID}
        label={str(p().label)}
        value={p().value ?? ""}
        prefix={p().prefix}
        suffix={p().suffix}
        decimals={p().decimals}
        delta={p().delta}
        deltaTone={p().deltaTone}
        comparison={p().comparison}
        sparkline={p().sparkline}
        target={p().target}
        secondaryMetric={p().secondaryMetric}
        footer={p().footer}
        href={href()}
        appearance={p().appearance}
        variant={p().variant}
        loading={p().loading}
        animateNumber={false}
        onClick={
          href() !== undefined
            ? undefined
            : () => ctx.emit("press", { label: str(p().label), value: p().value })
        }
      />
    </View>
  );
}

function tableColumns(columns: any[]) {
  return columns.map((col) => {
    const fieldKey = str(col?.accessorKey, str(col?.id));
    return {
      id: str(col?.id),
      header: str(col?.header),
      align: (col?.align === "right" ? "right" : "left") as "left" | "right",
      sortable: Boolean(col?.sortable),
      hideBelowMd: Boolean(col?.hideBelowMd),
      sortValue: (row: unknown) => {
        const value = readCell(row, fieldKey);
        return typeof value === "number" ? value : formatCellDisplay(value);
      },
      cell: (row: unknown) => (
        <Text style={{ fontSize: 13, color: toneColor(INK) }}>{formatCellDisplay(readCell(row, fieldKey))}</Text>
      ),
    };
  });
}

function TableLikeAdapter(ctx: ToneComponentRenderContext, virtual: boolean): JSX.Element {
  const p = propsOf(ctx);
  const rows = () => safeArray<AnyProps>(p().rows) as AnyProps[];
  const rowIdKey = () => str(p().rowIdKey, "id");
  const columns = () => tableColumns(safeArray(p().columns));
  const getRowId = (row: AnyProps): string => {
    const raw = readCell(row, rowIdKey());
    if (typeof raw === "string" && raw.length > 0) return raw;
    if (typeof raw === "number") return String(raw);
    const index = rows().indexOf(row);
    return `row-${index >= 0 ? index : 0}`;
  };
  const boundSearch = () => isBound(ctx, "searchValue");
  const boundSelection = () => isBound(ctx, virtual ? "selectedRowIds" : "selectedIds");
  const searchValue = () =>
    boundSearch() ? str(p().searchValue) : (p().searchValue as string | undefined);
  const selectedIds = () => {
    if (virtual) {
      return boundSelection()
        ? safeArray<string>(p().selectedRowIds)
        : (p().selectedRowIds as string[] | undefined);
    }
    return boundSelection()
      ? safeArray<string>(p().selectedIds)
      : (p().selectedIds as string[] | undefined);
  };
  const height = virtual ? () => (typeof p().height === "number" ? p().height : undefined) : () => undefined;
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0, height: height() }}>
      <ToneDataTable<AnyProps>
        testID={ctx.testID}
        data={rows()}
        columns={columns()}
        getRowId={getRowId}
        searchKeys={safeArray<any>(p().columns).map((c) => str(c?.accessorKey, str(c?.id))) as never}
        searchPlaceholder={p().searchPlaceholder}
        searchValue={searchValue()}
        onSearchChange={(q: string) => {
          ctx.bindings().searchValue?.(q);
          ctx.emit("searchChange", { value: q });
        }}
        selectable={p().selectable}
        selectedIds={selectedIds()}
        onSelectionChange={(ids: string[]) => {
          if (virtual) {
            ctx.bindings().selectedRowIds?.(ids);
            ctx.emit("selectionChange", { selectedRowIds: ids });
          } else {
            ctx.bindings().selectedIds?.(ids);
            ctx.emit("selectionChange", { selectedIds: ids });
          }
        }}
        pageSize={virtual ? Math.max(rows().length, 1, num(p().pageSize, 10)) : p().pageSize}
        emptyTitle={p().emptyTitle}
        mobileView={p().mobileView ?? "scroll"}
        loading={p().loading}
        enableColumnVisibility={p().enableColumnVisibility}
        onRowClick={(row: AnyProps) => ctx.emit("rowClick", { rowId: getRowId(row), row })}
      />
    </View>
  );
}

function DataTableAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  return TableLikeAdapter(ctx, false);
}

function VirtualDataGridAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  return TableLikeAdapter(ctx, true);
}

function CodeBlockAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneCodeBlock
        testID={ctx.testID}
        code={p().code}
        title={p().title}
        language={p().language}
        tabs={p().tabs}
        highlightLines={p().highlightLines}
        addedLines={p().addedLines}
        removedLines={p().removedLines}
        showLineNumbers={p().showLineNumbers}
        defaultWrap={p().defaultWrap}
        showWrapToggle={p().showWrapToggle}
        collapsible={p().collapsible}
        maxVisibleLines={p().maxVisibleLines}
        highlight={p().highlight}
      />
    </View>
  );
}

function MarkdownAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const citations = () =>
    safeArray<any>(p().citations).map((c) => ({
      ...c,
      url: safeUrl(c?.url),
    }));
  return (
    <View testID={ctx.testID} style={{ flexDirection: "column", gap: 6, width: "100%", minWidth: 0 }}>
      <ToneProse
        markdown={str(p().content)}
        size={p().size === "sm" ? "sm" : "base"}
        selectable
      />
      <If when={citations().length > 0}>
        {() => (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <Each of={citations()} key={(c) => str(c.id)}>
              {(citation) => (
                <ToneButton
                  testID={`${ctx.testID}-citation-${citation().id}`}
                  label={`${citation().index}. ${str(citation().domain ?? citation().title)}`}
                  variant="ghost"
                  size="xs"
                  onPress={() =>
                    ctx.emit("selectCitation", {
                      id: citation().id,
                      index: citation().index,
                      title: citation().title,
                      url: citation().url,
                    })
                  }
                />
              )}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function TimelineAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const items = () =>
    safeArray<any>(p().items).map((item: any) => ({
      id: str(item?.id),
      title: str(item?.title),
      time: str(item?.time),
      detail: item?.detail,
      meta: item?.meta,
      tone: item?.tone,
      badge: item?.badge ? <ToneBadge label={str(item.badge)} tone="neutral" /> : undefined,
    }));
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneTimeline testID={ctx.testID} items={items()} animateOnMount={p().animateOnMount} />
    </View>
  );
}

// ── Charts & analytics extensions (11) ───────────────────────────────────────

function ChartCardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const headers = () => safeArray<string>(p().tableData?.headers).map((h) => str(h));
  const tableRows = () => safeArray<any>(p().tableData?.rows).map((row) => safeArray(row));
  const showTable = () => p().defaultView === "table" && headers().length > 0;
  const loading = () => Boolean(p().loading);
  const empty = () => Boolean(p().empty);

  return (
    <View testID={ctx.testID} style={panelStyle()}>
      <View style={{ flexDirection: "column", gap: 2 }}>
        <Text style={titleStyle()}>{str(p().title)}</Text>
        {p().subtitle ? <Text style={captionStyle()}>{str(p().subtitle)}</Text> : null}
      </View>
      <If when={p().metric !== undefined || p().delta !== undefined}>
        {() => (
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
            {p().metric !== undefined ? (
              <Text style={{ fontSize: 20, fontWeight: "600", color: toneColor(INK) }}>{String(p().metric)}</Text>
            ) : null}
            {p().delta ? (
              <Text style={{ fontSize: 12, color: deltaInk(p().deltaTone) }}>{str(p().delta)}</Text>
            ) : null}
          </View>
        )}
      </If>
      <If when={loading()}>
        {() => (
          <View style={{ flexDirection: "column", gap: 6 }}>
            <View style={{ height: 12, width: "100%", borderRadius: 4, backgroundColor: toneColor(MUTED_SURFACE) }} />
            <View style={{ height: 12, width: "70%", borderRadius: 4, backgroundColor: toneColor(MUTED_SURFACE) }} />
          </View>
        )}
      </If>
      <If when={!loading() && empty()}>
        {() => (
          <View style={{ alignItems: "center", paddingVertical: 14, gap: 4 }}>
            <Text style={titleStyle()}>{str(p().emptyTitle, "No data")}</Text>
            {p().emptyDescription ? <Text style={captionStyle()}>{str(p().emptyDescription)}</Text> : null}
          </View>
        )}
      </If>
      <If when={!loading() && !empty()}>
        {() =>
          showTable() ? (
            <MiniTable testID={`${ctx.testID}-table`} headers={headers} rows={tableRows} />
          ) : (
            <View style={{ width: "100%", minWidth: 0 }}>{ctx.children}</View>
          )
        }
      </If>
      <If when={p().footer !== undefined}>
        {() => <Text style={captionStyle()}>{str(p().footer)}</Text>}
      </If>
      <If when={!!p().showExportCsv}>
        {() => (
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <ToneButton
              testID={`${ctx.testID}-export`}
              label="Export CSV"
              variant="ghost"
              size="xs"
              onPress={() => ctx.emit("exportCsv", { title: str(p().title) })}
            />
          </View>
        )}
      </If>
    </View>
  );
}

function BarChartAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  return <PointsChart ctx={ctx} p={p} series={chartSeriesProp("series")(p)} mode="bars" />;
}

function LineAreaChartAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const lineSeries = () => safeArray<any>(p().series);
  const emptySeries = () => [] as any[];
  return (
    <PointsChart
      ctx={ctx}
      p={p}
      series={lineSeries}
      lineSeries={emptySeries}
      mode="dots"
    />
  );
}

function ComboChartAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bars = () => safeArray<any>(p().barSeries);
  const lines = () => safeArray<any>(p().lineSeries);
  // Combine both groups as plotted rows; bars render as bars and lines as dots.
  return <PointsChart ctx={ctx} p={p} series={bars} lineSeries={lines} mode="combo" />;
}

function DonutChartAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const segments = () => safeArray<any>(p().segments);
  const total = () => segments().reduce((sum, seg) => sum + Math.max(0, num(seg?.value, 0)), 0);
  return (
    <View testID={ctx.testID} style={panelStyle()}>
      <If
        when={segments().length > 0 && total() > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <View style={{ flexDirection: "column", gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                height: 16,
                borderRadius: 8,
                overflow: "hidden",
                backgroundColor: toneColor(MUTED_SURFACE),
              }}
            >
              <Each of={segments()} key={(s, i) => `${str(s?.id, "seg")}-${i}`}>
                {(segment, index) => (
                  <View
                    style={{
                      flexGrow: Math.max(0.01, num(segment().value, 0)),
                      flexBasis: 0,
                      backgroundColor: chartColor(segment().colorVar, index()),
                    }}
                  />
                )}
              </Each>
            </View>
            <If when={p().centerLabel !== undefined || p().centerValue !== undefined}>
              {() => (
                <View style={{ alignItems: "center", gap: 2 }}>
                  {p().centerValue !== undefined ? (
                    <Text style={{ fontSize: 20, fontWeight: "600", color: toneColor(INK) }}>{String(p().centerValue)}</Text>
                  ) : null}
                  {p().centerLabel !== undefined ? (
                    <Text style={captionStyle()}>{str(p().centerLabel)}</Text>
                  ) : null}
                </View>
              )}
            </If>
          </View>
        )}
      </If>
      <If when={p().showLegend !== false && segments().length > 0}>
        {() => (
          <View style={{ flexDirection: "column", gap: 4 }}>
            <Each of={segments()} key={(s, i) => `${str(s?.id, "seg")}-${i}`}>
              {(segment, index) => (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: chartColor(segment().colorVar, index()),
                    }}
                  />
                  <Text style={{ flex: 1, fontSize: 12, color: toneColor(INK) }}>{str(segment().label)}</Text>
                  <Text style={captionStyle()}>
                    {`${num(segment().value, 0)} · ${Math.round((num(segment().value, 0) / Math.max(1, total())) * 100)}%`}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function SparklineAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const data = () => safeArray<number>(p().data).map((v) => num(v, 0));
  const max = () => {
    let m = 0;
    for (const value of data()) m = Math.max(m, Math.abs(value));
    return m > 0 ? m : 1;
  };
  const height = () => Math.max(16, num(p().height, 28));
  const responsive = () => Boolean(p().responsive);
  const width = () => (responsive() ? "100%" : num(p().width, 120));
  const barHeight = (value: number) => Math.max(2, Math.round((Math.abs(value) / max()) * height()));
  return (
    <View
      testID={ctx.testID}
      role="image"
      accessible
      accessibilityLabel={p().ariaLabel}
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 2,
        height: height(),
        width: width(),
        minWidth: 0,
      }}
    >
      <Each of={data()} key={(_v, i) => i}>
        {(value, index) => (
          <View
            style={{
              flexGrow: responsive() ? 1 : undefined,
              flexBasis: responsive() ? 0 : undefined,
              width: responsive() ? undefined : Math.max(2, Math.floor(num(p().width, 120) / Math.max(1, data().length))),
              height: barHeight(value()),
              borderRadius: 2,
              backgroundColor: chartColor(p().colorVar, 0),
              opacity: p().showEndDot && index() === data().length - 1 ? 1 : 0.72,
            }}
          />
        )}
      </Each>
    </View>
  );
}

function BreakdownBarAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const segments = () => safeArray<any>(p().segments);
  const active = () =>
    isBound(ctx, "activeId") ? (p().activeId ?? null) : (p().activeId as string | null | undefined);
  const sum = () => segments().reduce((total, seg) => total + Math.max(0, num(seg?.value, 0)), 0);
  const total = () => {
    const explicit = p().total;
    if (typeof explicit === "number" && explicit > 0) return explicit;
    return sum() > 0 ? sum() : 1;
  };
  const selectSegment = (segment: AnyProps) => {
    const id = str(segment?.id);
    ctx.bindings().activeId?.(id);
    ctx.emit("change", { activeId: id });
    ctx.emit("select", { id, label: str(segment?.label), value: num(segment?.value, 0) });
  };
  return (
    <View testID={ctx.testID} accessibilityLabel={p().ariaLabel} style={panelStyle({ gap: 6 })}>
      <If when={p().title !== undefined || p().showTotal !== false}>
        {() => (
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            {p().title !== undefined ? <Text style={titleStyle()}>{str(p().title)}</Text> : <View />}
            {p().showTotal !== false ? (
              <Text style={captionStyle()}>{`Total ${sum()}`}</Text>
            ) : null}
          </View>
        )}
      </If>
      <If
        when={segments().length > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <View
            style={{
              flexDirection: "row",
              height: Math.max(8, num(p().height, 10)),
              borderRadius: 999,
              overflow: "hidden",
              backgroundColor: toneColor(MUTED_SURFACE),
            }}
          >
            <Each of={segments()} key={(s, i) => `${str(s?.id, "seg")}-${i}`}>
              {(segment, index) => (
                <View
                  testID={`${ctx.testID}-segment-${str(segment().id)}`}
                  accessibilityLabel={str(segment().label)}
                  onPress={() => selectSegment(segment())}
                  style={{
                    flexGrow: Math.max(0.01, num(segment().value, 0)),
                    flexBasis: 0,
                    backgroundColor: chartColor(segment().colorVar, index()),
                    opacity: active() === null || active() === segment().id ? 1 : 0.45,
                  }}
                />
              )}
            </Each>
          </View>
        )}
      </If>
      <If when={p().showLegend !== false && segments().length > 0}>
        {() => (
          <View style={{ flexDirection: "column", gap: 4 }}>
            <Each of={segments()} key={(s, i) => `${str(s?.id, "seg")}-${i}`}>
              {(segment, index) => (
                <View
                  testID={`${ctx.testID}-legend-${str(segment().id)}`}
                  onPress={() => selectSegment(segment())}
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: chartColor(segment().colorVar, index()),
                    }}
                  />
                  <Text style={{ flex: 1, fontSize: 12, color: toneColor(INK) }}>{str(segment().label)}</Text>
                  {p().showPercent !== false ? (
                    <Text style={captionStyle()}>
                      {`${Math.round((num(segment().value, 0) / total()) * 100)}%`}
                    </Text>
                  ) : null}
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function HeatmapGridAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const data = () => safeArray<any>(p().data);
  const max = () => {
    let m = 0;
    for (const entry of data()) m = Math.max(m, num(entry?.count, 0));
    return m > 0 ? m : 1;
  };
  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <If
        when={data().length > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <View style={{ flexDirection: "column", gap: 4 }}>
            <Each of={data()} key={(entry, i) => `${str(entry?.date)}-${i}`}>
              {(entry) => (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={{ width: 92, fontSize: 12, color: toneColor(SECONDARY) }}>{str(entry().date)}</Text>
                  <View style={{ flex: 1, flexDirection: "row", height: 12, borderRadius: 3, overflow: "hidden", backgroundColor: toneColor(MUTED_SURFACE) }}>
                    <View
                      style={{
                        flexGrow: Math.max(0.02, num(entry().count, 0)),
                        backgroundColor: toneColor("tone-chart-1"),
                        opacity: 0.45 + 0.55 * (num(entry().count, 0) / max()),
                      }}
                    />
                    <View style={{ flexGrow: Math.max(0, max() - num(entry().count, 0)) }} />
                  </View>
                  <Text style={{ minWidth: 52, fontSize: 12, color: toneColor(INK), textAlign: "right" }}>
                    {`${num(entry().count, 0)}${p().unitLabel ? ` ${str(p().unitLabel)}` : ""}`}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function MatrixHeatmapAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const xLabels = () => safeArray<any>(p().xLabels).map((x) => str(x));
  const yLabels = () => safeArray<any>(p().yLabels).map((y) => str(y));
  const cells = () => safeArray<any>(p().cells);
  const maxAbs = () => {
    let m = 0;
    for (const cell of cells()) m = Math.max(m, Math.abs(num(cell?.value, 0)));
    return m > 0 ? m : 1;
  };
  const findCell = (x: number, y: number) =>
    cells().find((cell) => num(cell?.x, -1) === x && num(cell?.y, -1) === y);
  const showValues = () => Boolean(p().showValues);

  return (
    <View testID={ctx.testID} accessibilityLabel={p().ariaLabel} style={panelStyle({ gap: 4 })}>
      <If
        when={xLabels().length > 0 && yLabels().length > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <Scroll style={{ width: "100%" }}>
            <View style={{ flexDirection: "column", gap: 2, minWidth: 60 + xLabels().length * 48 }}>
              <View style={{ flexDirection: "row", gap: 2 }}>
                <View style={{ width: 60 }} />
                <Each of={xLabels()} key={(_x, i) => i}>
                  {(xLabel) => (
                    <View style={{ width: 46, paddingVertical: 2 }}>
                      <Text style={{ fontSize: 12, color: toneColor(MUTED), textAlign: "center" }}>{xLabel()}</Text>
                    </View>
                  )}
                </Each>
              </View>
              <Each of={yLabels()} key={(_y, i) => i}>
                {(yLabel, yi) => {
                  const yIdx = yi();
                  return (
                    <View style={{ flexDirection: "row", gap: 2, alignItems: "center" }}>
                      <View style={{ width: 60 }}>
                        <Text style={{ fontSize: 12, color: toneColor(MUTED) }}>{yLabel()}</Text>
                      </View>
                      <Each of={xLabels()} key={(_x, i) => i}>
                        {(xLabel, xi) => {
                          const xIdx = xi();
                          const cell = findCell(xIdx, yIdx);
                          const hasValue = cell !== undefined;
                          const value = hasValue ? num(cell.value, 0) : 0;
                          return (
                            <View
                              testID={`${ctx.testID}-cell-${xIdx}-${yIdx}`}
                              onPress={
                                hasValue
                                  ? () =>
                                      ctx.emit("cellClick", {
                                        x: xIdx,
                                        y: yIdx,
                                        value,
                                        xLabel: xLabel(),
                                        yLabel: yLabel(),
                                      })
                                  : undefined
                              }
                              style={{
                                width: 46,
                                height: 28,
                                borderRadius: 4,
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: hasValue
                                  ? toneColor("tone-chart-1")
                                  : toneColor(MUTED_SURFACE),
                                opacity: hasValue
                                  ? 0.3 + 0.7 * (Math.abs(value) / maxAbs())
                                  : 1,
                              }}
                            >
                              <Text style={{ fontSize: 12, color: toneColor(INK) }}>
                                {showValues() && hasValue ? String(value) : hasValue && cell.label ? str(cell.label) : ""}
                              </Text>
                            </View>
                          );
                        }}
                      </Each>
                    </View>
                  );
                }}
              </Each>
            </View>
          </Scroll>
        )}
      </If>
    </View>
  );
}

function FunnelChartAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const stages = () => safeArray<any>(p().stages);
  const max = () => {
    let m = 0;
    for (const stage of stages()) m = Math.max(m, num(stage?.value, 0));
    return m > 0 ? m : 1;
  };
  const pct = (value: number) => Math.max(0, Math.min(100, Math.round((value / max()) * 100)));
  return (
    <View testID={ctx.testID} accessibilityLabel={p().ariaLabel} style={panelStyle({ gap: 6 })}>
      <If
        when={stages().length > 0}
        else={<Text style={captionStyle()}>{str(p().emptyLabel, "No data")}</Text>}
      >
        {() => (
          <View style={{ flexDirection: "column", gap: 6 }}>
            <Each of={stages()} key={(stage, i) => `${str(stage?.id)}-${i}`}>
              {(stage, index) => {
                const idx = index();
                const value = num(stage().value, 0);
                const prev = idx > 0 ? num(stages()[idx - 1]?.value, 0) : value;
                const first = num(stages()[0]?.value, 0);
                const stepRate = prev > 0 ? Math.round((value / prev) * 100) : 0;
                const overallRate = first > 0 ? Math.round((value / first) * 100) : 0;
                return (
                  <View
                    testID={`${ctx.testID}-stage-${str(stage().id)}`}
                    onPress={() =>
                      ctx.emit("stageClick", {
                        id: str(stage().id),
                        label: str(stage().label),
                        value,
                        index: idx,
                      })
                    }
                    style={{ flexDirection: "column", gap: 2 }}
                  >
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Text style={{ fontSize: 13, color: toneColor(INK) }}>{str(stage().label)}</Text>
                      <Text style={captionStyle()}>
                        {`${value}${p().showStepRates && idx > 0 ? ` · ${stepRate}%` : ""}${p().showOverallRates ? ` · ${overallRate}%` : ""}`}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", height: 12, borderRadius: 4, overflow: "hidden", backgroundColor: toneColor(MUTED_SURFACE) }}>
                      <View
                        style={{
                          flexGrow: Math.max(0.02, pct(value)),
                          backgroundColor: chartColor(stage().colorVar, idx),
                        }}
                      />
                      <View style={{ flexGrow: Math.max(0, 100 - pct(value)) }} />
                    </View>
                  </View>
                );
              }}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function RadialGaugeAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const min = () => num(p().min, 0);
  const maxValue = () => {
    const raw = num(p().max, 100);
    return raw > min() ? raw : min() + 1;
  };
  const ratio = () => Math.max(0, Math.min(1, (num(p().value, 0) - min()) / (maxValue() - min())));
  const size = () => Math.max(64, num(p().size, 120));
  return (
    <View testID={ctx.testID} accessibilityLabel={p().ariaLabel} style={{ alignItems: "center", gap: 4 }}>
      <View
        style={{
          width: size(),
          height: size(),
          borderRadius: size() / 2,
          borderWidth: Math.max(4, num(p().thickness, 10)),
          borderColor: toneColor(MUTED_SURFACE),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: Math.round(size() * 0.22), fontWeight: "600", color: toneColor(INK) }}>
          {`${Math.round(ratio() * 100)}%`}
        </Text>
        {p().label ? <Text style={captionStyle()}>{str(p().label)}</Text> : null}
      </View>
      {p().sublabel ? <Text style={captionStyle()}>{str(p().sublabel)}</Text> : null}
      {p().showBounds ? (
        <Text style={captionStyle()}>{`${min()} – ${maxValue()}`}</Text>
      ) : null}
    </View>
  );
}

// ── Overlay extensions (4) ───────────────────────────────────────────────────

function DialogAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const size = () => {
    const raw = str(p().maxWidth, "md");
    return raw === "sm" ? "sm" : raw === "md" ? "md" : "lg";
  };
  const closeDisabled = () => Boolean(p().closeDisabled);
  const handleOpenChange = (nextOpen: boolean) => {
    if (closeDisabled() && !nextOpen) return;
    ctx.bindings().open?.(nextOpen);
    ctx.emit("change", { open: nextOpen });
    if (!nextOpen) ctx.emit("close", { open: false });
  };
  return (
    <ToneDialog
      testID={ctx.testID}
      open={Boolean(p().open)}
      title={p().title}
      description={p().description}
      size={size() as never}
      role={p().role}
      showClose={!closeDisabled()}
      closeOnEscape={closeDisabled() ? false : p().closeOnEscape}
      closeOnBackdropPress={closeDisabled() ? false : p().closeOnBackdropClick}
      onOpenChange={(event: { open: boolean }) => handleOpenChange(event.open)}
      accessibilityLabel={p().title}
    >
      {ctx.children}
    </ToneDialog>
  );
}

function SheetAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const handleOpenChange = (nextOpen: boolean) => {
    ctx.bindings().open?.(nextOpen);
    ctx.emit("change", { open: nextOpen });
    if (!nextOpen) ctx.emit("close", { open: false });
  };
  return (
    <ToneSheet
      testID={ctx.testID}
      open={Boolean(p().open)}
      title={p().title}
      description={p().description}
      side={p().side ?? "right"}
      closeOnEscape={p().closeOnEscape}
      closeOnBackdropPress={p().closeOnBackdropClick}
      onOpenChange={(event: { open: boolean }) => handleOpenChange(event.open)}
      accessibilityLabel={p().title ?? p().subtitle}
    >
      {ctx.children}
    </ToneSheet>
  );
}

function DrawerAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const handleOpenChange = (nextOpen: boolean) => {
    ctx.bindings().open?.(nextOpen);
    ctx.emit("change", { open: nextOpen });
    if (!nextOpen) ctx.emit("close", { open: false });
  };
  return (
    <ToneDrawer
      testID={ctx.testID}
      open={Boolean(p().open)}
      title={p().title}
      description={p().description}
      closeOnEscape={p().closeOnEscape}
      closeOnBackdropPress={p().closeOnBackdropClick}
      onOpenChange={(event: { open: boolean }) => handleOpenChange(event.open)}
      accessibilityLabel={p().title}
    >
      {ctx.children}
    </ToneDrawer>
  );
}

function ConfirmDialogAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const handleOpenChange = (nextOpen: boolean, reason?: string) => {
    ctx.bindings().open?.(nextOpen);
    ctx.emit("change", { open: nextOpen });
    if (!nextOpen && reason !== "confirm") ctx.emit("cancel", { open: false });
  };
  return (
    <ToneConfirmDialog
      testID={ctx.testID}
      open={Boolean(p().open)}
      title={str(p().title)}
      description={p().message}
      confirmLabel={p().confirmLabel}
      cancelLabel={p().cancelLabel}
      destructive={p().destructive}
      loading={p().loading}
      onConfirm={() => ctx.emit("confirm", { title: str(p().title) })}
      onOpenChange={(event: { open: boolean; reason?: string }) =>
        handleOpenChange(event.open, event.reason)
      }
      accessibilityLabel={str(p().title)}
    />
  );
}

// ── AI-native extensions (9) ─────────────────────────────────────────────────

function ReasoningPanelAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "open");
  const open = () => (bound() ? Boolean(p().open) : (p().open as boolean | undefined));
  const steps = () => safeArray<any>(p().steps).map((step) => str(step));
  const trigger = () => {
    const status = str(p().status, "thinking") === "thinking" ? "Thinking" : "Reasoned";
    const title = p().title ? ` · ${str(p().title)}` : "";
    const duration = typeof p().durationSec === "number" ? ` · ${p().durationSec}s` : "";
    return `${status}${title}${duration}`;
  };
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneCollapsible
        testID={ctx.testID}
        trigger={trigger()}
        open={open()}
        defaultOpen={p().defaultOpen}
        onOpenChange={(nextOpen: boolean) => {
          ctx.bindings().open?.(nextOpen);
          ctx.emit("change", { open: nextOpen });
        }}
      >
        <View style={{ flexDirection: "column", gap: 4 }}>
          <Each of={steps()} key={(_s, i) => i}>
            {(step, index) => (
              <Text style={secondaryStyle()}>{`${index() + 1}. ${step()}`}</Text>
            )}
          </Each>
          {p().content ? <Text style={bodyStyle()}>{str(p().content)}</Text> : null}
        </View>
      </ToneCollapsible>
    </View>
  );
}

function SourcesBarAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const sources = () =>
    safeArray<any>(p().sources).map((source) => ({
      ...source,
      url: safeUrl(source?.url),
    }));
  const expanded = signal(Boolean((ctx.props() as AnyProps).defaultExpanded));
  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <View
          testID={`${ctx.testID}-toggle`}
          onPress={() => expanded.set(!expanded())}
          style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
        >
          <Text style={titleStyle()}>{`Sources (${sources().length})`}</Text>
          <Text style={captionStyle()}>{expanded() ? "Hide" : "Show"}</Text>
        </View>
        <Each of={sources()} key={(src, i) => `${str(src?.id)}-${i}`}>
          {(source) => (
            <View
              testID={`${ctx.testID}-source-${str(source().id)}`}
              onPress={() =>
                ctx.emit("selectSource", {
                  id: source().id,
                  index: source().index,
                  title: source().title,
                  url: source().url,
                })
              }
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: toneColor(MUTED_SURFACE),
              }}
            >
              <Text style={{ fontSize: 12, color: toneColor(SECONDARY) }}>
                {`[${source().index}] ${str(source().domain ?? source().title)}`}
              </Text>
            </View>
          )}
        </Each>
      </View>
      <If when={expanded()}>
        {() => (
          <View style={{ flexDirection: "column", gap: 3 }}>
            <Each of={sources()} key={(src, i) => `${str(src?.id)}-${i}`}>
              {(source) => (
                <Text style={captionStyle()}>
                  {`[${source().index}] ${str(source().title)}${source().excerpt ? ` — ${str(source().excerpt)}` : ""}`}
                </Text>
              )}
            </Each>
          </View>
        )}
      </If>
    </View>
  );
}

function DiffViewerAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const files = () => {
    const listed = safeArray<any>(p().files);
    if (listed.length > 0) return listed;
    const hasSingle =
      p().filename !== undefined ||
      p().oldCode !== undefined ||
      p().newCode !== undefined ||
      safeArray(p().hunks).length > 0;
    if (!hasSingle) return [];
    return [
      {
        id: "__single",
        filename: str(p().filename, "diff"),
        language: str(p().language, "text"),
        hunks: safeArray<any>(p().hunks),
        oldCode: p().oldCode,
        newCode: p().newCode,
      },
    ];
  };
  const activeFileId = () => {
    const bound = isBound(ctx, "activeFileId");
    const raw = bound ? (p().activeFileId ?? files()[0]?.id) : (p().activeFileId ?? files()[0]?.id);
    return str(raw);
  };
  const activeFile = () => files().find((file) => str(file?.id) === activeFileId()) ?? files()[0];
  const viewMode = () => {
    const bound = isBound(ctx, "viewMode");
    const raw = bound
      ? (p().viewMode ?? p().defaultViewMode ?? "unified")
      : (p().viewMode ?? p().defaultViewMode ?? "unified");
    return str(raw, "unified");
  };
  const setActiveFile = (id: string) => {
    ctx.bindings().activeFileId?.(id);
    ctx.emit("activeFileChange", { activeFileId: id });
  };
  const setViewMode = (mode: "unified" | "split") => {
    ctx.bindings().viewMode?.(mode);
    ctx.emit("viewModeChange", { viewMode: mode });
  };
  const hunks = () => safeArray<any>(activeFile()?.hunks);
  const lineInk = (kind: unknown) =>
    kind === "add"
      ? toneColor("tone-success-ink")
      : kind === "del"
        ? toneColor("tone-danger-ink")
        : toneColor(SECONDARY);
  const linePrefix = (kind: unknown) => (kind === "add" ? "+" : kind === "del" ? "-" : " ");

  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Text style={titleStyle()}>{str(activeFile()?.filename ?? p().filename, "Diff")}</Text>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          <View
            testID={`${ctx.testID}-mode-unified`}
            onPress={() => setViewMode("unified")}
            style={viewMode() === "unified" ? chipActiveStyle() : chipStyle()}
          >
            <Text style={captionStyle()}>Unified</Text>
          </View>
          <View
            testID={`${ctx.testID}-mode-split`}
            onPress={() => setViewMode("split")}
            style={viewMode() === "split" ? chipActiveStyle() : chipStyle()}
          >
            <Text style={captionStyle()}>Split</Text>
          </View>
          <ToneButton
            testID={`${ctx.testID}-apply-all`}
            label="Apply all"
            variant="primary"
            size="xs"
            onPress={() => ctx.emit("applyAll", { filename: activeFile()?.filename ?? p().filename })}
          />
        </View>
      </View>
      <If when={files().length > 1}>
        {() => (
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            <Each of={files()} key={(f, i) => `${str(f?.id)}-${i}`}>
              {(file) => (
                <View
                  testID={`${ctx.testID}-file-${str(file().id)}`}
                  onPress={() => setActiveFile(str(file().id))}
                  style={str(file().id) === activeFileId() ? chipActiveStyle() : chipStyle()}
                >
                  <Text style={captionStyle()}>{str(file().filename)}</Text>
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
      <If when={hunks().length > 0}>
        {() => (
          <View style={{ flexDirection: "column", gap: 8 }}>
            <Each of={hunks()} key={(h, i) => `${str(h?.id)}-${i}`}>
              {(hunk) => (
                <View
                  testID={`${ctx.testID}-hunk-${str(hunk().id)}`}
                  style={{
                    borderWidth: 1,
                    borderColor: toneColor(BORDER),
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, backgroundColor: toneColor(MUTED_SURFACE) }}>
                    <Text style={monoStyle()}>{str(hunk().header, str(hunk().id))}</Text>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <ToneButton
                        testID={`${ctx.testID}-accept-${str(hunk().id)}`}
                        label="Accept"
                        variant="ghost"
                        size="xs"
                        onPress={() => ctx.emit("decision", { hunkId: str(hunk().id), decision: "accepted" })}
                      />
                      <ToneButton
                        testID={`${ctx.testID}-reject-${str(hunk().id)}`}
                        label="Reject"
                        variant="ghost"
                        size="xs"
                        onPress={() => ctx.emit("decision", { hunkId: str(hunk().id), decision: "rejected" })}
                      />
                    </View>
                  </View>
                  <View style={{ flexDirection: "column" }}>
                    <Each of={safeArray<any>(hunk().lines)} key={(_line, i) => i}>
                      {(line) => (
                        <View style={{ flexDirection: "row", gap: 6, paddingHorizontal: 8, paddingVertical: 1 }}>
                          <Text style={{ width: 28, fontSize: 12, color: toneColor(MUTED), textAlign: "right" }}>
                            {line().oldLine !== undefined ? String(line().oldLine) : ""}
                          </Text>
                          <Text style={{ width: 28, fontSize: 12, color: toneColor(MUTED), textAlign: "right" }}>
                            {line().newLine !== undefined ? String(line().newLine) : ""}
                          </Text>
                          <Text style={{ fontSize: 12, color: lineInk(line().kind) }}>
                            {`${linePrefix(line().kind)} ${str(line().content)}`}
                          </Text>
                        </View>
                      )}
                    </Each>
                  </View>
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
      <If when={hunks().length === 0 && (activeFile()?.oldCode !== undefined || activeFile()?.newCode !== undefined)}>
        {() => (
          <View style={{ flexDirection: "column", gap: 6 }}>
            {activeFile()?.oldCode !== undefined ? (
              <View style={{ flexDirection: "column", gap: 2 }}>
                <Text style={captionStyle()}>Before</Text>
                <Text style={{ ...monoStyle(), color: toneColor("tone-danger-ink") }}>{str(activeFile()?.oldCode)}</Text>
              </View>
            ) : null}
            {activeFile()?.newCode !== undefined ? (
              <View style={{ flexDirection: "column", gap: 2 }}>
                <Text style={captionStyle()}>After</Text>
                <Text style={{ ...monoStyle(), color: toneColor("tone-success-ink") }}>{str(activeFile()?.newCode)}</Text>
              </View>
            ) : null}
          </View>
        )}
      </If>
    </View>
  );
}

function chipStyle(): ViewStyle {
  return {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: toneColor(MUTED_SURFACE),
  };
}

function chipActiveStyle(): ViewStyle {
  return {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: toneColor("tone-bg-selected"),
  };
}

function ToolTraceAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const steps = () =>
    safeArray<any>(p().steps).map((step: any) => ({
      id: str(step?.id),
      tool: str(step?.tool),
      label: str(step?.label),
      status: step?.status,
      durationMs: step?.durationMs,
      diff: safeArray(step?.diff),
    }));
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneToolTrace
        testID={ctx.testID}
        title={p().title}
        defaultOpen={p().defaultOpen}
        steps={steps()}
      />
    </View>
  );
}

function ToolCallCardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const boundExpanded = () => isBound(ctx, "expanded");
  const expanded = () =>
    boundExpanded() ? Boolean(p().expanded) : (p().expanded ?? p().defaultExpanded ?? false);
  const setExpanded = (next: boolean) => {
    ctx.bindings().expanded?.(next);
    ctx.emit("change", { expanded: next });
  };
  const kind = () => str(p().kind, "generic");
  const status = () => str(p().status, "queued");
  const toolName = () => str(p().toolName);
  const title = () => str(p().title ?? p().toolName);
  const logs = () => {
    const raw = p().logs;
    if (typeof raw === "string") return [raw];
    return safeArray<any>(raw).map((line) => String(line));
  };
  const sqlResult = () => {
    const result = p().sqlResult;
    if (!result || typeof result !== "object") return undefined;
    return {
      columns: safeArray<any>(result.columns).map((c) => str(c)),
      rows: safeArray<any>(result.rows).map((row) => safeArray(row)),
    };
  };
  const searchResults = () =>
    safeArray<any>(p().searchResults).map((r) => ({
      ...r,
      url: safeUrl(r?.url),
    }));
  const screenshotUrl = () => safeUrl(p().src);

  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <View
          testID={`${ctx.testID}-header`}
          onPress={() => setExpanded(!expanded())}
          style={{ flex: 1, minWidth: 140, flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}
        >
          <Text style={titleStyle()}>{title()}</Text>
          <Text style={captionStyle()}>{`${kind()} · ${toolName()} · ${status()}`}</Text>
          {typeof p().durationMs === "number" ? (
            <Text style={captionStyle()}>{`${num(p().durationMs, 0)}ms`}</Text>
          ) : null}
          <Text style={captionStyle()}>{expanded() ? "Hide" : "Details"}</Text>
        </View>
        <If when={status() === "awaiting_approval"}>
          {() => (
            <View style={{ flexDirection: "row", gap: 4 }}>
              <ToneButton
                testID={`${ctx.testID}-approve`}
                label="Approve"
                variant="primary"
                size="xs"
                onPress={() => ctx.emit("approve", { toolName: toolName() })}
              />
              <ToneButton
                testID={`${ctx.testID}-reject`}
                label="Reject"
                variant="destructive"
                size="xs"
                onPress={() => ctx.emit("reject", { toolName: toolName() })}
              />
            </View>
          )}
        </If>
        <If when={status() === "error"}>
          {() => (
            <ToneButton
              testID={`${ctx.testID}-retry`}
              label="Retry"
              variant="secondary"
              size="xs"
              onPress={() => ctx.emit("retry", { toolName: toolName() })}
            />
          )}
        </If>
        <If when={status() === "running" || status() === "queued"}>
          {() => (
            <ToneButton
              testID={`${ctx.testID}-cancel`}
              label="Cancel"
              variant="ghost"
              size="xs"
              onPress={() => ctx.emit("cancel", { toolName: toolName() })}
            />
          )}
        </If>
      </View>

      <If when={kind() === "terminal" && p().command !== undefined}>
        {() => <Text style={monoStyle()}>{`$ ${str(p().command)}`}</Text>}
      </If>
      <If when={kind() === "sql" && p().query !== undefined}>
        {() => <Text style={monoStyle()}>{str(p().query)}</Text>}
      </If>
      <If when={kind() === "search" && p().searchQuery !== undefined}>
        {() => <Text style={secondaryStyle()}>{`Query: ${str(p().searchQuery)}`}</Text>}
      </If>
      <If when={p().error !== undefined}>
        {() => (
          <Text role="alert" style={{ fontSize: 13, color: toneColor("tone-danger-ink") }}>
            {str(p().error)}
          </Text>
        )}
      </If>
      <If when={p().approvalReason !== undefined}>
        {() => <Text style={captionStyle()}>{str(p().approvalReason)}</Text>}
      </If>
      <If when={expanded()}>
        {() => (
          <View style={{ flexDirection: "column", gap: 6 }}>
            <If when={kind() === "terminal"}>
              {() => (
                <View style={{ flexDirection: "column", gap: 4 }}>
                  <If when={logs().length > 0}>
                    {() => (
                      <View style={{ flexDirection: "column", gap: 2, padding: 8, borderRadius: 8, backgroundColor: toneColor(MUTED_SURFACE) }}>
                        <Each of={logs()} key={(_l, i) => i}>
                          {(line) => <Text style={monoStyle()}>{line()}</Text>}
                        </Each>
                      </View>
                    )}
                  </If>
                  {p().exitCode !== undefined ? (
                    <Text style={captionStyle()}>{`exit ${num(p().exitCode, 0)}`}</Text>
                  ) : null}
                </View>
              )}
            </If>
            <If when={kind() === "sql" && sqlResult() !== undefined}>
              {() => (
                <MiniTable
                  testID={`${ctx.testID}-sql`}
                  headers={() => sqlResult()?.columns ?? []}
                  rows={() => sqlResult()?.rows ?? []}
                />
              )}
            </If>
            <If when={kind() === "search" && searchResults().length > 0}>
              {() => (
                <View style={{ flexDirection: "column", gap: 4 }}>
                  <Each of={searchResults()} key={(r, i) => `${str(r?.title)}-${i}`}>
                    {(result) => (
                      <View style={{ flexDirection: "column", gap: 1 }}>
                        <Text style={{ fontSize: 13, color: toneColor(INK) }}>{str(result().title)}</Text>
                        <Text style={captionStyle()}>
                          {`${str(result().domain)}${result().url ? ` · ${str(result().url)}` : ""}${result().snippet ? ` — ${str(result().snippet)}` : ""}`}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              )}
            </If>
            <If when={kind() === "screenshot"}>
              {() => (
                <View style={{ flexDirection: "column", gap: 4 }}>
                  {screenshotUrl() !== undefined ? (
                    <Image
                      src={screenshotUrl()}
                      accessibilityLabel={p().imageAlt}
                      style={{ width: "100%", height: 160, borderRadius: 8 }}
                    />
                  ) : (
                    <Text style={captionStyle()}>{str(p().viewportLabel, "Screenshot")}</Text>
                  )}
                  {p().url !== undefined ? (
                    <Text style={monoStyle()}>{str(safeUrl(p().url) ?? p().url)}</Text>
                  ) : null}
                </View>
              )}
            </If>
            <If when={p().input !== undefined || p().output !== undefined}>
              {() => (
                <View style={{ flexDirection: "column", gap: 4 }}>
                  {p().input !== undefined ? (
                    <Text style={monoStyle()}>{`Input: ${formatCellDisplay(p().input)}`}</Text>
                  ) : null}
                  {p().output !== undefined ? (
                    <Text style={monoStyle()}>{`Output: ${formatCellDisplay(p().output)}`}</Text>
                  ) : null}
                </View>
              )}
            </If>
          </View>
        )}
      </If>
    </View>
  );
}

function AgentPlanCardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const steps = () => safeArray<any>(p().steps);
  const glyph = (status: unknown) =>
    status === "done" ? "✓" : status === "in_progress" ? "◐" : status === "skipped" ? "–" : "○";
  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <Text style={titleStyle()}>{str(p().title, "Plan")}</Text>
        <If when={!!p().editable}>
          {() => (
            <ToneButton
              testID={`${ctx.testID}-add`}
              label="Add step"
              variant="ghost"
              size="xs"
              onPress={() => ctx.emit("addStep", { title: "New step" })}
            />
          )}
        </If>
      </View>
      <Each of={steps()} key={(step, i) => `${str(step?.id)}-${i}`}>
        {(step) => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              testID={`${ctx.testID}-step-${str(step().id)}`}
              onPress={() => ctx.emit("toggleStep", { id: str(step().id) })}
              style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Text style={{ width: 16, fontSize: 13, color: statusInk(step().status) }}>{glyph(step().status)}</Text>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: step().status === "in_progress" ? "600" : "400",
                  color: step().status === "skipped" ? toneColor(MUTED) : toneColor(INK),
                }}
              >
                {str(step().title)}
              </Text>
              {step().detail ? <Text style={captionStyle()}>{str(step().detail)}</Text> : null}
            </View>
            <If when={!!p().editable}>
              {() => (
                <ToneButton
                  testID={`${ctx.testID}-remove-${str(step().id)}`}
                  label="Remove"
                  variant="ghost"
                  size="xs"
                  onPress={() => ctx.emit("removeStep", { id: str(step().id) })}
                />
              )}
            </If>
          </View>
        )}
      </Each>
    </View>
  );
}

function TokenMeterAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const used = () => Math.max(0, num(p().usedTokens, 0));
  const max = () => Math.max(1, num(p().maxTokens, 1));
  const percent = () => Math.max(0, Math.min(100, Math.round((used() / max()) * 100)));
  const tone = () => (percent() >= 90 ? "danger" : percent() >= 70 ? "warning" : "primary");
  const breakdown = () => {
    const raw = p().breakdown;
    return raw && typeof raw === "object" ? raw : {};
  };
  const tooltip = () =>
    `Used ${used()} of ${max()} tokens (${percent()}%)`;
  return (
    <View
      testID={ctx.testID}
      accessibilityLabel={tooltip()}
      onPress={() => ctx.emit("openTray", { usedTokens: used(), maxTokens: max() })}
      style={panelStyle({ gap: 6, alignItems: p().align === "center" ? "center" : p().align === "end" ? "flex-end" : "stretch" })}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, alignSelf: "stretch" }}>
        <Text style={titleStyle()}>{str(p().model, "Tokens")}</Text>
        <Text style={monoStyle()}>{`${used()} / ${max()}`}</Text>
      </View>
      <View style={{ alignSelf: "stretch" }}>
        <ToneProgress
          value={used()}
          max={max()}
          size="sm"
          tone={tone() as never}
          showValue={false}
          label={undefined}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Each of={["system", "history", "files", "output"]} key={(k) => k}>
          {(key) => (
            <Text style={captionStyle()}>{`${key()}: ${num(breakdown()[key()], 0)}`}</Text>
          )}
        </Each>
        {typeof p().cacheHitRate === "number" ? (
          <Text style={captionStyle()}>{`cache ${Math.round(num(p().cacheHitRate, 0) * 100)}%`}</Text>
        ) : null}
        {typeof p().estimatedCostUsd === "number" ? (
          <Text style={captionStyle()}>{`$${num(p().estimatedCostUsd, 0).toFixed(4)}`}</Text>
        ) : null}
        {typeof p().tokensPerSec === "number" ? (
          <Text style={captionStyle()}>{`${Math.round(num(p().tokensPerSec, 0))} tok/s`}</Text>
        ) : null}
      </View>
    </View>
  );
}

function ApprovalCardAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const bound = () => isBound(ctx, "status");
  const status = () => {
    const raw = bound() ? (p().status ?? "pending") : (p().status ?? "pending");
    return raw as "pending" | "approved" | "rejected";
  };
  return (
    <View testID={`${ctx.testID}-wrap`} style={{ width: "100%", minWidth: 0 }}>
      <ToneApprovalCard
        testID={ctx.testID}
        title={str(p().title)}
        scope={p().scope}
        riskLevel={p().riskLevel}
        parameters={p().parameters}
        status={status()}
        allowSessionToggle={p().allowSessionToggle}
        alwaysApproveLabel={p().alwaysApproveLabel}
        requireRejectReason={p().requireRejectReason}
        rejectReasonPlaceholder={p().rejectReasonPlaceholder}
        approveLabel={p().approveLabel}
        rejectLabel={p().rejectLabel}
        onApprove={() => {
          ctx.bindings().status?.("approved");
          ctx.emit("approve", { title: str(p().title) });
        }}
        onApproveAlways={() => {
          ctx.bindings().status?.("approved");
          ctx.emit("approveAlways", { title: str(p().title), always: true });
        }}
        onReject={(reason?: string) => {
          ctx.bindings().status?.("rejected");
          ctx.emit("reject", { title: str(p().title), reason });
        }}
        onParameterChange={(key: string, value: string) =>
          ctx.emit("parameterChange", { key, value })
        }
      />
    </View>
  );
}

function ContextTrayAdapter(ctx: ToneComponentRenderContext): JSX.Element {
  const p = propsOf(ctx);
  const items = () => safeArray<any>(p().items);
  return (
    <View testID={ctx.testID} style={panelStyle({ gap: 6 })}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={titleStyle()}>{str(p().title, "Context")}</Text>
        <Text style={captionStyle()}>{`${items().length} items · max ${num(p().maxTokens, 0)} tokens`}</Text>
      </View>
      <If when={!!p().compacting}>
        {() => <Text style={captionStyle()}>Compacting context…</Text>}
      </If>
      <Each of={items()} key={(item, i) => `${str(item?.id)}-${i}`}>
        {(item) => {
          const id = str(item().id);
          const enabled = item().enabled !== false;
          return (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View
                testID={`${ctx.testID}-toggle-${id}`}
                onPress={() => ctx.emit("toggleItem", { id, enabled: !enabled })}
                style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}
              >
                <Text style={{ fontSize: 12, color: enabled ? toneColor(SECONDARY) : toneColor(MUTED) }}>
                  {enabled ? "On" : "Off"}
                </Text>
                <Text style={{ fontSize: 13, color: enabled ? toneColor(INK) : toneColor(MUTED) }}>
                  {str(item().label)}
                </Text>
                <Text style={captionStyle()}>
                  {`${str(item().category)} · ${num(item().tokens, 0)}`}
                </Text>
              </View>
              <ToneButton
                testID={`${ctx.testID}-remove-${id}`}
                label="Remove"
                variant="ghost"
                size="xs"
                onPress={() => ctx.emit("removeItem", { id })}
              />
            </View>
          );
        }}
      </Each>
      <View style={{ flexDirection: "row", gap: 6 }}>
        <ToneButton
          testID={`${ctx.testID}-compact`}
          label="Compact"
          variant="secondary"
          size="xs"
          onPress={() => ctx.emit("compact")}
        />
        <ToneButton
          testID={`${ctx.testID}-prune`}
          label="Prune"
          variant="ghost"
          size="xs"
          onPress={() => ctx.emit("prune")}
        />
      </View>
    </View>
  );
}

// ── Extended catalog implementations (33) ────────────────────────────────────

export const toneExtendedImplementations: Readonly<Record<string, ToneComponentImplementation>> = {
  StatusView: StatusViewAdapter,
  Form: FormAdapter,
  ColorPicker: ColorPickerAdapter,
  KpiCard: KpiCardAdapter,
  DataTable: DataTableAdapter,
  VirtualDataGrid: VirtualDataGridAdapter,
  CodeBlock: CodeBlockAdapter,
  Markdown: MarkdownAdapter,
  Timeline: TimelineAdapter,
  ChartCard: ChartCardAdapter,
  BarChart: BarChartAdapter,
  LineAreaChart: LineAreaChartAdapter,
  DonutChart: DonutChartAdapter,
  Sparkline: SparklineAdapter,
  BreakdownBar: BreakdownBarAdapter,
  ComboChart: ComboChartAdapter,
  HeatmapGrid: HeatmapGridAdapter,
  MatrixHeatmap: MatrixHeatmapAdapter,
  FunnelChart: FunnelChartAdapter,
  RadialGauge: RadialGaugeAdapter,
  Dialog: DialogAdapter,
  Sheet: SheetAdapter,
  Drawer: DrawerAdapter,
  ConfirmDialog: ConfirmDialogAdapter,
  ReasoningPanel: ReasoningPanelAdapter,
  SourcesBar: SourcesBarAdapter,
  DiffViewer: DiffViewerAdapter,
  ToolTrace: ToolTraceAdapter,
  ToolCallCard: ToolCallCardAdapter,
  AgentPlanCard: AgentPlanCardAdapter,
  TokenMeter: TokenMeterAdapter,
  ApprovalCard: ApprovalCardAdapter,
  ContextTray: ContextTrayAdapter,
};

