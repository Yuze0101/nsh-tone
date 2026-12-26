/**
 * Diff viewer look: Tone UI's AI code-change reviewer (multi-file tabs,
 * word-level highlight, context folding, unified / side-by-side modes) on
 * NSH Views, `nsh/base` Button (via ToneButton / `nsh/base` Scroll), ToneBadge,
 * ToneButton, ToneSegmentedControl and ToneIcon.
 *
 * Root: `.tone-card` paper (`card` fill, 1pt `tone-border`, `radii.lg` (16)
 * continuous corners, `shadowCard`, clipping overflow). Optional multi-file
 * tab strip sits on `tone-bg-recessed` under a 1pt `tone-border` rule at
 * 10×6pt padding, wrapping a sm ToneSegmentedControl whose options carry a
 * 14pt file-kind-tinted `file-text` glyph (ToneFileIcon substitute) and a
 * mono `name +adds -dels` label. The file header row wraps
 * (space-between, 8pt gap, `subtle` fill, 1pt `tone-border` bottom edge,
 * 14×10pt padding): left group (8pt gaps) holds the file-kind glyph, mono
 * 600 filename, optional neutral language ToneBadge and mono tabular
 * `+adds` (success ink) / `-dels` (danger ink) stats; right group (8pt gaps)
 * holds a sm Unified / Side-by-Side ToneSegmentedControl and, while any hunk
 * is pending, a primary sm `Accept all` ToneButton. Hunks stack under a 1pt
 * `tone-border` divider: a `recessed` toolbar (wrapped space-between, 8pt gap,
 * 1pt `tone-border-subtle` bottom edge, 14×6pt padding) with the mono muted
 * hunk header and pending Reject (secondary) + Accept (primary) buttons or an
 * Accepted / Rejected ToneBadge + ghost Undo button. Code lines scroll
 * horizontally (unified min-width 460, split min-width 640, mono 13pt on a
 * 20pt line) with a `transition-opacity` dim to 0.52 when rejected.
 *
 * Unified rows are 40 / 40 / 18pt gutters plus content (8×2pt padding, 2pt
 * start bar and soft fill per add/del, faint tabular gutters, semibold sign,
 * ink content). Split rows put two 36 / 16pt-gutter halves side by side under
 * a 1pt `tone-border-subtle` divider. Word-level marks paint changed runs on
 * 24%-alpha success / danger with the semantic ink. Long context runs fold
 * behind a full-width `subtle` Expand N hidden lines row (hover `tone-bg-hover`,
 * muted → ink, 12pt glyph, 12×4pt padding, 44pt minimum on touch pointers).
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  alphaOf,
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import { computeInlineReviewDiff } from "./inline-review";

/** Row kind inside a diff hunk. */
export type ToneDiffLineKind = "context" | "add" | "del";

/** One line of a diff hunk with optional old/new line numbers. */
export interface ToneDiffLine {
  kind: ToneDiffLineKind;
  oldLine?: number;
  newLine?: number;
  content: string;
}

/** Hunk review state. */
export type ToneDiffDecision = "pending" | "accepted" | "rejected";

/** One unified-diff hunk with its review state. */
export interface ToneDiffHunk {
  id: string;
  header: string;
  lines: ReadonlyArray<ToneDiffLine>;
  decision?: ToneDiffDecision;
}

/** One file tab in a multi-file diff. */
export interface ToneDiffFile {
  id: string;
  filename: string;
  language?: string;
  hunks: ReadonlyArray<ToneDiffHunk>;
}

/** Diff presentation mode. */
export type ToneDiffViewMode = "unified" | "split";

/** One word-level diff run (`changed` marks highlight with the line's tone). */
export interface ToneDiffWordSegment {
  text: string;
  changed: boolean;
}

/** Change counters for a set of hunks. */
export interface ToneDiffStats {
  adds: number;
  dels: number;
}

/** Localized copy for every visible label and action. */
export interface ToneDiffViewerCopy {
  acceptAll: string;
  reject: string;
  accept: string;
  accepted: string;
  rejected: string;
  undo: string;
  expandBefore: string;
  expandAfter: string;
  changedFiles: string;
  viewModeAria: string;
  modeUnified: string;
  modeSplit: string;
}

/** Reactively-read options for `diffViewerLook`. */
export interface DiffViewerLookOptions {
  /** Extra root style over the card. */
  style?: Live<ViewStyle | undefined>;
}

/** Unified display entry: a code line or a folded context run. */
export type ToneDiffUnifiedEntry =
  | { type: "line"; line: ToneDiffLine; lineIndex: number }
  | { type: "collapsed"; collapseKey: string; count: number };

