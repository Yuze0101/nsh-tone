/**
 * ToneToolTrace — Tone UI's collapsible tool-call trace on NSH Views,
 * `nsh/base` Button/Collapsible, ToneSpinner, ToneIcon and ToneCodeBlock
 * (bucket B).
 *
 * A full-width trigger summarizes the trace (title or step count, or the
 * running step's label with a pulsing status text) and rotates its chevron
 * while open. The revealed steps panel is a start-ruled 8pt-indented column of
 * rows: status glyph, mono tool name, single-line label, optional tabular
 * duration and, for steps with `input`/`output`, a chevron that toggles a
 * subtle IO panel (mono code wells, 160pt max height). Diffs render through
 * ToneCodeBlock with added/removed line highlights.
 *
 * NSH deviations are documented in `docs-site/src/content/api/tool-trace.*.md`:
 * step reveal uses `nsh/base` Collapsible (native layout spring), there is no
 * Motion stagger or status cross-fade, running shimmer pulses via
 * `animate-pulse` in place (the standalone ToneThinkingShimmer atom runs the
 * full per-character muted → ink → muted sweep with optional elapsed time), and
 * the bundled icon subset draws the cancelled Slash glyph on Canvas.
 */
import {
  Canvas,
  locale as nshLocale,
  Path2D,
  reduceMotion,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Collapsible } from "nsh/base";
import {
  formatTraceDuration,
  toneColor,
  traceJsonStringify,
  toolTraceLook,
  type ToneToolTraceDiffKind,
  type ToneToolTraceStatus,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneCodeBlock } from "./code-block";
import { ToneSpinner } from "./spinner";

export { formatTraceDuration, traceJsonStringify };
export type { ToneToolTraceStatus, ToneToolTraceDiffKind };

export interface ToneToolTraceStep {
  /** Stable id used for testIDs and per-step expansion state. */
  id: string;
  /** Tool name shown in the mono 13pt slot (e.g. `read_file`, `sql.query`). */
  tool: string;
  /** Human description of the step (truncated to one line). */
  label: string;
  /** Lifecycle status controls the status glyph and label ink. */
  status: ToneToolTraceStatus;
  /** Optional duration; formatted as `ms` or one-decimal `s`. */
  durationMs?: number;
  /** Optional structured input payload revealed when the step expands. */
  input?: unknown;
  /** Optional structured output payload revealed when the step expands. */
  output?: unknown;
  /** Optional diff lines rendered in a text ToneCodeBlock below the step. */
  diff?: ReadonlyArray<{ kind: ToneToolTraceDiffKind; line: string }>;
}

export interface ToneToolTraceProps {
  /** Steps in display order (read reactively). */
  steps: ReadonlyArray<ToneToolTraceStep>;
  /** Optional summary title; defaults to `N steps` / `N 个步骤`. */
  title?: string;
  /** Initially open (default `true`). Uncontrolled. */
  defaultOpen?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Accessible label on the root (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Extra root style over the column layout. */
  style?: ViewStyle;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
}

/** Lucide Slash (cancelled) drawn on Canvas: the bundled subset has no slash glyph. */
function SlashGlyph(props: { size: number; testID?: string }) {
  return (
    <Canvas
      testID={props.testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: props.size, height: props.size }}
      draw={(cx: any, { width }: { width: number }) => {
        cx.save();
        cx.scale(width / 24, width / 24);
        cx.strokeStyle = toneColor("tone-ink-muted");
        cx.lineWidth = (1.5 * 24) / width;
        cx.lineCap = "round";
        cx.beginPath();
        cx.moveTo(22, 2);
        cx.lineTo(2, 22);
        cx.stroke();
        cx.restore();
      }}
    />
  );
}

const hasNode = (node: unknown): boolean =>
  node !== undefined && node !== null && node !== false && node !== "";

