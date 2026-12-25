import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneSpecRenderer,
  toneRegistry,
  type ToneRendererRuntime,
  type ToneSpec,
  type ToneValidationViolation,
} from "nsh-tone/genui";

const extendedSpec: ToneSpec = {
  root: "page",
  state: {
    email: "",
    color: "#0B7FFF",
    tableSearch: "",
    breakActive: null,
    diffView: "unified",
    diffFile: "a",
    openDialog: false,
    openSheet: false,
    openDrawer: false,
    openConfirm: false,
    reasoningOpen: false,
    toolExpanded: false,
    approvalStatus: "pending",
  },
  elements: {
    page: {
      type: "Stack",
      props: { direction: "vertical", gap: "sm" },
      children: [
        "heading",
        "form",
        "status-view",
        "color-picker",
        "kpi-card",
        "data-table",
        "virtual-grid",
        "code-block",
        "markdown",
        "timeline",
        "chart-card",
        "line-area-chart",
        "donut-chart",
        "sparkline",
        "breakdown-bar",
        "combo-chart",
        "heatmap-grid",
        "matrix-heatmap",
        "funnel-chart",
        "radial-gauge",
        "dialog",
        "sheet",
        "drawer",
        "confirm-dialog",
        "reasoning-panel",
        "sources-bar",
        "diff-viewer",
        "tool-trace",
        "tool-call-card",
        "agent-plan-card",
        "token-meter",
        "approval-card",
        "context-tray",
      ],
    },
    heading: { type: "Text", props: { content: "GenUI Extended Showcase", variant: "heading" } },
    form: {
      type: "Form",
      props: {
        formId: "profile",
        title: "Profile form",
        description: "Enter a work email",
        submitLabel: "Save",
        resetLabel: "Reset",
        showActions: true,
        gap: "sm",
      },
      children: ["form-email"],
      on: {
        submit: { action: "notify", params: { title: "form-submit" } },
        reset: { action: "notify", params: { title: "form-reset" } },
      },
    },
    "form-email": {
      type: "Input",
      props: { label: "Work email", value: { $bindState: "/email" }, name: "email", placeholder: "you@work.com" },
      validate: { required: true, email: true },
    },
    "status-view": {
      type: "StatusView",
      props: {
        status: "empty",
        title: "Nothing here yet",
        description: "Create your first deployment",
        code: "EMPTY",
        primaryActionLabel: "Create",
        secondaryActionLabel: "Refresh",
      },
      on: {
        primaryAction: { action: "notify", params: { title: "status-primary" } },
        secondaryAction: { action: "notify", params: { title: "status-secondary" } },
      },
    },
    "color-picker": {
      type: "ColorPicker",
      props: {
        label: "Color",
        value: { $bindState: "/color" },
        format: "hex",
        showAlpha: true,
        swatches: ["#0B7FFF", "#10B981", "#F59E0B"],
      },
      on: { change: { action: "notify", params: { title: "color-change" } } },
    },
    "kpi-card": {
      type: "KpiCard",
      props: {
        label: "MRR",
        value: 12800,
        prefix: "$",
        delta: "+8.2%",
        deltaTone: "success",
        comparison: "vs last month",
        sparkline: [4, 6, 5, 8, 7, 9],
        footer: "Billing overview",
      },
      on: { press: { action: "notify", params: { title: "kpi-press" } } },
    },
    "data-table": {
      type: "DataTable",
      props: {
        columns: [
          { id: "name", header: "Name", accessorKey: "name", sortable: true },
          { id: "role", header: "Role", accessorKey: "role" },
          { id: "seats", header: "Seats", accessorKey: "seats", align: "right" },
        ],
        rows: [
          { id: "r1", name: "Ada Lovelace", role: "Owner", seats: 5 },
          { id: "r2", name: "Grace Hopper", role: "Admin", seats: 3 },
        ],
        rowIdKey: "id",
        searchPlaceholder: "Search people",
        searchValue: { $bindState: "/tableSearch" },
        pageSize: 5,
        emptyTitle: "No people",
      },
      on: {
        rowClick: { action: "notify", params: { title: "row-click" } },
        searchChange: { action: "notify", params: { title: "table-search" } },
      },
    },
    "virtual-grid": {
      type: "VirtualDataGrid",
      props: {
        columns: [
          { id: "name", header: "Name", accessorKey: "name", sortable: true, resizable: true },
          { id: "role", header: "Role", accessorKey: "role" },
          { id: "seats", header: "Seats", accessorKey: "seats", numeric: true, align: "right" },
        ],
        rows: [
          { id: "g1", name: "Linus Torvalds", role: "Maintainer", seats: 9 },
          { id: "g2", name: "Margaret Hamilton", role: "Engineer", seats: 2 },
        ],
        rowIdKey: "id",
        height: 140,
        searchPlaceholder: "Search grid",
        emptyTitle: "No grid rows",
      },
      on: { rowClick: { action: "notify", params: { title: "grid-row-click" } } },
    },
    "code-block": {
      type: "CodeBlock",
      props: {
        title: "example.ts",
        language: "ts",
        code: "export const tone = 'ui';\nconsole.log(tone);",
        showLineNumbers: true,
        highlightLines: [2],
      },
    },
    markdown: {
      type: "Markdown",
      props: {
        content: "# Release notes\n\n- Faster streaming\n- Safer rendering",
        size: "sm",
        citations: [
          {
            id: "c1",
            index: 1,
            title: "Design doc",
            domain: "docs.example",
            url: "https://example.com/design",
            excerpt: "Design details",
            confidence: 0.92,
          },
        ],
      },
      on: { selectCitation: { action: "notify", params: { title: "citation" } } },
    },
    timeline: {
      type: "Timeline",
      props: {
        items: [
          { id: "t1", title: "Deployed", time: "10:00", detail: "Version 1.2", badge: "New", meta: "prod", tone: "success" },
          { id: "t2", title: "Verified", time: "10:05", detail: "All checks green", tone: "info" },
        ],
      },
    },
    "chart-card": {
      type: "ChartCard",
      props: {
        title: "Revenue",
        subtitle: "Last quarter",
        metric: "$48.2k",
        delta: "+12%",
        deltaTone: "success",
        defaultView: "chart",
        showExportCsv: true,
        footer: "Updated today",
      },
      children: ["bar-chart"],
      on: { exportCsv: { action: "notify", params: { title: "chart-export" } } },
    },
    "bar-chart": {
      type: "BarChart",
      props: {
        labels: ["Jan", "Feb", "Mar"],
        series: [
          { id: "sales", label: "Sales", data: [10, 20, 15], colorVar: "var(--tone-chart-1)" },
          { id: "costs", label: "Costs", data: [5, 8, 7], colorVar: "var(--tone-chart-2)" },
        ],
        height: 120,
        showLegend: true,
        showValues: true,
        ariaLabel: "Monthly revenue bars",
        emptyLabel: "No bars",
      },
      on: { pointClick: { action: "notify", params: { title: "bar-point" } } },
    },
    "line-area-chart": {
      type: "LineAreaChart",
      props: {
        labels: ["W1", "W2", "W3", "W4"],
        series: [{ id: "visits", label: "Visits", data: [4, 8, 6, 10], area: true }],
        height: 110,
        showLegend: true,
        ariaLabel: "Weekly visits",
        emptyLabel: "No visits",
      },
      on: { pointClick: { action: "notify", params: { title: "line-point" } } },
    },
    "donut-chart": {
      type: "DonutChart",
      props: {
        segments: [
          { id: "direct", label: "Direct", value: 60 },
          { id: "search", label: "Search", value: 40 },
        ],
        centerLabel: "Total",
        centerValue: "100",
        showLegend: true,
      },
    },
    sparkline: {
      type: "Sparkline",
      props: {
        data: [2, 4, 3, 6, 5, 8],
        width: 120,
        height: 28,
        variant: "bars",
        showEndDot: true,
        ariaLabel: "Trend sparkline",
      },
    },
    "breakdown-bar": {
      type: "BreakdownBar",
      props: {
        title: "Usage",
        segments: [
          { id: "b1", label: "Compute", value: 60 },
          { id: "b2", label: "Storage", value: 30 },
          { id: "b3", label: "Network", value: 10 },
        ],
        showTotal: true,
        activeId: { $bindState: "/breakActive" },
        showPercent: true,
        ariaLabel: "Usage breakdown",
      },
      on: { select: { action: "notify", params: { title: "breakdown-select" } } },
    },
    "combo-chart": {
      type: "ComboChart",
      props: {
        labels: ["Q1", "Q2", "Q3"],
        barSeries: [{ id: "rev", label: "Revenue", data: [10, 15, 12] }],
        lineSeries: [{ id: "churn", label: "Churn", data: [2, 3, 1] }],
        height: 110,
        showLegend: true,
        ariaLabel: "Revenue and churn",
      },
      on: { pointClick: { action: "notify", params: { title: "combo-point" } } },
    },
    "heatmap-grid": {
      type: "HeatmapGrid",
      props: {
        data: [
          { date: "Mon", count: 3 },
          { date: "Tue", count: 7 },
          { date: "Wed", count: 5 },
        ],
        unitLabel: "commits",
      },
    },
    "matrix-heatmap": {
      type: "MatrixHeatmap",
      props: {
        xLabels: ["A", "B"],
        yLabels: ["X", "Y"],
        cells: [
          { x: 0, y: 0, value: 4 },
          { x: 1, y: 0, value: 8 },
          { x: 0, y: 1, value: 2 },
          { x: 1, y: 1, value: 6 },
        ],
        showValues: true,
        unitLabel: "ms",
        ariaLabel: "Latency matrix",
      },
      on: { cellClick: { action: "notify", params: { title: "matrix-cell" } } },
    },
    "funnel-chart": {
      type: "FunnelChart",
      props: {
        stages: [
          { id: "s1", label: "Visits", value: 1000 },
          { id: "s2", label: "Signups", value: 400 },
          { id: "s3", label: "Paid", value: 120 },
        ],
        showStepRates: true,
        showOverallRates: true,
        ariaLabel: "Conversion funnel",
      },
      on: { stageClick: { action: "notify", params: { title: "funnel-stage" } } },
    },
    "radial-gauge": {
      type: "RadialGauge",
      props: {
        value: 72,
        min: 0,
        max: 100,
        label: "Score",
        sublabel: "Quality",
        showBounds: true,
        ariaLabel: "Quality score",
      },
    },
    dialog: {
      type: "Dialog",
      props: {
        open: { $bindState: "/openDialog" },
        title: "Settings",
        description: "Change preferences",
        closeOnEscape: true,
        closeOnBackdropClick: true,
      },
      children: ["dialog-body"],
      on: {
        change: { action: "notify", params: { title: "dialog-change" } },
        close: { action: "notify", params: { title: "dialog-close" } },
      },
    },
    "dialog-body": { type: "Text", props: { content: "Dialog body", variant: "body" } },
    sheet: {
      type: "Sheet",
      props: { open: { $bindState: "/openSheet" }, title: "Filters", description: "Refine results", side: "right" },
      children: ["sheet-body"],
      on: {
        change: { action: "notify", params: { title: "sheet-change" } },
        close: { action: "notify", params: { title: "sheet-close" } },
      },
    },
    "sheet-body": { type: "Text", props: { content: "Sheet body", variant: "body" } },
    drawer: {
      type: "Drawer",
      props: { open: { $bindState: "/openDrawer" }, title: "Actions", description: "Quick actions" },
      children: ["drawer-body"],
      on: {
        change: { action: "notify", params: { title: "drawer-change" } },
        close: { action: "notify", params: { title: "drawer-close" } },
      },
    },
    "drawer-body": { type: "Text", props: { content: "Drawer body", variant: "body" } },
    "confirm-dialog": {
      type: "ConfirmDialog",
      props: {
        open: { $bindState: "/openConfirm" },
        title: "Delete workspace?",
        message: "This cannot be undone.",
        destructive: true,
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
      },
      on: {
        confirm: { action: "notify", params: { title: "confirm-yes" } },
        cancel: { action: "notify", params: { title: "confirm-cancel" } },
        change: { action: "notify", params: { title: "confirm-change" } },
      },
    },
    "reasoning-panel": {
      type: "ReasoningPanel",
      props: {
        status: "done",
        title: "Analysis",
        durationSec: 3.2,
        steps: ["Read spec", "Check inputs", "Draft answer"],
        content: "Final reasoning summary",
        open: { $bindState: "/reasoningOpen" },
      },
      on: { change: { action: "notify", params: { title: "reasoning-change" } } },
    },
    "sources-bar": {
      type: "SourcesBar",
      props: {
        sources: [
          { id: "s1", index: 1, title: "Tone UI docs", domain: "tone.dev", url: "https://tone.dev/docs", excerpt: "Component docs", confidence: 0.9 },
          { id: "s2", index: 2, title: "NSH guide", domain: "nsh.dev", url: "https://nsh.dev/guide", excerpt: "Reactive guide" },
        ],
        defaultExpanded: false,
      },
      on: { selectSource: { action: "notify", params: { title: "source-select" } } },
    },
    "diff-viewer": {
      type: "DiffViewer",
      props: {
        files: [
          {
            id: "a",
            filename: "a.ts",
            language: "ts",
            hunks: [
              {
                id: "h1",
                header: "@@ -1,2 +1,2 @@",
                lines: [
                  { kind: "del", oldLine: 1, content: "const x = 1;" },
                  { kind: "add", newLine: 1, content: "const x = 2;" },
                  { kind: "context", oldLine: 2, newLine: 2, content: "export { x };" },
                ],
              },
            ],
          },
          {
            id: "b",
            filename: "b.ts",
            language: "ts",
            hunks: [
              { id: "h2", header: "@@ -1 +1 @@", lines: [{ kind: "add", newLine: 1, content: "const y = 3;" }] },
            ],
          },
        ],
        activeFileId: { $bindState: "/diffFile" },
        viewMode: { $bindState: "/diffView" },
        defaultViewMode: "unified",
      },
      on: {
        decision: { action: "notify", params: { title: "diff-decision" } },
        applyAll: { action: "notify", params: { title: "apply-all" } },
      },
    },
    "tool-trace": {
      type: "ToolTrace",
      props: {
        title: "Trace",
        defaultOpen: false,
        steps: [
          { id: "st1", tool: "read_file", label: "Read config", status: "done", durationMs: 42 },
          { id: "st2", tool: "sql.query", label: "Fetch rows", status: "running" },
        ],
      },
    },
    "tool-call-card": {
      type: "ToolCallCard",
      props: {
        kind: "terminal",
        toolName: "shell",
        title: "Run tests",
        status: "awaiting_approval",
        command: "npm test",
        logs: ["test 1 passed", "test 2 passed"],
        exitCode: 0,
        approvalReason: "Needs shell access",
        defaultExpanded: false,
        expanded: { $bindState: "/toolExpanded" },
      },
      on: {
        approve: { action: "notify", params: { title: "tool-approve" } },
        reject: { action: "notify", params: { title: "tool-reject" } },
        cancel: { action: "notify", params: { title: "tool-cancel" } },
        retry: { action: "notify", params: { title: "tool-retry" } },
        change: { action: "notify", params: { title: "tool-change" } },
      },
    },
    "agent-plan-card": {
      type: "AgentPlanCard",
      props: {
        title: "Migration plan",
        editable: true,
        steps: [
          { id: "p1", title: "Audit", detail: "Inventory APIs", status: "done" },
          { id: "p2", title: "Implement", detail: "Port modules", status: "in_progress" },
          { id: "p3", title: "Verify", status: "pending" },
        ],
      },
      on: {
        toggleStep: { action: "notify", params: { title: "plan-toggle" } },
        addStep: { action: "notify", params: { title: "plan-add" } },
        removeStep: { action: "notify", params: { title: "plan-remove" } },
      },
    },
    "token-meter": {
      type: "TokenMeter",
      props: {
        usedTokens: 12000,
        maxTokens: 20000,
        breakdown: { system: 1000, history: 5000, files: 4000, output: 2000 },
        cacheHitRate: 0.25,
        estimatedCostUsd: 0.0123,
        tokensPerSec: 84,
        model: "tone-mini",
        align: "start",
      },
      on: { openTray: { action: "notify", params: { title: "token-tray" } } },
    },
    "approval-card": {
      type: "ApprovalCard",
      props: {
        title: "Deploy production",
        scope: ["repo: tone", "env: prod"],
        riskLevel: "high",
        parameters: [
          { key: "version", value: "1.2.0", editable: true, description: "Release tag" },
          { key: "region", value: "us-east", editable: false },
        ],
        status: { $bindState: "/approvalStatus" },
        allowSessionToggle: true,
        requireRejectReason: false,
        approveLabel: "Deploy",
        rejectLabel: "Reject",
      },
      on: {
        approve: { action: "notify", params: { title: "approval-approve" } },
        approveAlways: { action: "notify", params: { title: "approval-always" } },
        reject: { action: "notify", params: { title: "approval-reject" } },
        parameterChange: { action: "notify", params: { title: "approval-param" } },
      },
    },
    "context-tray": {
      type: "ContextTray",
      props: {
        title: "Context",
        maxTokens: 8000,
        compacting: false,
        items: [
          { id: "i1", category: "system", label: "System prompt", tokens: 400, enabled: true },
          { id: "i2", category: "file", label: "README.md", tokens: 1200, enabled: true, detail: "Project readme" },
          { id: "i3", category: "history", label: "Chat history", tokens: 2400, enabled: false },
        ],
      },
      on: {
        toggleItem: { action: "notify", params: { title: "ctx-toggle" } },
        removeItem: { action: "notify", params: { title: "ctx-remove" } },
        compact: { action: "notify", params: { title: "ctx-compact" } },
        prune: { action: "notify", params: { title: "ctx-prune" } },
      },
    },
  },
};