/** Split display entry: a paired left/right row or a folded context run. */
export type ToneDiffSplitEntry =
  | {
      type: "row";
      left: ToneDiffLine | null;
      leftSegments?: ToneDiffWordSegment[];
      right: ToneDiffLine | null;
      rightSegments?: ToneDiffWordSegment[];
    }
  | { type: "collapsed"; collapseKey: string; count: number };

export const DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD = 6;
export const DIFF_VIEWER_DEFAULT_CONTEXT = 3;
export const DIFF_VIEWER_SINGLE_FILE_ID = "__single__";
/** Upper bound on LCS table cells before falling back to a whole-text replace. */
export const DIFF_VIEWER_LINE_DIFF_MAX_CELLS = 1_000_000;
/** Pair budget for word-level highlighting (old + new line lengths). */
export const DIFF_VIEWER_WORD_MAX_PAIR_LENGTH = 2_000;
export const DIFF_VIEWER_CONTEXT_KEEP = 2;
export const DIFF_VIEWER_HIDE_MIN = 2;
export const DIFF_VIEWER_MIN_WIDTH_UNIFIED = 460;
export const DIFF_VIEWER_MIN_WIDTH_SPLIT = 640;
export const DIFF_VIEWER_LINE_HEIGHT = 20;
export const DIFF_VIEWER_LINE_PAD_X = 8;
export const DIFF_VIEWER_LINE_PAD_Y = 2;
export const DIFF_VIEWER_GUTTER_WIDTH_UNIFIED = 40;
export const DIFF_VIEWER_SIGN_WIDTH_UNIFIED = 18;
export const DIFF_VIEWER_GUTTER_WIDTH_SPLIT = 36;
export const DIFF_VIEWER_SIGN_WIDTH_SPLIT = 16;
export const DIFF_VIEWER_GUTTER_PAD_END = 8;
export const DIFF_VIEWER_HEADER_PAD_X = 14;
export const DIFF_VIEWER_HEADER_PAD_Y = 10;
export const DIFF_VIEWER_TOOLBAR_PAD_X = 14;
export const DIFF_VIEWER_TOOLBAR_PAD_Y = 6;
export const DIFF_VIEWER_TABS_PAD_X = 10;
export const DIFF_VIEWER_TABS_PAD_Y = 6;
export const DIFF_VIEWER_HEADER_GAP = 8;
export const DIFF_VIEWER_ACTION_GAP = 6;
export const DIFF_VIEWER_DECISION_GAP = 8;
export const DIFF_VIEWER_STATS_GAP = 6;
export const DIFF_VIEWER_EXPAND_PAD_X = 12;
export const DIFF_VIEWER_EXPAND_PAD_Y = 4;
export const DIFF_VIEWER_EXPAND_GAP = 6;
export const DIFF_VIEWER_TOUCH_MIN_HEIGHT = 44;
export const DIFF_VIEWER_REJECTED_OPACITY = 0.52;
export const DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA = 0.24;
export const DIFF_VIEWER_WORD_PAD_X = 2;

const DIFF_VIEWER_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Normalizes a view mode (`split`; anything else → `unified`). */
export function resolveDiffViewMode(mode?: string | null, fallback: ToneDiffViewMode = "unified"): ToneDiffViewMode {
  if (mode === "split" || mode === "unified") return mode;
  return fallback;
}

/** Normalizes a hunk decision (`accepted` / `rejected`; anything else → `pending`). */
export function resolveDiffDecisionValue(decision?: string | null): ToneDiffDecision {
  return decision === "accepted" || decision === "rejected" ? decision : "pending";
}

/** Localized labels and actions for the diff viewer (`zh*` → Chinese). */
export function resolveDiffViewerCopy(locale?: string | null): ToneDiffViewerCopy {
  const zh = isChineseLocale(locale ?? undefined);
  return zh
    ? {
        acceptAll: "全部接受",
        reject: "拒绝",
        accept: "接受",
        accepted: "已接受",
        rejected: "已拒绝",
        undo: "撤销",
        expandBefore: "展开隐藏的 ",
        expandAfter: " 行上下文",
        changedFiles: "变更文件列表",
        viewModeAria: "Diff view mode",
        modeUnified: "Unified",
        modeSplit: "Side-by-Side",
      }
    : {
        acceptAll: "Accept all",
        reject: "Reject",
        accept: "Accept",
        accepted: "Accepted",
        rejected: "Rejected",
        undo: "Undo",
        expandBefore: "Expand ",
        expandAfter: " hidden lines",
        changedFiles: "Changed files",
        viewModeAria: "Diff view mode",
        modeUnified: "Unified",
        modeSplit: "Side-by-Side",
      };
}

