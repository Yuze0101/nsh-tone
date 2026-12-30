/**
 * ToneDiffViewer — Tone UI's AI code-change reviewer on NSH Views, ToneButton,
 * ToneBadge, ToneSegmentedControl, ToneIcon and `nsh` Scroll (bucket B).
 *
 * Renders a `.tone-card` with an optional multi-file tab strip (sm
 * ToneSegmentedControl with file-kind-tinted glyphs and `name +adds -dels`
 * labels), a file header (glyph, mono filename, optional language badge,
 * tabular +adds/-dels, Unified / Side-by-Side mode control, Accept all while
 * anything is pending) and a stack of hunks. Each hunk has a recessed toolbar
 * (mono `@@` header, Reject / Accept while pending, or an Accepted / Rejected
 * badge and Undo once decided) over horizontally-scrolling mono code lines in
 * unified (46 / 40 / 18pt gutter columns, 2pt start bars, soft fills, word
 * marks) or side-by-side mode (two equal 36 / 16pt-gutter halves). Long
 * context runs fold into an Expand N hidden lines row. Hunks can be supplied
 * directly or generated from `oldCode` / `newCode` via `createToneDiffHunks`.
 *
 * NSH deviations are documented in `docs-site/src/content/api/diff-viewer.*.md`:
 * Tone's ToneFileIcon per-kind SVG is a `file-text` ToneIcon tinted with
 * `fileKindTint`; Tone's rich segmented tab labels (two-tone +adds/-dels and
 * 160pt name cap) collapse into a plain mono string label; bundled icons
 * replace RotateCcw / UnfoldVertical with `refresh-cw` / `chevron-down` and
 * sm button glyphs render at 14pt; the light `UnfoldVertical` glyph sits in a
 * `role="button"` row instead of a native button; haptic/sound triggers are
 * no-ops on NSH; `className` / `class` / `testID` / `style` map onto the root
 * View; nested word-mark spans apply colour and wash without padding/radius.
 */
import { locale as nshLocale, Scroll, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  buildSplitDiffRows,
  buildUnifiedDiffEntries,
  computeDiffInlineMap,
  countPendingDiffHunks,
  countToneDiffStats,
  createToneDiffHunks,
  diffCollapseRunIndex,
  diffDecisionKey,
  diffViewerLook,
  formatDiffExpandHidden,
  formatDiffFileTabLabel,
  resolveDiffHunkDecision,
  resolveDiffViewerCopy,
  resolveDiffViewMode,
  shortDiffFileName,
  DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD,
  DIFF_VIEWER_SINGLE_FILE_ID,
  type ToneDiffDecision,
  type ToneDiffFile,
  type ToneDiffHunk,
  type ToneDiffLine,
  type ToneDiffLineKind,
  type ToneDiffViewMode,
  type ToneDiffWordSegment,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { fileKindTint } from "../looks/file-dropzone";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneSegmentedControl } from "./segmented-control";

