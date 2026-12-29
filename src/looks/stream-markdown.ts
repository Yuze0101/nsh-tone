/**
 * Stream-markdown look: streaming AI reply typography, citation map and
 * inline citation chip styles for `ToneStreamMarkdown` (Tone's
 * `ToneStreamMarkdown` / Streamdown wrapper ported onto NSH `TextView`).
 *
 * Tone wraps Streamdown + `.tone-prose` and overrides its link, inline code,
 * code block, table, blockquote and rule chrome with Tone tokens. NSH's
 * `TextView` already parses CommonMark + GitHub Markdown incrementally and
 * exposes one style slot per part, so this look reuses `proseLook` for the
 * heading/paragraph/list rhythm of `.tone-prose` and overrides the parts Tone
 * customizes in `ToneStreamMarkdown`: accent-ink medium underlined links,
 * borderless muted-fill inline code at 0.86em, surface `tone-border` tables with a
 * subtle header row (13pt semibold secondary headers, 14pt cells, 12×8
 * padding), a 2pt `tone-border-strong` blockquote rule with 14pt start
 * padding, and 16pt vertical rule margins. Citation markers (`[1]` / `[^1]`)
 * become a 20pt bordered subtle chip (`[index]`, 13pt/600 secondary) that
 * reports presses through `onSelectCitation`.
 */