/** Folded-context row text: `Expand N hidden lines` / `展开隐藏的 N 行上下文`. */
export function formatDiffExpandHidden(count: number, locale?: string | null): string {
  const copy = resolveDiffViewerCopy(locale);
  return `${copy.expandBefore}${count}${copy.expandAfter}`;
}

/** Per-file decision key (`fileId::hunkId`) used by the internal decision map. */
export function diffDecisionKey(fileId: string, hunkId: string): string {
  return `${fileId}::${hunkId}`;
}

/** Resolves a hunk's effective decision: explicit `hunk.decision`, then internal map, then pending. */
export function resolveDiffHunkDecision(
  hunk: ToneDiffHunk,
  decisions: Readonly<Record<string, ToneDiffDecision>>,
  decisionKey: string,
): ToneDiffDecision {
  if (hunk.decision !== undefined) return resolveDiffDecisionValue(hunk.decision);
  return resolveDiffDecisionValue(decisions[decisionKey]);
}

/** Number of hunks still awaiting a decision. */
export function countPendingDiffHunks(
  hunks: ReadonlyArray<ToneDiffHunk>,
  decisions: Readonly<Record<string, ToneDiffDecision>>,
  fileId: string,
): number {
  let count = 0;
  for (const hunk of hunks) {
    if (resolveDiffHunkDecision(hunk, decisions, diffDecisionKey(fileId, hunk.id)) === "pending") count += 1;
  }
  return count;
}

/** Counts added and deleted lines across hunks. */
export function countToneDiffStats(hunks: ReadonlyArray<ToneDiffHunk>): ToneDiffStats {
  let adds = 0;
  let dels = 0;
  for (const h of hunks) {
    for (const l of h.lines) {
      if (l.kind === "add") adds += 1;
      else if (l.kind === "del") dels += 1;
    }
  }
  return { adds, dels };
}

/** Basename of a diff filename (`a/b/file.ts` → `file.ts`). */
export function shortDiffFileName(filename: string): string {
  const parts = filename.split("/");
  return parts[parts.length - 1] || filename;
}

/** Mono tab label for a file tab: `file.ts +4 -1`. */
export function formatDiffFileTabLabel(filename: string, stats: ToneDiffStats): string {
  return `${shortDiffFileName(filename)} +${stats.adds} -${stats.dels}`;
}

/** Trailing run-start index of a collapse key (`file::hunk::ctx::<runStart>`). */
export function diffCollapseRunIndex(collapseKey: string): string {
  const idx = collapseKey.lastIndexOf("::");
  return idx >= 0 ? collapseKey.slice(idx + 2) : collapseKey;
}

/** Splits a diff component's raw text like jsdiff `splitLines` (lines keep their `\n` except a newline-less tail). */
function splitDiffLines(text: string): string[] {
  const hasTrailingNl = text.endsWith("\n");
  const result = text.split("\n").map((line) => line + "\n");
  if (hasTrailingNl) result.pop();
  else result.push((result.pop() ?? "").slice(0, -1));
  return result;
}

/** Line tokens like jsdiff `diffLines.tokenize`: content plus its newline (`\n` or `\r\n`), empty tokens dropped. */
function tokenizeDiffLines(value: string): string[] {
  const parts = value.split(/(\n|\r\n)/);
  if (!parts[parts.length - 1]) parts.pop();
  const tokens: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]!;
    if (i % 2 === 1) {
      if (tokens.length > 0) tokens[tokens.length - 1] += part;
      else tokens.push(part);
    } else {
      tokens.push(part);
    }
  }
  return tokens.filter((t) => t.length > 0);
}

interface DiffComponent {
  added: boolean;
  removed: boolean;
  value: string;
  lines: string[];
}

function buildLineDiffComponents(oldCode: string, newCode: string): DiffComponent[] {
  const a = tokenizeDiffLines(oldCode);
  const b = tokenizeDiffLines(newCode);
  const n = a.length;
  const m = b.length;
  const ops: Array<{ kind: "equal" | "removed" | "added"; value: string }> = [];
  if (n === 0 && m === 0) {
    // both empty → no components
  } else if (oldCode === newCode) {
    ops.push({ kind: "equal", value: oldCode });
  } else if ((n + 1) * (m + 1) > DIFF_VIEWER_LINE_DIFF_MAX_CELLS) {
    ops.push({ kind: "removed", value: oldCode });
    ops.push({ kind: "added", value: newCode });
  } else {
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        ops.push({ kind: "equal", value: a[i]! });
        i += 1;
        j += 1;
      } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
        ops.push({ kind: "removed", value: a[i]! });
        i += 1;
      } else {
        ops.push({ kind: "added", value: b[j]! });
        j += 1;
      }
    }
    while (i < n) {
      ops.push({ kind: "removed", value: a[i]! });
      i += 1;
    }
    while (j < m) {
      ops.push({ kind: "added", value: b[j]! });
      j += 1;
    }
  }
  const merged: Array<{ kind: "equal" | "removed" | "added"; value: string }> = [];
  for (const op of ops) {
    const last = merged[merged.length - 1];
    if (last && last.kind === op.kind) last.value += op.value;
    else merged.push({ ...op });
  }
  return merged.map((c) => ({
    added: c.kind === "added",
    removed: c.kind === "removed",
    value: c.value,
    lines: splitDiffLines(c.value),
  }));
}