export {
  buildSplitDiffRows,
  buildUnifiedDiffEntries,
  computeDiffInlineMap,
  computeDiffWordPair,
  countPendingDiffHunks,
  countToneDiffStats,
  createToneDiffHunks,
  diffCollapseRunIndex,
  diffDecisionKey,
  formatDiffExpandHidden,
  formatDiffFileTabLabel,
  resolveDiffDecisionValue,
  resolveDiffHunkDecision,
  resolveDiffViewMode,
  resolveDiffViewerCopy,
  shortDiffFileName,
  DIFF_VIEWER_ACTION_GAP,
  DIFF_VIEWER_CONTEXT_KEEP,
  DIFF_VIEWER_DECISION_GAP,
  DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD,
  DIFF_VIEWER_DEFAULT_CONTEXT,
  DIFF_VIEWER_EXPAND_GAP,
  DIFF_VIEWER_EXPAND_PAD_X,
  DIFF_VIEWER_EXPAND_PAD_Y,
  DIFF_VIEWER_GUTTER_PAD_END,
  DIFF_VIEWER_GUTTER_WIDTH_SPLIT,
  DIFF_VIEWER_GUTTER_WIDTH_UNIFIED,
  DIFF_VIEWER_HEADER_GAP,
  DIFF_VIEWER_HEADER_PAD_X,
  DIFF_VIEWER_HEADER_PAD_Y,
  DIFF_VIEWER_HIDE_MIN,
  DIFF_VIEWER_LINE_DIFF_MAX_CELLS,
  DIFF_VIEWER_LINE_HEIGHT,
  DIFF_VIEWER_LINE_PAD_X,
  DIFF_VIEWER_LINE_PAD_Y,
  DIFF_VIEWER_MIN_WIDTH_SPLIT,
  DIFF_VIEWER_MIN_WIDTH_UNIFIED,
  DIFF_VIEWER_REJECTED_OPACITY,
  DIFF_VIEWER_SIGN_WIDTH_SPLIT,
  DIFF_VIEWER_SIGN_WIDTH_UNIFIED,
  DIFF_VIEWER_SINGLE_FILE_ID,
  DIFF_VIEWER_STATS_GAP,
  DIFF_VIEWER_TABS_PAD_X,
  DIFF_VIEWER_TABS_PAD_Y,
  DIFF_VIEWER_TOOLBAR_PAD_X,
  DIFF_VIEWER_TOOLBAR_PAD_Y,
  DIFF_VIEWER_TOUCH_MIN_HEIGHT,
  DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA,
  DIFF_VIEWER_WORD_MAX_PAIR_LENGTH,
  DIFF_VIEWER_WORD_PAD_X,
} from "../looks";
export type {
  DiffViewerLookOptions,
  ToneDiffDecision,
  ToneDiffFile,
  ToneDiffHunk,
  ToneDiffLine,
  ToneDiffLineKind,
  ToneDiffSplitEntry,
  ToneDiffStats,
  ToneDiffUnifiedEntry,
  ToneDiffViewMode,
  ToneDiffViewerCopy,
  ToneDiffWordSegment,
} from "../looks";

export interface ToneDiffViewerProps {
  /** Single-file filename (optional when `files` is provided). */
  filename?: string;
  /** Single-file language label rendered as a neutral badge. */
  language?: string;
  /** Single-file hunks (optional when `files` is provided). */
  hunks?: ReadonlyArray<ToneDiffHunk>;
  /** Multi-file diff tabs; when non-empty, overrides single-file `filename`/`hunks`. */
  files?: ReadonlyArray<ToneDiffFile>;
  /** Controlled active file id in multi-file mode. */
  activeFileId?: string;
  /** Called when the user switches files in multi-file mode. */
  onActiveFileChange?: (id: string) => void;
  /** Consecutive context line threshold before folding middle rows (default `6`, `0` disables folding). */
  collapseThreshold?: number;
  /** Controlled view mode. */
  viewMode?: ToneDiffViewMode;
  /** Uncontrolled initial view mode (default `"unified"`). */
  defaultViewMode?: ToneDiffViewMode;
  /** Called when the user switches view mode. */
  onViewModeChange?: (mode: ToneDiffViewMode) => void;
  /** Called whenever a hunk decision changes (accept, reject, undo, or Accept all). */
  onDecision?: (hunkId: string, decision: ToneDiffDecision) => void;
  /** Hide all accept / reject / undo decision controls for read-only diff review (default `false`). */
  readOnly?: boolean;
  /** Optional raw before/after text to auto-generate diff hunks via `createToneDiffHunks`. */
  oldCode?: string;
  newCode?: string;
  /** Called after Accept all marks every pending hunk of the active file accepted. */
  onApplyAll?: () => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra root classes. */
  className?: string;
  /** Extra root classes (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style over the card. */
  style?: ViewStyle;
}

/**
 * ToneDiffViewer: code diff reviewer with multi-file tabs, word-level
 * highlights, context folding, unified / side-by-side modes and per-hunk
 * accept / reject / undo decisions.
 */