export function ToneToolTrace(props: ToneToolTraceProps) {
  const open = signal(props.defaultOpen ?? true);
  const expandedSteps = signal<ReadonlySet<string>>(new Set());
  const look = toolTraceLook({
    open: () => open(),
    style: () => props.style,
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = () => String(props.locale ?? nshLocale() ?? "en");
  const isZh = () => resolvedLocale().trim().toLowerCase().startsWith("zh");
  const runningStep = () => props.steps.find((s) => s.status === "running");
  const summaryTitle = () => props.title ?? (isZh() ? `${props.steps.length} 个步骤` : `${props.steps.length} steps`);

  const toggleOpen = () => open.set(!open());
  const toggleStep = (id: string) => {
    const next = new Set(expandedSteps());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    expandedSteps.set(next);
  };

  const shimmer = (testID: string | undefined, fontSize: number, text: string) => (
    <Text
      testID={testID}
      role="status"
      accessibilityLiveRegion="polite"
      class={reduceMotion() ? "" : "animate-pulse"}
      style={look.shimmerStyle(fontSize)}
    >
      {text}
    </Text>
  );

  const statusGlyph = (step: ToneToolTraceStep) => {
    const id = (suffix: string) => base(`step-${step.id}-${suffix}`);
    switch (step.status) {
      case "running":
        return <ToneSpinner testID={id("spinner")} size="sm" tone="muted" />;
      case "pending":
        return <ToneIcon testID={id("status-icon")} name="clock" size={12} tint={look.faintInk} />;
      case "cancelled":
        return <SlashGlyph testID={id("status-icon")} size={12} />;
      case "error":
        return (
          <ToneIcon testID={id("status-icon")} name="circle-alert" size={13} tint={look.dangerInk} />
        );
      default:
        return <ToneIcon testID={id("status-icon")} name="check" size={13} tint={look.successInk} />;
    }
  };

  const stepLabel = (step: ToneToolTraceStep) =>
    step.status === "running" ? (
      shimmer(base(`step-${step.id}-label`), 13, step.label)
    ) : (
      <Text testID={base(`step-${step.id}-label`)} style={look.stepLabelStyle(step.status)}>
        {step.label}
      </Text>
    );

  const ioBlock = (stepId: string, kind: "input" | "output", value: unknown) => {
    const text =
      typeof value === "string" ? value : traceJsonStringify(value, { space: 2, maxChars: 8000 });
    const id = (suffix: string) => base(`step-${stepId}-${kind}-${suffix}`);
    return (
      <View testID={base(`step-${stepId}-${kind}`)} style={look.ioBlockStyle}>
        <Text testID={id("label")} style={look.ioLabelStyle}>
          {kind === "input" ? (isZh() ? "输入" : "Input") : isZh() ? "输出" : "Output"}
        </Text>
        <Scroll testID={id("scroll")} style={look.ioPreStyle}>
          <View style={look.ioPreInnerStyle}>
            <Text testID={id("code")} style={look.ioCodeStyle}>
              {text}
            </Text>
          </View>
        </Scroll>
      </View>
    );
  };

  const ioBlocks = (stepId: string) => {
    const step = props.steps.find((s) => s.id === stepId);
    if (!step) return null;
    const hasInput = step.input !== undefined;
    const hasOutput = step.output !== undefined;
    if (!hasInput && !hasOutput) return null;
    return (
      <>
        {hasInput ? ioBlock(stepId, "input", step.input) : null}
        {hasOutput ? ioBlock(stepId, "output", step.output) : null}
      </>
    );
  };

  const ioPanel = (stepId: string) => (
    <View testID={base(`step-${stepId}-io`)} style={look.ioPanelStyle}>
      {ioBlocks(stepId)}
    </View>
  );

  const diffBlock = (step: ToneToolTraceStep) => {
    const diff = step.diff;
    if (!diff || diff.length === 0) return null;
    const diffCode = diff.map((d) => d.line).join("\n");
    const addedLines: number[] = [];
    const removedLines: number[] = [];
    diff.forEach((d, idx) => {
      if (d.kind === "add") addedLines.push(idx + 1);
      else if (d.kind === "del") removedLines.push(idx + 1);
    });
    return (
      <ToneCodeBlock
        testID={base(`step-${step.id}-diff`)}
        title={step.tool}
        code={diffCode}
        language="text"
        addedLines={addedLines}
        removedLines={removedLines}
        showLineNumbers={false}
        showWrapToggle={false}
        highlight={false}
        locale={resolvedLocale()}
        style={{ marginTop: 6 }}
      />
    );
  };

  const stepView = (step: ToneToolTraceStep) => {
    const hasIo = step.input !== undefined || step.output !== undefined;
    const expanded = () => expandedSteps().has(step.id);
    const rowContent = (
      <>
        <View testID={base(`step-${step.id}-left`)} style={look.stepLeftStyle}>
          <View testID={base(`step-${step.id}-status`)} style={look.statusBoxStyle}>
            {statusGlyph(step)}
          </View>
          <Text testID={base(`step-${step.id}-tool`)} style={look.toolStyle}>
            {step.tool}
          </Text>
          {stepLabel(step)}
        </View>
        <View testID={base(`step-${step.id}-right`)} style={look.stepRightStyle}>
          {step.durationMs !== undefined ? (
            <Text testID={base(`step-${step.id}-duration`)} style={look.durationStyle}>
              {formatTraceDuration(step.durationMs)}
            </Text>
          ) : null}
          {hasIo ? (
            <View testID={base(`step-${step.id}-chevron`)} style={look.stepChevronStyle(expanded())}>
              <ToneIcon name="chevron-down" size={12} tint={look.faintInk} />
            </View>
          ) : null}
        </View>
      </>
    );
    return (
      <View testID={base(`step-${step.id}`)} style={look.stepWrapStyle}>
        {hasIo ? (
          <Button
            testID={base(`step-${step.id}-row`)}
            expanded={expanded()}
            style={look.stepButtonStyle}
            hoverStyle={look.stepButtonHoverStyle}
            focusVisibleStyle={look.stepButtonFocusVisibleStyle}
            onPress={() => toggleStep(step.id)}
          >
            {rowContent}
          </Button>
        ) : (
          <View testID={base(`step-${step.id}-row`)} style={look.stepStaticRowStyle}>
            {rowContent}
          </View>
        )}
        {hasIo ? (
          <Collapsible open={expanded()} reveal content={ioPanel(step.id)}>
            <></>
          </Collapsible>
        ) : null}
        {diffBlock(step)}
      </View>
    );
  };

  const stepsBody = () => props.steps.map(stepView);

  const trigger = (
    <Button
      testID={base("trigger")}
      expanded={open()}
      style={look.triggerStyle}
      hoverStyle={look.triggerHoverStyle}
      focusVisibleStyle={look.triggerFocusVisibleStyle}
      onPress={toggleOpen}
    >
      <View testID={base("trigger-left")} style={look.triggerLeftStyle}>
        <View testID={base("trigger-icon")} style={look.triggerIconBoxStyle}>
          <ToneIcon name="terminal" size={13} tint={look.mutedInk} />
        </View>
        {runningStep() ? (
          shimmer(base("trigger-shimmer"), 14, runningStep()!.label)
        ) : (
          <Text testID={base("trigger-title")} style={look.summaryStyle}>
            {summaryTitle()}
          </Text>
        )}
      </View>
      <View testID={base("trigger-chevron")} style={look.triggerChevronStyle(open())}>
        <ToneIcon name="chevron-down" size={14} tint={look.mutedInk} />
      </View>
    </Button>
  );

  const stepsPanel = (
    <View testID={base("steps")} style={look.stepsStyle}>
      {stepsBody()}
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
    >
      {trigger}
      <Collapsible open={open()} reveal content={stepsPanel}>
        <></>
      </Collapsible>
    </View>
  );
}

export const ToolTrace = ToneToolTrace;
export type ToolTraceProps = ToneToolTraceProps;
export type ToolTraceStep = ToneToolTraceStep;
export type ToolTraceStatus = ToneToolTraceStatus;
export default ToneToolTrace;