/**
 * Generates structured `ToneDiffHunk[]` from two raw text buffers, matching
 * jsdiff's `structuredPatch` (Myers-equivalent line LCS over newline-bearing
 * tokens, unified hunk grouping with `context` lines, `@@ -a,b +c,d @@`
 * headers, `hunk-N` ids and line numbers; `\ No newline at end of file`
 * markers are skipped). `context` defaults to 3. Huge inputs beyond the LCS
 * cell budget fall back to one whole-text replace.
 */
export function createToneDiffHunks(
  oldCode: string,
  newCode: string,
  options?: { filename?: string; context?: number },
): ToneDiffHunk[] {
  const context = options?.context ?? DIFF_VIEWER_DEFAULT_CONTEXT;
  const diff = buildLineDiffComponents(oldCode ?? "", newCode ?? "");
  // Sentinel component (explicit empty `lines`) mirrors jsdiff's structuredPatch cleanup entry.
  diff.push({ added: false, removed: false, value: "", lines: [] });
  const contextLines = (lines: ReadonlyArray<string>) => lines.map((l) => " " + l);
  const hunks: Array<{
    oldStart: number;
    oldLines: number;
    newStart: number;
    newLines: number;
    lines: string[];
  }> = [];
  let oldRangeStart = 0;
  let newRangeStart = 0;
  let curRange: string[] = [];
  let oldLine = 1;
  let newLine = 1;
  for (let i = 0; i < diff.length; i += 1) {
    const current = diff[i]!;
    const lines = current.lines;
    if (current.added || current.removed) {
      if (!oldRangeStart) {
        const prev = diff[i - 1];
        oldRangeStart = oldLine;
        newRangeStart = newLine;
        if (prev) {
          curRange = context > 0 ? contextLines(prev.lines.slice(-context)) : [];
          oldRangeStart -= curRange.length;
          newRangeStart -= curRange.length;
        }
      }
      for (const line of lines) curRange.push((current.added ? "+" : "-") + line);
      if (current.added) newLine += lines.length;
      else oldLine += lines.length;
    } else {
      if (oldRangeStart) {
        if (lines.length <= context * 2 && i < diff.length - 2) {
          for (const line of contextLines(lines)) curRange.push(line);
        } else {
          const contextSize = Math.min(lines.length, context);
          for (const line of contextLines(lines.slice(0, contextSize))) curRange.push(line);
          hunks.push({
            oldStart: oldRangeStart,
            oldLines: oldLine - oldRangeStart + contextSize,
            newStart: newRangeStart,
            newLines: newLine - newRangeStart + contextSize,
            lines: curRange,
          });
          oldRangeStart = 0;
          newRangeStart = 0;
          curRange = [];
        }
      }
      oldLine += lines.length;
      newLine += lines.length;
    }
  }
  for (const hunk of hunks) {
    for (let i = 0; i < hunk.lines.length; i += 1) {
      if (hunk.lines[i]!.endsWith("\n")) hunk.lines[i] = hunk.lines[i]!.slice(0, -1);
      else {
        hunk.lines.splice(i + 1, 0, "\\ No newline at end of file");
        i += 1;
      }
    }
  }
  return hunks.map((hunk, idx) => {
    let oldNum = hunk.oldStart;
    let newNum = hunk.newStart;
    const lines: ToneDiffLine[] = [];
    for (const raw of hunk.lines) {
      if (raw.startsWith("\\")) continue;
      const prefix = raw[0];
      const content = raw.slice(1);
      if (prefix === "+") lines.push({ kind: "add", newLine: newNum++, content });
      else if (prefix === "-") lines.push({ kind: "del", oldLine: oldNum++, content });
      else lines.push({ kind: "context", oldLine: oldNum++, newLine: newNum++, content });
    }
    return {
      id: `hunk-${idx + 1}`,
      header: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
      lines,
    };
  });
}