export function ToneDiffViewer(props: ToneDiffViewerProps) {
  const internalMode = signal<ToneDiffViewMode>(resolveDiffViewMode(props.defaultViewMode));
  const internalDecisions = signal<Record<string, ToneDiffDecision>>({});
  const internalFileId = signal<string>(props.files?.[0]?.id ?? "");
  const expandedContexts = signal<Set<string>>(new Set());
  let cachedHunkKey = "";
  let cachedHunks: ToneDiffHunk[] = [];

  const look = diffViewerLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveDiffViewerCopy(resolvedLocale());

  const computedHunks = (): ReadonlyArray<ToneDiffHunk> => {
    if (props.hunks && props.hunks.length > 0) return props.hunks;
    if (props.oldCode !== undefined && props.newCode !== undefined) {
      const key = `${props.filename ?? ""}\u0000${props.oldCode}\u0000${props.newCode}`;
      if (key !== cachedHunkKey) {
        cachedHunkKey = key;
        cachedHunks = createToneDiffHunks(props.oldCode, props.newCode, { filename: props.filename });
      }
      return cachedHunks;
    }
    return props.hunks ?? [];
  };

  const filesList = (): ReadonlyArray<ToneDiffFile> => props.files ?? [];
  const hasMultiFiles = (): boolean => filesList().length > 0;
  const showFileTabs = (): boolean => filesList().length > 1;

  const activeFile = (): ToneDiffFile => {
    const list = filesList();
    if (list.length > 0) {
      const targetId = props.activeFileId ?? internalFileId();
      return list.find((f) => f.id === targetId) ?? list[0]!;
    }
    return {
      id: DIFF_VIEWER_SINGLE_FILE_ID,
      filename: props.filename ?? "untitled",
      language: props.language,
      hunks: computedHunks(),
    };
  };

  const activeHunks = (): ReadonlyArray<ToneDiffHunk> => activeFile().hunks;
  const mode = (): ToneDiffViewMode =>
    props.viewMode !== undefined ? resolveDiffViewMode(props.viewMode) : internalMode();

  const selectFile = (id: string): void => {
    if (props.activeFileId === undefined) internalFileId.set(id);
    props.onActiveFileChange?.(id);
  };

  const setMode = (next: ToneDiffViewMode): void => {
    if (props.viewMode === undefined) internalMode.set(next);
    props.onViewModeChange?.(next);
  };

  const decisionKey = (hunkId: string): string => diffDecisionKey(activeFile().id, hunkId);

  const getDecision = (hunk: ToneDiffHunk): ToneDiffDecision =>
    resolveDiffHunkDecision(hunk, internalDecisions(), decisionKey(hunk.id));

  const handleDecision = (hunkId: string, decision: ToneDiffDecision): void => {
    internalDecisions.set({ ...internalDecisions(), [decisionKey(hunkId)]: decision });
    props.onDecision?.(hunkId, decision);
  };

  const expandContextBlock = (key: string): void => {
    const next = new Set(expandedContexts());
    next.add(key);
    expandedContexts.set(next);
  };

  const stats = () => countToneDiffStats(activeHunks());
  const pendingCount = () =>
    countPendingDiffHunks(activeHunks(), internalDecisions(), activeFile().id);

  const applyAll = (): void => {
    activeHunks().forEach((h) => {
      if (getDecision(h) === "pending") handleDecision(h.id, "accepted");
    });
    props.onApplyAll?.();
  };

  const renderContent = (
    content: string,
    kind: ToneDiffLineKind,
    segments?: ToneDiffWordSegment[],
  ): JSX.Element | string => {
    if (!segments || kind === "context") return content;
    return segments.map((seg) =>
      seg.changed ? (
        <Text style={kind === "add" ? look.wordAddedStyle : look.wordRemovedStyle}>
          {seg.text}
        </Text>
      ) : (
        <Text>{seg.text}</Text>
      ),
    );
  };

  const expandRow = (hunk: ToneDiffHunk, collapseKey: string, count: number) => {
    const label = formatDiffExpandHidden(count, resolvedLocale());
    const runIndex = diffCollapseRunIndex(collapseKey);
    return (
      <View
        testID={base(`${hunk.id}-expand-${runIndex}`)}
        role="button"
        focusable
        accessibilityLabel={label}
        onPress={() => expandContextBlock(collapseKey)}
        style={look.expandRowStyle}
        hoverStyle={look.expandRowHoverStyle}
        activeStyle={look.expandRowActiveStyle}
        focusVisibleStyle={look.expandRowFocusVisibleStyle}
      >
        <ToneIcon
          name="chevron-down"
          size={12}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.mutedInk}
        />
        <Text style={look.expandTextStyle}>{label}</Text>
      </View>
    );
  };

  const renderUnified = (
    hunk: ToneDiffHunk,
    hunkKey: string,
    segMap: Map<number, ToneDiffWordSegment[]>,
  ) => {
    const entries = buildUnifiedDiffEntries(
      hunk.lines,
      hunkKey,
      props.collapseThreshold ?? DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD,
      expandedContexts(),
    );
    return (
      <View testID={base(`${hunk.id}-unified`)} style={look.unifiedInnerStyle}>
        {entries.map((entry) => {
          if (entry.type === "collapsed") {
            return expandRow(hunk, entry.collapseKey, entry.count);
          }
          const { line, lineIndex } = entry;
          const isAdd = line.kind === "add";
          const isDel = line.kind === "del";
          const lineBase = `${hunk.id}-line-${lineIndex}`;
          return (
            <View
              testID={base(lineBase)}
              style={look.unifiedLineStyle(line.kind)}
            >
              <Text testID={base(`${lineBase}-old`)} style={look.unifiedGutterStyle}>
                {line.oldLine ?? ""}
              </Text>
              <Text testID={base(`${lineBase}-new`)} style={look.unifiedGutterStyle}>
                {line.newLine ?? ""}
              </Text>
              <Text testID={base(`${lineBase}-sign`)} style={look.unifiedSignStyle(line.kind)}>
                {isAdd ? "+" : isDel ? "-" : " "}
              </Text>
              <Text testID={base(`${lineBase}-content`)} style={look.lineContentStyle}>
                {renderContent(line.content, line.kind, segMap.get(lineIndex))}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderSplit = (
    hunk: ToneDiffHunk,
    hunkKey: string,
    segMap: Map<number, ToneDiffWordSegment[]>,
  ) => {
    const rows = buildSplitDiffRows(
      hunk.lines,
      hunkKey,
      props.collapseThreshold ?? DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD,
      expandedContexts(),
      segMap,
    );
    return (
      <View testID={base(`${hunk.id}-split`)} style={look.splitInnerStyle}>
        {rows.map((row, rIdx) => {
          if (row.type === "collapsed") {
            return expandRow(hunk, row.collapseKey, row.count);
          }
          const rowBase = `${hunk.id}-row-${rIdx}`;
          const leftKind: ToneDiffLineKind = row.left?.kind === "del" ? "del" : "context";
          const rightKind: ToneDiffLineKind = row.right?.kind === "add" ? "add" : "context";
          return (
            <View testID={base(rowBase)} style={look.splitRowStyle}>
              <View
                testID={base(`${rowBase}-left`)}
                style={look.splitHalfStyle("left", leftKind)}
              >
                <Text testID={base(`${rowBase}-left-old`)} style={look.splitGutterStyle}>
                  {row.left?.oldLine ?? ""}
                </Text>
                <Text
                  testID={base(`${rowBase}-left-sign`)}
                  style={look.splitSignStyle(leftKind)}
                >
                  {row.left?.kind === "del" ? "-" : " "}
                </Text>
                <Text testID={base(`${rowBase}-left-content`)} style={look.lineContentStyle}>
                  {row.left
                    ? renderContent(row.left.content, row.left.kind, row.leftSegments)
                    : ""}
                </Text>
              </View>
              <View
                testID={base(`${rowBase}-right`)}
                style={look.splitHalfStyle("right", rightKind)}
              >
                <Text testID={base(`${rowBase}-right-new`)} style={look.splitGutterStyle}>
                  {row.right?.newLine ?? ""}
                </Text>
                <Text
                  testID={base(`${rowBase}-right-sign`)}
                  style={look.splitSignStyle(rightKind)}
                >
                  {row.right?.kind === "add" ? "+" : " "}
                </Text>
                <Text testID={base(`${rowBase}-right-content`)} style={look.lineContentStyle}>
                  {row.right
                    ? renderContent(row.right.content, row.right.kind, row.rightSegments)
                    : ""}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderHunk = (hunk: ToneDiffHunk, index: number) => {
    const decision = getDecision(hunk);
    const hunkKey = decisionKey(hunk.id);
    const segMap = computeDiffInlineMap(hunk.lines);
    const c = copy();
    return (
      <View testID={base(hunk.id)} style={look.hunkStyle(index === 0)}>
        <View testID={base(`${hunk.id}-toolbar`)} style={look.hunkToolbarStyle}>
          <Text testID={base(`${hunk.id}-header`)} style={look.hunkHeaderStyle}>
            {hunk.header}
          </Text>
          <View testID={base(`${hunk.id}-actions`)} style={look.hunkActionsStyle}>
            {props.readOnly ? null : decision === "pending" ? (
              <>
                <ToneButton
                  testID={base(`${hunk.id}-reject`)}
                  variant="secondary"
                  size="sm"
                  icon="x"
                  label={c.reject}
                  onPress={() => handleDecision(hunk.id, "rejected")}
                />
                <ToneButton
                  testID={base(`${hunk.id}-accept`)}
                  variant="primary"
                  size="sm"
                  icon="check"
                  label={c.accept}
                  onPress={() => handleDecision(hunk.id, "accepted")}
                />
              </>
            ) : (
              <View
                testID={base(`${hunk.id}-decision-group`)}
                style={look.decisionGroupStyle}
              >
                <ToneBadge
                  testID={base(`${hunk.id}-decision`)}
                  tone={decision === "accepted" ? "success" : "danger"}
                  label={decision === "accepted" ? c.accepted : c.rejected}
                />
                <ToneButton
                  testID={base(`${hunk.id}-undo`)}
                  variant="ghost"
                  size="sm"
                  icon="refresh-cw"
                  label={c.undo}
                  onPress={() => handleDecision(hunk.id, "pending")}
                />
              </View>
            )}
          </View>
        </View>
        <Scroll
          testID={base(`${hunk.id}-scroll`)}
          horizontal
          scrollbar={false}
          style={look.codeScrollStyle(decision)}
        >
          {mode() === "unified"
            ? renderUnified(hunk, hunkKey, segMap)
            : renderSplit(hunk, hunkKey, segMap)}
        </Scroll>
      </View>
    );
  };

  const tabs = () => {
    if (!showFileTabs()) return null;
    return (
      <View testID={base("tab-strip")} style={look.tabStripStyle}>
        <ToneSegmentedControl
          testID={base("tabs")}
          ariaLabel={copy().changedFiles}
          size="sm"
          value={activeFile().id}
          onChange={selectFile}
          locale={resolvedLocale()}
          options={filesList().map((file) => {
            const fileStats = countToneDiffStats(file.hunks);
            const shortName = shortDiffFileName(file.filename);
            return {
              value: file.id,
              icon: (
                <ToneIcon
                  name="file-text"
                  size={14}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={fileKindTint(shortName)}
                />
              ),
              label: formatDiffFileTabLabel(file.filename, fileStats),
              accessibilityLabel: `${shortName} +${fileStats.adds} -${fileStats.dels}`,
            };
          })}
        />
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      {tabs()}
      <View testID={base("header")} style={look.headerStyle}>
        <View testID={base("header-left")} style={look.headerLeftStyle}>
          <ToneIcon
            testID={base("file-icon")}
            name="file-text"
            size={14}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={fileKindTint(shortDiffFileName(activeFile().filename))}
          />
          <Text testID={base("filename")} style={look.fileNameStyle}>
            {activeFile().filename}
          </Text>
          {activeFile().language ? (
            <ToneBadge testID={base("language")} tone="neutral" label={activeFile().language!} />
          ) : null}
          <View testID={base("stats")} style={look.statsStyle}>
            <Text testID={base("stat-add")} style={look.statTextStyle("add")}>
              {`+${stats().adds}`}
            </Text>
            <Text testID={base("stat-del")} style={look.statTextStyle("del")}>
              {`-${stats().dels}`}
            </Text>
          </View>
        </View>
        <View testID={base("header-right")} style={look.headerRightStyle}>
          <ToneSegmentedControl<ToneDiffViewMode>
            testID={base("mode")}
            ariaLabel={copy().viewModeAria}
            size="sm"
            value={mode()}
            onChange={setMode}
            options={[
              { value: "unified", label: copy().modeUnified },
              { value: "split", label: copy().modeSplit },
            ]}
          />
          {!props.readOnly && pendingCount() > 0 ? (
            <ToneButton
              testID={base("accept-all")}
              variant="primary"
              size="sm"
              icon="check"
              label={copy().acceptAll}
              onPress={applyAll}
            />
          ) : null}
        </View>
      </View>
      <View testID={base("hunks")} style={look.hunksStyle}>
        {activeHunks().map((hunk, index) => renderHunk(hunk, index))}
      </View>
    </View>
  );
}

export const DiffViewer = ToneDiffViewer;
export type DiffViewerProps = ToneDiffViewerProps;
export default ToneDiffViewer;