import type { MarkdownExtension, TextViewClasses, TextViewStyles } from "nsh/base";
import { read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { PROSE_CH_EM, proseDensityPreset, proseLook } from "./prose";
import { isChineseLocale } from "./mobile-search-bar";

/** Typography scale: `sm` for chat & side panels (14pt, default), `base` for longform (15pt). */
export type ToneStreamMarkdownSize = "sm" | "base";

/** Density tier: `compact` tight (Codex-style chat), `default` Tone prose, `spacious` reading. */
export type ToneStreamMarkdownDensity = "compact" | "default" | "spacious";

/** Rendering mode: `streaming` repairs incomplete trailing Markdown, `static` parses as-is. */
export type ToneStreamMarkdownMode = "streaming" | "static";

/** Caret shape while streaming: `block` (bar), `circle` (dot) or `false`/omitted for none. */
export type ToneStreamCaret = "block" | "circle" | boolean;

/** Inline citation source (Tone `ToneStreamCitation`). */
export interface ToneStreamCitation {
  id: string;
  index: number;
  title: string;
  domain: string;
  url?: string;
  excerpt: string;
  confidence?: number;
  publishedAt?: string;
}

/** Localized copy for code actions and citation chips. */
export interface ToneStreamMarkdownCopy {
  /** Accessible label of the code block copy action. */
  codeCopyLabel: string;
  /** Prefix for a citation chip's accessible label ("Source 1: title" / "来源 1: title"). */
  citationSource: string;
}

/** Reactively-read options for `streamMarkdownLook`. */
export interface StreamMarkdownLookOptions {
  size?: Live<ToneStreamMarkdownSize | undefined>;
  /** Density tier; defaults to the scope density axis (`compact`/`default`/`spacious`). */
  density?: Live<ToneStreamMarkdownDensity | undefined>;
  locale?: Live<string | undefined>;
  zh?: Live<boolean | undefined>;
  /** Force body text to a secondary tone (e.g. reasoning traces). */
  muted?: Live<boolean | undefined>;
  style?: Live<Record<string, unknown> | undefined>;
}

export const STREAM_MARKDOWN_DEFAULT_SIZE: ToneStreamMarkdownSize = "sm";
export const STREAM_MARKDOWN_DEFAULT_DENSITY: ToneStreamMarkdownDensity = "default";
export const STREAM_MARKDOWN_DEFAULT_MODE: ToneStreamMarkdownMode = "streaming";
export const STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT = 360;
export const STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT = 280;
/** Rust-regex pattern matching `[1]` and `[^1]` citation markers outside code and links. */
export const STREAM_MARKDOWN_CITATION_PATTERN = "\\[\\^?(\\d+)\\]";
/** Custom node name produced by the citation extension. */
export const STREAM_MARKDOWN_CITATION_NODE = "citation";
/** Inline code scale relative to the body size (Tone `0.86em`). */
export const STREAM_MARKDOWN_INLINE_CODE_SCALE = 0.86;
/** Code block outer margin (`my-3`), also table and blockquote margin. */
export const STREAM_MARKDOWN_BLOCK_MARGIN = 12;
/** Rule vertical margin (`my-4`). */
export const STREAM_MARKDOWN_RULE_MARGIN = 16;
/** Blockquote start padding (`ps-3.5`) and rule width. */
export const STREAM_MARKDOWN_BLOCKQUOTE_PAD = 14;
export const STREAM_MARKDOWN_BLOCKQUOTE_RULE = 2;
/** Table cell padding (`px-3 py-2`) and radii. */
export const STREAM_MARKDOWN_TABLE_CELL_PAD_X = 12;
export const STREAM_MARKDOWN_TABLE_CELL_PAD_Y = 8;
/** Citation chip geometry: 20pt tall, 6pt horizontal padding, 1pt border. */
export const STREAM_MARKDOWN_CITATION_HEIGHT = 20;
export const STREAM_MARKDOWN_CITATION_PAD_X = 6;
export const STREAM_MARKDOWN_CITATION_BORDER = 1;
/** Inline code: compact, borderless muted fill (Codex-style reading). */
export const STREAM_MARKDOWN_INLINE_CODE_PAD_X = 5;
export const STREAM_MARKDOWN_INLINE_CODE_PAD_Y = 1;
/** Caret geometry relative to the body size: 0.5em wide × 1.05em tall. */
export const STREAM_MARKDOWN_CARET_WIDTH = 0.5;
export const STREAM_MARKDOWN_CARET_HEIGHT = 1.05;
export const STREAM_MARKDOWN_CARET_VERTICAL = -0.15;
export const STREAM_MARKDOWN_CARET_MARGIN = 4;

/** Localized copy: `zh*` → Chinese, everything else English. */
export function resolveStreamMarkdownCopy(locale?: string | null): ToneStreamMarkdownCopy {
  return isChineseLocale(locale ?? undefined)
    ? { codeCopyLabel: "复制代码", citationSource: "来源" }
    : { codeCopyLabel: "Copy code", citationSource: "Source" };
}

/** Normalizes the typography scale (default `sm`). */
export function resolveStreamMarkdownSize(size?: string | null): ToneStreamMarkdownSize {
  return size === "base" ? "base" : "sm";
}

/** Normalizes the density tier (default `default`; legacy `comfortable` maps to `default`). */
export function resolveStreamMarkdownDensity(density?: string | null): ToneStreamMarkdownDensity {
  return density === "compact" || density === "spacious" ? density : "default";
}

/** Normalizes the rendering mode (default `streaming`). */
export function resolveStreamMarkdownMode(mode?: string | null): ToneStreamMarkdownMode {
  return mode === "static" ? "static" : "streaming";
}

/** Resolves markdown text from `children` first, then `content`; otherwise empty. */
export function resolveStreamMarkdownContent(children?: string | null, content?: string | null): string {
  return children ?? content ?? "";
}

/**
 * Whether incomplete trailing Markdown is repaired: `parseIncompleteMarkdown`
 * (default `true`) in streaming mode; never in `static` mode.
 */
export function resolveStreamMarkdownStreaming(
  mode?: string | null,
  parseIncompleteMarkdown?: boolean
): boolean {
  return parseIncompleteMarkdown !== false && resolveStreamMarkdownMode(mode) !== "static";
}

/** Whether code block copy/wrap controls show (default `true`). */
export function resolveStreamMarkdownControls(controls?: boolean): boolean {
  return controls !== false;
}

/**
 * Resolves the visible caret kind: `null` unless `caret` is requested and
 * `isAnimating` (default `false`) is true; `true` maps to `"block"`.
 */
export function resolveStreamMarkdownCaret(
  caret?: ToneStreamCaret | null,
  isAnimating?: boolean
): "block" | "circle" | null {
  if (!caret || !isAnimating) return null;
  if (caret === "circle") return "circle";
  return "block";
}

/** Positive finite code block max height (default 360). */
export function resolveStreamMarkdownCodeMaxHeight(value?: number | null): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  return STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT;
}

/** Positive finite table max height (default 280). */
export function resolveStreamMarkdownTableMaxHeight(value?: number | null): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  return STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT;
}

/** Builds the citation index → source lookup (later duplicates win, matching a Map set loop). */
export function buildStreamCitationMap(
  citations?: ReadonlyArray<ToneStreamCitation> | null
): Map<number, ToneStreamCitation> {
  const map = new Map<number, ToneStreamCitation>();
  if (citations) {
    for (const source of citations) map.set(source.index, source);
  }
  return map;
}

/** Looks up a citation source by numeric marker index. */
export function streamCitationSource(
  map: ReadonlyMap<number, ToneStreamCitation>,
  index: number
): ToneStreamCitation | undefined {
  return map.get(index);
}