/**
 * Word-level diff for a paired deleted / added line, using the same
 * tokenization as `computeInlineReviewDiff` (`diffWordsWithSpace`). When the
 * lines are identical both sides report unchanged; when they share no
 * non-whitespace equal token no highlighting is applied.
 */
export function computeDiffWordPair(
  oldText: string,
  newText: string,
): { oldSegs: ToneDiffWordSegment[]; newSegs: ToneDiffWordSegment[] } {
  if (oldText === newText) {
    return {
      oldSegs: [{ text: oldText, changed: false }],
      newSegs: [{ text: newText, changed: false }],
    };
  }
  const parts = computeInlineReviewDiff(oldText, newText);
  const hasShared = parts.some((p) => p.kind === "equal" && p.value.trim().length > 0);
  if (!hasShared) {
    return {
      oldSegs: [{ text: oldText, changed: false }],
      newSegs: [{ text: newText, changed: false }],
    };
  }
  const oldSegs: ToneDiffWordSegment[] = [];
  const newSegs: ToneDiffWordSegment[] = [];
  for (const part of parts) {
    if (part.kind === "removed") oldSegs.push({ text: part.value, changed: true });
    else if (part.kind === "added") newSegs.push({ text: part.value, changed: true });
    else {
      oldSegs.push({ text: part.value, changed: false });
      newSegs.push({ text: part.value, changed: false });
    }
  }
  return {
    oldSegs: oldSegs.length > 0 ? oldSegs : [{ text: "", changed: false }],
    newSegs: newSegs.length > 0 ? newSegs : [{ text: "", changed: false }],
  };
}

/**
 * Pairs k-th deleted with k-th added line inside each non-context run and
 * returns each paired line's word segments (pairs longer than
 * `DIFF_VIEWER_WORD_MAX_PAIR_LENGTH` combined characters are skipped).
 */
export function computeDiffInlineMap(lines: ReadonlyArray<ToneDiffLine>): Map<number, ToneDiffWordSegment[]> {
  const segMap = new Map<number, ToneDiffWordSegment[]>();
  let i = 0;
  while (i < lines.length) {
    if (lines[i]!.kind === "context") {
      i += 1;
      continue;
    }
    const delIndices: number[] = [];
    const addIndices: number[] = [];
    while (i < lines.length && lines[i]!.kind !== "context") {
      if (lines[i]!.kind === "del") delIndices.push(i);
      else addIndices.push(i);
      i += 1;
    }
    const pairCount = Math.min(delIndices.length, addIndices.length);
    for (let k = 0; k < pairCount; k += 1) {
      const delIdx = delIndices[k]!;
      const addIdx = addIndices[k]!;
      const oldLine = lines[delIdx]!.content;
      const newLine = lines[addIdx]!.content;
      if (oldLine.length + newLine.length > DIFF_VIEWER_WORD_MAX_PAIR_LENGTH) continue;
      const { oldSegs, newSegs } = computeDiffWordPair(oldLine, newLine);
      segMap.set(delIdx, oldSegs);
      segMap.set(addIdx, newSegs);
    }
  }
  return segMap;
}

/**
 * Builds unified display entries, folding long context runs (length ≥
 * `collapseThreshold`; ≤ 0 disables folding) into a `collapsed` entry that
 * hides the middle rows: 2 context lines stay at each edge next to a change,
 * 0 at the hunk edges, and the middle is only folded when at least 2 rows
 * would be hidden. Expanded keys render the run in full.
 */
export function buildUnifiedDiffEntries(
  lines: ReadonlyArray<ToneDiffLine>,
  hunkKey: string,
  collapseThreshold: number,
  expandedKeys: ReadonlySet<string>,
): ToneDiffUnifiedEntry[] {
  const entries: ToneDiffUnifiedEntry[] = [];
  if (collapseThreshold <= 0) {
    lines.forEach((line, idx) => entries.push({ type: "line", line, lineIndex: idx }));
    return entries;
  }
  let i = 0;
  while (i < lines.length) {
    if (lines[i]!.kind !== "context") {
      entries.push({ type: "line", line: lines[i]!, lineIndex: i });
      i += 1;
      continue;
    }
    const runStart = i;
    while (i < lines.length && lines[i]!.kind === "context") i += 1;
    const runEnd = i;
    const runLen = runEnd - runStart;
    const collapseKey = `${hunkKey}::ctx::${runStart}`;
    if (runLen >= collapseThreshold && !expandedKeys.has(collapseKey)) {
      const keepHead = runStart === 0 ? 0 : DIFF_VIEWER_CONTEXT_KEEP;
      const keepTail = runEnd === lines.length ? 0 : DIFF_VIEWER_CONTEXT_KEEP;
      const hiddenStart = runStart + keepHead;
      const hiddenEnd = runEnd - keepTail;
      const hiddenCount = hiddenEnd - hiddenStart;
      if (hiddenCount >= DIFF_VIEWER_HIDE_MIN) {
        for (let k = runStart; k < hiddenStart; k += 1) {
          entries.push({ type: "line", line: lines[k]!, lineIndex: k });
        }
        entries.push({ type: "collapsed", collapseKey, count: hiddenCount });
        for (let k = hiddenEnd; k < runEnd; k += 1) {
          entries.push({ type: "line", line: lines[k]!, lineIndex: k });
        }
        continue;
      }
    }
    for (let k = runStart; k < runEnd; k += 1) {
      entries.push({ type: "line", line: lines[k]!, lineIndex: k });
    }
  }
  return entries;
}