function App() {
  const logs = signal<string[]>([]);
  const stateText = signal("{}");
  const violations = signal<string[]>([]);
  const runtimeSig = signal<ToneRendererRuntime | undefined>(undefined);
  const log = (entry: string) => logs.update((list) => [...list, entry]);

  const openOverlay = (path: string) => {
    runtimeSig()?.setState(path, true);
  };

  return (
    <View testID="ext-root" style={{ flex: 1, padding: 16, gap: 10 }}>
      <View testID="ext-toolbar" style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View
          testID="ext-open-dialog"
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => openOverlay("/openDialog")}
        >
          <Text>Open dialog</Text>
        </View>
        <View
          testID="ext-open-sheet"
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => openOverlay("/openSheet")}
        >
          <Text>Open sheet</Text>
        </View>
        <View
          testID="ext-open-drawer"
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => openOverlay("/openDrawer")}
        >
          <Text>Open drawer</Text>
        </View>
        <View
          testID="ext-open-confirm"
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: "#d4d4d8" }}
          onPress={() => openOverlay("/openConfirm")}
        >
          <Text>Open confirm</Text>
        </View>
      </View>
      <Text testID="ext-log">{logs().join("|")}</Text>
      <Text testID="ext-violations">{violations().join("|")}</Text>
      <Text testID="ext-state">{stateText()}</Text>
      <ToneSpecRenderer
        testID="ext-surface"
        spec={extendedSpec}
        registry={toneRegistry}
        actionHandlers={{
          notify: (params) => {
            log(`notify:${String(params.title ?? "")}`);
          },
          setState: () => {},
        }}
        onStateChange={(nextState) => {
          stateText.set(JSON.stringify(nextState));
        }}
        onValidationError={(violation: ToneValidationViolation) => {
          violations.update((list) => [...list, violation.code]);
        }}
        onRuntimeReady={(runtime) => {
          runtimeSig.set(runtime);
          stateText.set(JSON.stringify(runtime.getState()));
        }}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <App />
  </Window>
));
