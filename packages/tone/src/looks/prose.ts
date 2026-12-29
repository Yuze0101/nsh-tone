/**
 * Prose look: Tone's `.tone-prose` long-form reading typography mapped onto
 * the parts of `nsh/base` TextView.
 *
 * Tone defines prose as a CSS container (65ch measure, relaxed 1.75 leading,
 * 40ic / 1.82 leading for :lang(zh)) that restyles nested HTML headings,
 * paragraphs, quotes, lists, inline code, code blocks, kbd, tables and rules.
 * NSH has no CSS element selectors, so TextView parses Markdown/HTML into
 * blocks and exposes one style slot per part; this look fills those slots
 * with the same tokens, sizes, leading, tracking and spacing. Every colour
 * comes from `toneColor` (theme tokens) so the look contains no colour
 * literals and follows `setColorScheme` and `ToneThemeScope` live.
 */
import type { TextViewClasses, TextViewStyles } from "nsh/base";
import { alphaOf, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneProseSize = "sm" | "base" | "lg";

export interface ProseLookOptions {
  size?: Live<ToneProseSize | undefined>;
  measure?: Live<boolean | undefined>;
  zh?: Live<boolean | undefined>;
  /** Density tier (compact / default / spacious); defaults to the scope density axis. */
  density?: Live<ToneProseDensity | undefined>;
  style?: Live<Record<string, unknown> | undefined>;
}

/** Approximate ch width of the sans body face (Tone measure is 65ch; NSH has no ch unit). */
export const PROSE_CH_EM = 0.55;
/** Tone's prose measure in ch. */
export const PROSE_MEASURE_CH = 65;
/** Tone's zh measure in ideographic glyphs (40ic ≈ 40em). */
export const PROSE_MEASURE_ZH_EM = 40;
/** Tone's `--tone-leading-relaxed` and `:lang(zh)` prose leading. */
export const PROSE_LEADING = 1.75;
export const PROSE_LEADING_ZH = 1.82;
/** Tone's heading/normal leading ratios. */
const LEADING_TIGHT = 1.22;
const LEADING_SNUG = 1.38;
const LEADING_NORMAL = 1.65;

const round = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export function proseBodySize(size: ToneProseSize, text: Record<string, number>): number {
  if (size === "sm") return text.caption ?? 14;
  if (size === "lg") return text.lg ?? 17;
  return text.base ?? 15;
}

export function proseMeasureWidth(size: ToneProseSize, zh: boolean, text: Record<string, number>): number {
  const body = proseBodySize(size, text);
  return zh ? round(body * PROSE_MEASURE_ZH_EM) : round(body * PROSE_MEASURE_CH * PROSE_CH_EM);
}

export type ToneProseDensity = "compact" | "default" | "spacious";

export interface ProseDensityPreset {
  /** Latin and zh body leading ratios. */
  leading: number;
  leadingZh: number;
  /** Reading measure caps for stream markdown (ch / ideographic em). */
  measureCh: number;
  measureZhEm: number;
  /** Heading token keys h1..h6. */
  headings: readonly [string, string, string, string, string, string];
  paragraph: number;
  list: number;
  listItem: number;
  heading1: readonly [number, number];
  heading2: readonly [number, number];
  heading3: readonly [number, number];
  heading4: readonly [number, number];
  heading5: readonly [number, number];
  heading6: readonly [number, number];
  blockMargin: number;
  blockPadY: number;
  blockPadX: number;
  codeBlockPadY: number;
  codeBlockPadX: number;
  tableCellPadX: number;
  tableCellPadY: number;
  ruleMargin: number;
  streamBlockMargin: number;
  streamRuleMargin: number;
  streamBlockquotePad: number;
  streamTablePadX: number;
  streamTablePadY: number;
  streamCodeBlockPad: number;
  streamCodeBlockHeader: number;
}

/** Density tiers: compact (tight chat replies), default (Tone prose) and spacious (reading). */
export const PROSE_DENSITY_PRESETS: Record<ToneProseDensity, ProseDensityPreset> = {
  compact: {
    leading: 1.42,
    leadingZh: 1.52,
    measureCh: 72,
    measureZhEm: 40,
    headings: ["xl", "lg", "base", "caption", "sm", "xs"],
    paragraph: 6,
    list: 6,
    listItem: 2,
    heading1: [14, 6],
    heading2: [12, 4],
    heading3: [8, 3],
    heading4: [6, 2],
    heading5: [4, 1],
    heading6: [4, 1],
    blockMargin: 8,
    blockPadY: 4,
    blockPadX: 10,
    codeBlockPadY: 6,
    codeBlockPadX: 10,
    tableCellPadX: 8,
    tableCellPadY: 4,
    ruleMargin: 12,
    streamBlockMargin: 6,
    streamRuleMargin: 8,
    streamTablePadX: 8,
    streamTablePadY: 4,
    streamBlockquotePad: 10,
    streamCodeBlockPad: 8,
    streamCodeBlockHeader: 26,
  },
  default: {
    leading: PROSE_LEADING,
    leadingZh: PROSE_LEADING_ZH,
    measureCh: 80,
    measureZhEm: 48,
    headings: ["2xl", "xl-plus", "lg", "base", "caption", "sm"],
    paragraph: 12,
    list: 12,
    listItem: 6,
    heading1: [32, 12],
    heading2: [24, 8],
    heading3: [20, 8],
    heading4: [16, 6],
    heading5: [16, 4],
    heading6: [12, 4],
    blockMargin: 16,
    blockPadY: 8,
    blockPadX: 16,
    codeBlockPadY: 12,
    codeBlockPadX: 16,
    tableCellPadX: 12,
    tableCellPadY: 8,
    ruleMargin: 24,
    streamBlockMargin: 12,
    streamRuleMargin: 16,
    streamBlockquotePad: 14,
    streamTablePadX: 12,
    streamTablePadY: 8,
    streamCodeBlockPad: 14,
    streamCodeBlockHeader: 36,
  },
  spacious: {
    leading: 1.9,
    leadingZh: 2,
    measureCh: 88,
    measureZhEm: 56,
    headings: ["2xl", "xl-plus", "lg", "base", "caption", "sm"],
    paragraph: 15,
    list: 15,
    listItem: 8,
    heading1: [40, 15],
    heading2: [30, 10],
    heading3: [25, 10],
    heading4: [20, 8],
    heading5: [20, 5],
    heading6: [15, 5],
    blockMargin: 20,
    blockPadY: 10,
    blockPadX: 20,
    codeBlockPadY: 15,
    codeBlockPadX: 20,
    tableCellPadX: 15,
    tableCellPadY: 10,
    ruleMargin: 30,
    streamBlockMargin: 15,
    streamRuleMargin: 20,
    streamBlockquotePad: 18,
    streamTablePadX: 15,
    streamTablePadY: 10,
    streamCodeBlockPad: 18,
    streamCodeBlockHeader: 40,
  },
};

/** Normalizes a density value (unknown values fall back to `default`). */
export function resolveProseDensity(density?: string | null): ToneProseDensity {
  return density === "compact" || density === "spacious" ? density : "default";
}

/** Resolves the spacing/typography preset for a density tier. */
export function proseDensityPreset(density?: string | null): ProseDensityPreset {
  return PROSE_DENSITY_PRESETS[resolveProseDensity(density)];
}

export function proseLook(options: ProseLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = (): ToneProseSize => read(options.size) ?? "base";
  const measured = () => read(options.measure, true) !== false;
  const zh = () => read(options.zh) === true;

  const density = (): ToneProseDensity =>
    resolveProseDensity(read(options.density) ?? axis.metrics().density);
  const preset = (): ProseDensityPreset => proseDensityPreset(density());
  const bodySize = () => proseBodySize(size(), m().text);
  const bodyLeading = () => round(bodySize() * (zh() ? preset().leadingZh : preset().leading));
  const headingTracking = (fontSize: number) => round(-fontSize * (zh() ? 0.005 : 0.018));
  const semibold = () => m().weights.semibold ?? 600;
  const medium = () => m().weights.medium ?? 500;

  const headingBase = (fontSize: number, lineRatio: number, marginTop: number, marginBottom: number, trackingEm: number): Record<string, unknown> => ({
    fontFamily: undefined,
    color: toneColor("tone-ink"),
    fontSize,
    lineHeight: round(fontSize * lineRatio),
    letterSpacing: zh() ? round(-fontSize * 0.005) : round(fontSize * trackingEm),
    fontWeight: semibold(),
    marginTop,
    marginBottom,
  });

  return {
    get rootStyle(): Record<string, unknown> {
      const base: Record<string, unknown> = {
        width: "100%",
        minWidth: 0,
        ...(measured() ? { maxWidth: proseMeasureWidth(size(), zh(), m().text) } : {}),
      };
      return { ...base, ...(read(options.style) ?? {}) };
    },
    get classes(): TextViewClasses {
      return {
        root: "font-sans",
        heading: "font-display",
        code: "font-mono",
        codeBlock: "font-mono",
        codeBlockCode: "font-mono",
        keyboard: "font-kbd",
      };
    },
    get styles(): TextViewStyles {
      const metrics = m();
      const radii = metrics.radii;
      const d = preset();
      const body = bodySize();
      const monoSize = metrics.text.sm ?? 13;
      const caption = metrics.text.caption ?? 14;
      const heading1 = metrics.text[d.headings[0]] ?? 25;
      const heading2 = metrics.text[d.headings[1]] ?? 21;
      const heading3 = metrics.text[d.headings[2]] ?? 17;
      const heading4 = metrics.text[d.headings[3]] ?? body;
      const heading5 = metrics.text[d.headings[4]] ?? caption;
      const heading6 = metrics.text[d.headings[5]] ?? metrics.text.sm ?? 13;
      const inlineCodeSize = round(Math.max(monoSize, body * 0.875));
      const kbdSize = round(Math.max(body * 0.82, metrics.text.xs ?? 12));
      const accent = toneColor("tone-accent-ink");
      const linkTransition = transitionStyle(axis, "color, text-decoration-color", { durationMs: 110 });
      return {
        root: {
          color: toneColor("tone-ink"),
          fontSize: body,
          lineHeight: bodyLeading(),
          letterSpacing: zh() ? round(body * 0.012) : 0,
          fontWeight: metrics.weights.regular ?? 400,
        },
        paragraph: {
          marginTop: 0,
          marginBottom: d.paragraph,
        },
        heading: {
          color: toneColor("tone-ink"),
          fontWeight: semibold(),
        },
        heading1: headingBase(heading1, LEADING_TIGHT, d.heading1[0], d.heading1[1], -0.028),
        heading2: {
          ...headingBase(heading2, LEADING_TIGHT, d.heading2[0], d.heading2[1], -0.018),
          paddingBottom: Math.min(6, d.heading2[1]),
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border-subtle"),
        },
        heading3: headingBase(heading3, LEADING_SNUG, d.heading3[0], d.heading3[1], -0.018),
        heading4: headingBase(heading4, LEADING_SNUG, d.heading4[0], d.heading4[1], 0),
        heading5: {
          ...headingBase(heading5, LEADING_SNUG, d.heading5[0], d.heading5[1], 0),
          color: toneColor("tone-ink-secondary"),
        },
        heading6: {
          ...headingBase(heading6, LEADING_SNUG, d.heading6[0], d.heading6[1], 0),
          color: toneColor("tone-ink-muted"),
        },
        blockquote: {
          marginTop: d.blockMargin,
          marginBottom: d.blockMargin,
          paddingTop: d.blockPadY,
          paddingBottom: d.blockPadY,
          paddingLeft: d.blockPadX,
          paddingRight: d.blockPadX,
          borderLeftWidth: 2,
          borderLeftColor: toneColor("tone-border-strong"),
          backgroundColor: toneColor("tone-bg-recessed"),
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          borderTopRightRadius: radii.md,
          borderBottomRightRadius: radii.md,
          color: toneColor("tone-ink-secondary"),
        },
        alert: {
          marginTop: d.blockMargin,
          marginBottom: d.blockMargin,
          paddingTop: d.blockPadY,
          paddingBottom: d.blockPadY,
          paddingLeft: d.blockPadX,
          paddingRight: d.blockPadX,
          borderLeftWidth: 2,
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          borderTopRightRadius: radii.md,
          borderBottomRightRadius: radii.md,
          color: toneColor("tone-ink-secondary"),
        },
        alertNote: { backgroundColor: toneColor("tone-info-soft"), borderLeftColor: toneColor("tone-info") },
        alertTip: { backgroundColor: toneColor("tone-success-soft"), borderLeftColor: toneColor("tone-success") },
        alertImportant: { backgroundColor: toneColor("tone-ai-soft"), borderLeftColor: toneColor("tone-ai") },
        alertWarning: { backgroundColor: toneColor("tone-warning-soft"), borderLeftColor: toneColor("tone-warning") },
        alertCaution: { backgroundColor: toneColor("tone-danger-soft"), borderLeftColor: toneColor("tone-danger") },
        list: { marginTop: 0, marginBottom: d.list, gap: 0 },
        listItem: { marginBottom: d.listItem },
        listMarker: { color: toneColor("tone-ink-faint") },
        code: {
          fontFamily: undefined,
          fontSize: inlineCodeSize,
          letterSpacing: 0,
          fontFeatureSettings: '"zero" 1, "ss03" 1',
          backgroundColor: toneColor("tone-bg-muted"),
          color: toneColor("tone-ink"),
          borderWidth: 1,
          borderColor: toneColor("tone-border-subtle"),
          borderRadius: radii.sm,
          paddingHorizontal: round(inlineCodeSize * 0.38),
          paddingVertical: round(inlineCodeSize * 0.1),
        },
        keyboard: {
          fontFamily: undefined,
          fontSize: kbdSize,
          lineHeight: round(kbdSize * 1.2),
          letterSpacing: 0,
          paddingHorizontal: round(kbdSize * 0.4),
          paddingVertical: round(kbdSize * 0.15),
          borderRadius: radii.sm,
          borderWidth: 1,
          borderColor: toneColor("tone-border-control"),
          borderBottomWidth: 2,
          borderBottomColor: toneColor("tone-border"),
          backgroundColor: toneColor("tone-bg-subtle"),
          color: toneColor("tone-ink-secondary"),
        },
        strong: { fontWeight: semibold(), color: toneColor("tone-ink") },
        emphasis: { fontStyle: "italic" },
        strikethrough: {
          color: toneColor("tone-ink-muted"),
          textDecorationLine: "line-through",
          textDecorationColor: toneColor("tone-border-hover"),
        },
        underline: { textDecorationLine: "underline" },
        highlight: {
          backgroundColor: toneColor("tone-warning-soft"),
          color: toneColor("tone-ink"),
          borderRadius: Math.min(radii.sm, 3),
          paddingHorizontal: 3,
          paddingVertical: 1,
        },
        link: {
          color: accent,
          textDecorationLine: "underline",
          textDecorationColor: alphaOf(accent, 0.38),
          textUnderlineOffset: round(body * 0.22),
          textDecorationThickness: 1,
          ...linkTransition,
        },
        codeBlock: {
          fontFamily: undefined,
          marginTop: d.blockMargin,
          marginBottom: d.blockMargin,
          paddingTop: d.codeBlockPadY,
          paddingBottom: d.codeBlockPadY,
          paddingLeft: d.codeBlockPadX,
          paddingRight: d.codeBlockPadX,
          backgroundColor: toneColor("tone-bg-subtle"),
          color: toneColor("tone-ink"),
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
          borderRadius: radii.xl,
          fontSize: monoSize,
          lineHeight: round(monoSize * LEADING_NORMAL),
          letterSpacing: 0,
          fontFeatureSettings: '"zero" 1, "ss03" 1',
        },
        codeBlockCode: {
          fontFamily: undefined,
          fontSize: monoSize,
          lineHeight: round(monoSize * LEADING_NORMAL),
          letterSpacing: 0,
          color: toneColor("tone-ink"),
          fontFeatureSettings: '"zero" 1, "ss03" 1',
        },
        table: {
          marginTop: d.blockMargin,
          marginBottom: d.blockMargin,
          fontSize: caption,
          lineHeight: round(caption * LEADING_NORMAL),
          fontVariant: ["tabular-nums"],
        },
        tableHead: {
          backgroundColor: toneColor("tone-bg-recessed"),
        },
        tableCell: {
          paddingHorizontal: d.tableCellPadX,
          paddingVertical: d.tableCellPadY,
          textAlign: "start",
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border"),
          fontSize: caption,
          lineHeight: round(caption * LEADING_NORMAL),
          fontVariant: ["tabular-nums"],
        },
        tableHeaderCell: {
          fontWeight: medium(),
          color: toneColor("tone-ink-secondary"),
          borderBottomColor: toneColor("tone-border-strong"),
        },
        rule: {
          marginTop: d.ruleMargin,
          marginBottom: d.ruleMargin,
          borderTopWidth: 1,
          borderTopColor: toneColor("tone-border"),
        },
        image: {
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
        },
        summary: { color: toneColor("tone-ink"), fontWeight: medium() },
        summaryMarker: { color: toneColor("tone-ink-muted") },
        footnoteLabel: { color: toneColor("tone-ink-faint") },
        footnoteReference: { color: toneColor("tone-accent-ink") },
      };
    },
  };
}