/**
 * Builds side-by-side display rows: context rows mirror left/right; each
 * non-context run pairs deleted lines (left) with added lines (right) in
 * order, padding the shorter side with null. Context runs fold using the same
 * rules and keys as `buildUnifiedDiffEntries`; word segments come from
 * `segMap`.
 */
export function buildSplitDiffRows(
  lines: ReadonlyArray<ToneDiffLine>,
  hunkKey: string,
  collapseThreshold: number,
  expandedKeys: ReadonlySet<string>,
  segMap: Map<number, ToneDiffWordSegment[]>,
): ToneDiffSplitEntry[] {
  const entries: ToneDiffSplitEntry[] = [];
  let i = 0;
  while (i < lines.length) {
    const cur = lines[i]!;
    if (cur.kind === "context") {
      const runStart = i;
      while (i < lines.length && lines[i]!.kind === "context") i += 1;
      const runEnd = i;
      const runLen = runEnd - runStart;
      const collapseKey = `${hunkKey}::ctx::${runStart}`;
      if (collapseThreshold > 0 && runLen >= collapseThreshold && !expandedKeys.has(collapseKey)) {
        const keepHead = runStart === 0 ? 0 : DIFF_VIEWER_CONTEXT_KEEP;
        const keepTail = runEnd === lines.length ? 0 : DIFF_VIEWER_CONTEXT_KEEP;
        const hiddenStart = runStart + keepHead;
        const hiddenEnd = runEnd - keepTail;
        const hiddenCount = hiddenEnd - hiddenStart;
        if (hiddenCount >= DIFF_VIEWER_HIDE_MIN) {
          for (let k = runStart; k < hiddenStart; k += 1) {
            entries.push({ type: "row", left: lines[k]!, right: lines[k]! });
          }
          entries.push({ type: "collapsed", collapseKey, count: hiddenCount });
          for (let k = hiddenEnd; k < runEnd; k += 1) {
            entries.push({ type: "row", left: lines[k]!, right: lines[k]! });
          }
          continue;
        }
      }
      for (let k = runStart; k < runEnd; k += 1) {
        entries.push({ type: "row", left: lines[k]!, right: lines[k]! });
      }
      continue;
    }
    const dels: Array<{ line: ToneDiffLine; idx: number }> = [];
    const adds: Array<{ line: ToneDiffLine; idx: number }> = [];
    while (i < lines.length && lines[i]!.kind !== "context") {
      if (lines[i]!.kind === "del") dels.push({ line: lines[i]!, idx: i });
      else adds.push({ line: lines[i]!, idx: i });
      i += 1;
    }
    const count = Math.max(dels.length, adds.length);
    for (let j = 0; j < count; j += 1) {
      const leftItem = dels[j] ?? null;
      const rightItem = adds[j] ?? null;
      entries.push({
        type: "row",
        left: leftItem?.line ?? null,
        leftSegments: leftItem ? segMap.get(leftItem.idx) : undefined,
        right: rightItem?.line ?? null,
        rightSegments: rightItem ? segMap.get(rightItem.idx) : undefined,
      });
    }
  }
  return entries;
}