/** Markdown extensions turning `[n]` / `[^n]` markers into citation custom nodes when citations exist. */
export function streamCitationExtensions(
  citations?: ReadonlyArray<ToneStreamCitation> | null
): MarkdownExtension[] | undefined {
  if (!citations || citations.length === 0) return undefined;
  return [{ name: STREAM_MARKDOWN_CITATION_NODE, pattern: STREAM_MARKDOWN_CITATION_PATTERN }];
}

/** Accessible label of an inline citation chip ("Source 1: title" / "来源 1: title"). */
export function streamCitationAriaLabel(copy: ToneStreamMarkdownCopy, source: ToneStreamCitation): string {
  return `${copy.citationSource} ${source.index}: ${source.title}`;
}

/** Reactive stream-markdown look: copy, typography parts and citation/caret chrome. */
export function streamMarkdownLook(options: StreamMarkdownLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const locale = (): string => String(read(options.locale, "en") ?? "en");
  const zh = (): boolean => read(options.zh) ?? isChineseLocale(locale());
  const size = (): ToneStreamMarkdownSize => resolveStreamMarkdownSize(read(options.size));
  const density = (): ToneStreamMarkdownDensity =>
    resolveStreamMarkdownDensity(read(options.density) ?? axis.metrics().density);
  const spacing = () => proseDensityPreset(density());
  const copy = (): ToneStreamMarkdownCopy => resolveStreamMarkdownCopy(locale());
  const prose = proseLook({
    size: () => (size() === "sm" ? "sm" : "base"),
    measure: () => false,
    zh: () => zh(),
    density: () => density(),
  });

  const bodySize = (): number => (size() === "sm" ? m().text.caption ?? 14 : m().text.base ?? 15);
  const semibold = () => m().weights.semibold ?? 600;
  const medium = () => m().weights.medium ?? 500;
  const radii = () => m().radii;
  const sm = () => m().text.sm ?? 13;

  return {
    axis,
    locale,
    zh,
    size,
    copy,
    bodySize,

    get rootStyle(): Record<string, unknown> {
      const body = bodySize();
      const d = spacing();
      const maxWidth = zh()
        ? Math.round(body * d.measureZhEm * 100) / 100
        : Math.round(body * d.measureCh * PROSE_CH_EM * 100) / 100;
      return {
        width: "100%",
        maxWidth,
        minWidth: 0,
        flexShrink: 1,
        ...(read(options.style) ?? {}),
      };
    },

    get classes(): TextViewClasses {
      return prose.classes;
    },

    get styles(): TextViewStyles {
      const p = prose.styles;
      const d = spacing();
      const inlineCode = Math.round(bodySize() * STREAM_MARKDOWN_INLINE_CODE_SCALE * 100) / 100;
      const accent = toneColor("tone-accent-ink");
      const linkTransition = transitionStyle(axis, "color, text-decoration-color", { durationMs: 110 });
      return {
        ...p,
        // Root text style comes from prose (body size / leading / zh tracking).
        ...(read(options.muted)
          ? ({
              root: { ...(p.root as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              strong: { ...(p.strong as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading: { ...(p.heading as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading1: { ...(p.heading1 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading2: { ...(p.heading2 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading3: { ...(p.heading3 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading4: { ...(p.heading4 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading5: { ...(p.heading5 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              heading6: { ...(p.heading6 as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
              blockquote: { ...(p.blockquote as Record<string, unknown>), color: toneColor("tone-ink-secondary") },
            } as TextViewStyles)
          : {}),
        link: {
          color: accent,
          fontWeight: medium(),
          textDecorationLine: "underline",
          textDecorationColor: toneColor("tone-border-strong"),
          textUnderlineOffset: 3,
          textDecorationThickness: 1,
          ...linkTransition,
        },
        blockquote: {
          marginTop: d.streamBlockMargin,
          marginBottom: d.streamBlockMargin,
          paddingTop: 0,
          paddingBottom: 0,
          paddingLeft: d.streamBlockquotePad,
          paddingRight: 0,
          borderLeftWidth: STREAM_MARKDOWN_BLOCKQUOTE_RULE,
          borderLeftColor: toneColor("tone-border-strong"),
          backgroundColor: "transparent",
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          borderTopRightRadius: 0,
          borderBottomRightRadius: 0,
          color: toneColor("tone-ink-secondary"),
        },
        rule: {
          marginTop: d.streamRuleMargin,
          marginBottom: d.streamRuleMargin,
          borderTopWidth: 1,
          borderTopColor: toneColor("tone-border"),
        },
        code: {
          fontFamily: undefined,
          fontSize: inlineCode,
          letterSpacing: 0,
          fontFeatureSettings: '"zero" 1, "ss03" 1',
          backgroundColor: toneColor("tone-bg-muted"),
          color: read(options.muted) ? toneColor("tone-ink-secondary") : toneColor("tone-ink"),
          borderWidth: 0,
          borderRadius: radii().sm,
          paddingHorizontal: STREAM_MARKDOWN_INLINE_CODE_PAD_X,
          paddingVertical: STREAM_MARKDOWN_INLINE_CODE_PAD_Y,
        },
        codeBlock: {
          ...(p.codeBlock ?? {}),
          marginTop: d.streamBlockMargin,
          marginBottom: d.streamBlockMargin,
          borderRadius: radii().xl,
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
          backgroundColor: toneColor("tone-bg-subtle"),
          ...(read(options.muted) ? { color: toneColor("tone-ink-secondary") } : {}),
        },
        codeBlockHeader: {
          height: d.streamCodeBlockHeader,
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border-subtle"),
          paddingHorizontal: d.streamBlockquotePad,
          color: toneColor("tone-ink-muted"),
        },
        codeBlockCode: {
          ...(p.codeBlockCode ?? {}),
          fontSize: sm(),
          lineHeight: Math.round(sm() * (density() === "compact" ? 145 : density() === "spacious" ? 180 : 165)) / 100,
          color: read(options.muted) ? toneColor("tone-ink-secondary") : toneColor("tone-ink"),
          paddingHorizontal: d.streamCodeBlockPad,
          paddingVertical: d.streamCodeBlockPad,
          backgroundColor: toneColor("tone-bg-surface"),
          borderRadius: 0,
        },
        table: {
          marginTop: d.streamBlockMargin,
          marginBottom: d.streamBlockMargin,
          fontSize: m().text.caption ?? 14,
          lineHeight: Math.round((m().text.caption ?? 14) * 165) / 100,
          fontVariant: ["tabular-nums"],
        },
        tableGrid: {
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
          borderRadius: radii().lg,
          backgroundColor: toneColor("tone-bg-surface"),
          overflow: "hidden",
        },
        tableHead: {
          backgroundColor: toneColor("tone-bg-subtle"),
        },
        tableCell: {
          paddingHorizontal: d.streamTablePadX,
          paddingVertical: d.streamTablePadY,
          textAlign: "start",
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border-subtle"),
          borderRightWidth: 0,
          fontSize: m().text.caption ?? 14,
          lineHeight: Math.round((m().text.caption ?? 14) * 165) / 100,
          color: read(options.muted) ? toneColor("tone-ink-secondary") : toneColor("tone-ink"),
        },
        tableHeaderCell: {
          fontSize: sm(),
          lineHeight: Math.round(sm() * 15) / 10,
          fontWeight: semibold(),
          color: toneColor("tone-ink-secondary"),
          textAlign: "start",
          backgroundColor: toneColor("tone-bg-subtle"),
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border"),
        },
      };
    },

    /** Outer vertical margin for code blocks (density-aware). */
    blockMargin(): number {
      return spacing().streamBlockMargin;
    },

    /** Inline citation chip: 20pt bordered subtle badge, middle-aligned in the text line. */
    citationChipStyle(): Record<string, unknown> {
      return {
        height: STREAM_MARKDOWN_CITATION_HEIGHT,
        paddingHorizontal: STREAM_MARKDOWN_CITATION_PAD_X,
        borderRadius: radii().sm,
        borderWidth: STREAM_MARKDOWN_CITATION_BORDER,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        verticalAlign: "middle",
      };
    },
    citationHoverStyle(): Record<string, unknown> {
      return {
        borderColor: toneColor("tone-border-hover"),
      };
    },
    citationTextStyle(): Record<string, unknown> {
      return {
        fontSize: sm(),
        lineHeight: 18,
        fontWeight: semibold(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-secondary"),
      };
    },

    /** Streaming caret: 0.5 × 1.05em ink bar (block) or dot (circle), inline at the text end. */
    caretStyle(kind: "block" | "circle"): Record<string, unknown> {
      const body = bodySize();
      const height = Math.round(body * STREAM_MARKDOWN_CARET_HEIGHT * 100) / 100;
      const width = kind === "circle" ? height : Math.round(body * STREAM_MARKDOWN_CARET_WIDTH * 100) / 100;
      return {
        width,
        height,
        borderRadius: kind === "circle" ? 9999 : 1.5,
        backgroundColor: toneColor("tone-ink"),
        marginStart: STREAM_MARKDOWN_CARET_MARGIN,
        verticalAlign: Math.round(body * STREAM_MARKDOWN_CARET_VERTICAL * 100) / 100,
      };
    },
  };
}