export function diffViewerLook(options: DiffViewerLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const radii = () => m().radii;
  const smLine = () => Math.round(sm() * 1.5);

  const gutterBase = (width: number): TextStyle => ({
    fontFamily: DIFF_VIEWER_MONO_FONT,
    fontSize: sm(),
    lineHeight: DIFF_VIEWER_LINE_HEIGHT,
    width,
    paddingRight: DIFF_VIEWER_GUTTER_PAD_END,
    textAlign: "end",
    color: toneColor("tone-ink-faint"),
    fontVariant: ["tabular-nums"],
    flexShrink: 0,
    userSelect: "none",
  });

  const signBase = (width: number, kind: ToneDiffLineKind): TextStyle => ({
    fontFamily: DIFF_VIEWER_MONO_FONT,
    fontSize: sm(),
    lineHeight: DIFF_VIEWER_LINE_HEIGHT,
    width,
    fontWeight: 600,
    flexShrink: 0,
    userSelect: "none",
    color: toneColor(
      kind === "add" ? "tone-success-ink" : kind === "del" ? "tone-danger-ink" : "tone-ink-faint",
    ),
  });

  return {
    /** `.tone-card` paper: card fill, 1pt border, 16pt continuous corners, shadowCard, clipping overflow. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
        ...extra(),
      };
    },
    /** Multi-file tab strip: recessed fill, 1pt border bottom, 10×6pt padding. */
    get tabStripStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-recessed"),
        paddingHorizontal: DIFF_VIEWER_TABS_PAD_X,
        paddingVertical: DIFF_VIEWER_TABS_PAD_Y,
      };
    },
    /** File header: wrapped space-between row on subtle fill with a border bottom; 14×10pt padding. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: DIFF_VIEWER_HEADER_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: DIFF_VIEWER_HEADER_PAD_X,
        paddingVertical: DIFF_VIEWER_HEADER_PAD_Y,
        minWidth: 0,
      };
    },
    /** Header left group: 8pt gaps, shrinking before the actions. */
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DIFF_VIEWER_HEADER_GAP,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    /** Filename: mono 13pt semibold ink, single-line ellipsis. */
    get fileNameStyle(): TextStyle {
      return {
        fontFamily: DIFF_VIEWER_MONO_FONT,
        fontSize: sm(),
        fontWeight: 600,
        lineHeight: smLine(),
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** File stats row: mono 13pt tabular `+adds -dels` with 6pt gap, non-shrinking. */
    get statsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DIFF_VIEWER_STATS_GAP,
        flexShrink: 0,
      };
    },
    /** One stat (`+N` / `-N`): mono 13pt tabular, semantic ink. */
    statTextStyle(kind: "add" | "del"): TextStyle {
      return {
        fontFamily: DIFF_VIEWER_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor(kind === "add" ? "tone-success-ink" : "tone-danger-ink"),
      };
    },
    /** Header right group: wrapped row, 8pt gaps. */
    get headerRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: DIFF_VIEWER_HEADER_GAP,
      };
    },
    /** Hunk stack container. */
    get hunksStyle(): ViewStyle {
      return { flexDirection: "column", minWidth: 0 };
    },
    /** One hunk wrapper: 1pt border top between hunks (`divide-y`). */
    hunkStyle(first: boolean): ViewStyle {
      return {
        minWidth: 0,
        ...(first ? {} : { borderTopWidth: 1, borderTopColor: toneColor("tone-border") }),
      };
    },
    /** Hunk toolbar: wrapped space-between row on recessed fill with a subtle bottom rule; 14×6pt padding. */
    get hunkToolbarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: DIFF_VIEWER_HEADER_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-recessed"),
        paddingHorizontal: DIFF_VIEWER_TOOLBAR_PAD_X,
        paddingVertical: DIFF_VIEWER_TOOLBAR_PAD_Y,
        minWidth: 0,
      };
    },
    /** Hunk header: mono 13pt muted, single-line ellipsis. */
    get hunkHeaderStyle(): TextStyle {
      return {
        fontFamily: DIFF_VIEWER_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Hunk action row: 6pt gaps, non-shrinking. */
    get hunkActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DIFF_VIEWER_ACTION_GAP,
        flexShrink: 0,
      };
    },
    /** Decided-state group: badge + ghost Undo with 8pt gap. */
    get decisionGroupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DIFF_VIEWER_DECISION_GAP,
      };
    },
    /** Horizontal code scroller: dims to 52% opacity when the hunk is rejected (micro opacity transition). */
    codeScrollStyle(decision: ToneDiffDecision): ViewStyle {
      return {
        width: "100%",
        opacity: decision === "rejected" ? DIFF_VIEWER_REJECTED_OPACITY : 1,
        ...transitionStyle(axis, "opacity", { durationMs: micro }),
      };
    },
    /** Unified inner track: full scroll width with a 460pt floor. */
    get unifiedInnerStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: DIFF_VIEWER_MIN_WIDTH_UNIFIED,
        flexDirection: "column",
      };
    },
    /** Split inner track: full scroll width with a 640pt floor (two 320pt halves). */
    get splitInnerStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: DIFF_VIEWER_MIN_WIDTH_SPLIT,
        flexDirection: "column",
      };
    },
    /** Unified line row: 8×2pt padding, baseline, 2pt start bar and soft fill per add / del. */
    unifiedLineStyle(kind: ToneDiffLineKind): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "baseline",
        paddingHorizontal: DIFF_VIEWER_LINE_PAD_X,
        paddingVertical: DIFF_VIEWER_LINE_PAD_Y,
        backgroundColor: toneColor(
          kind === "add" ? "tone-success-soft" : kind === "del" ? "tone-danger-soft" : "transparent",
        ),
        borderLeftWidth: 2,
        borderLeftColor:
          kind === "add"
            ? toneColor("tone-success")
            : kind === "del"
              ? toneColor("tone-danger")
              : "transparent",
      };
    },
    /** Unified old/new line gutter: 40pt, right-aligned, faint tabular. */
    get unifiedGutterStyle(): TextStyle {
      return gutterBase(DIFF_VIEWER_GUTTER_WIDTH_UNIFIED);
    },
    /** Unified sign column: 18pt semibold `+` / `-` / space, semantic ink or faint. */
    unifiedSignStyle(kind: ToneDiffLineKind): TextStyle {
      return signBase(DIFF_VIEWER_SIGN_WIDTH_UNIFIED, kind);
    },
    /** Split row: two equal halves. */
    get splitRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "stretch",
      };
    },
    /** Split half: equal-width row with 8×2pt padding; soft fill for del (left) / add (right), subtle divider on the left half. */
    splitHalfStyle(side: "left" | "right", kind: ToneDiffLineKind): ViewStyle {
      const fill =
        side === "left" ? (kind === "del" ? "tone-danger-soft" : null) : kind === "add" ? "tone-success-soft" : null;
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "baseline",
        paddingHorizontal: DIFF_VIEWER_LINE_PAD_X,
        paddingVertical: DIFF_VIEWER_LINE_PAD_Y,
        backgroundColor: toneColor(fill ?? "transparent"),
        ...(side === "left"
          ? { borderRightWidth: 1, borderRightColor: toneColor("tone-border-subtle") }
          : {}),
      };
    },
    /** Split old/new line gutter: 36pt, right-aligned, faint tabular. */
    get splitGutterStyle(): TextStyle {
      return gutterBase(DIFF_VIEWER_GUTTER_WIDTH_SPLIT);
    },
    /** Split sign column: 16pt semibold `+` / `-` / space. */
    splitSignStyle(kind: ToneDiffLineKind): TextStyle {
      return signBase(DIFF_VIEWER_SIGN_WIDTH_SPLIT, kind);
    },
    /** Line content: mono 13pt ink on a 20pt line, no wrapping (horizontal scroll). */
    get lineContentStyle(): TextStyle {
      return {
        fontFamily: DIFF_VIEWER_MONO_FONT,
        fontSize: sm(),
        lineHeight: DIFF_VIEWER_LINE_HEIGHT,
        color: toneColor("tone-ink"),
        flexShrink: 0,
        numberOfLines: 1,
      };
    },
    /** Removed word run: 24%-alpha danger wash, danger ink, 6pt corners, 2pt inline padding. */
    get wordRemovedStyle(): TextStyle {
      return {
        color: toneColor("tone-danger-ink"),
        backgroundColor: alphaOf(toneColor("tone-danger"), DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA),
        borderRadius: radii().sm,
        paddingHorizontal: DIFF_VIEWER_WORD_PAD_X,
      };
    },
    /** Added word run: 24%-alpha success wash, success ink, 6pt corners, 2pt inline padding. */
    get wordAddedStyle(): TextStyle {
      return {
        color: toneColor("tone-success-ink"),
        backgroundColor: alphaOf(toneColor("tone-success"), DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA),
        borderRadius: radii().sm,
        paddingHorizontal: DIFF_VIEWER_WORD_PAD_X,
      };
    },
    /** Folded-context row: full-width subtle bar with subtle top/bottom rules; hover `tone-bg-hover` + ink; 44pt minimum on touch pointers. */
    get expandRowStyle(): ViewStyle {
      return {
        width: "100%",
        minHeight: axis.pointer ? 28 : DIFF_VIEWER_TOUCH_MIN_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: DIFF_VIEWER_EXPAND_GAP,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: DIFF_VIEWER_EXPAND_PAD_X,
        paddingVertical: DIFF_VIEWER_EXPAND_PAD_Y,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get expandRowHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get expandRowActiveStyle(): ViewStyle {
      return { opacity: 0.86 };
    },
    get expandRowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Folded-context label: sans 13pt muted, tabular digits. */
    get expandTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        fontWeight: 400,
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Icon / text tints (read reactively on every render). */
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
  };
}
