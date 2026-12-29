/**
 * ToneStreamMarkdown — Tone UI's streaming AI-reply Markdown on NSH.
 *
 * Tone wraps Streamdown + `.tone-prose` and injects `[1]` / `[^1]` citation
 * chips via a React tree walk. NSH has native incremental Markdown instead:
 * `TextView` (from `nsh/base`) parses CommonMark + GitHub Markdown, repairs
 * incomplete trailing syntax with `options.streaming`, keeps finished blocks
 * across updates and hosts a streaming caret at the text's end. This
 * component maps Tone's props onto `TextView`:
 *
 * - `children` / `content` → `markdown`; `mode` / `parseIncompleteMarkdown`
 *   → `options.streaming`.
 * - `size` (`sm` 14pt default, `base` 15pt) and Tone's Streamdown chrome
 *   (links, inline code, tables, blockquote, rule) come from
 *   `looks/stream-markdown.ts`.
 * - Fenced code blocks render through `ToneCodeBlock` (`renderCodeBlock`) so
 *   `controls` (copy + wrap), `codeBlockMaxHeight`, `lineNumbers` and syntax
 *   highlighting match Tone's code surface.
 * - `citations` register a Markdown extension turning `[n]` / `[^n]` markers
 *   into tappable chips (`renderCustom`) that call `onSelectCitation`; markers
 *   without a matching source stay literal text.
 * - `caret` + `isAnimating` render the pulsing inline caret through
 *   `TextView.streamingCaret`.
 *
 * NSH deviations: no Streamdown animations/line-number gutter from Streamdown
 * (ToneCodeBlock supplies line numbers); citation chips have no hover preview
 * card (press selects the source); `tableMaxHeight` is accepted for API parity
 * but TextView tables grow with their rows; Streamdown-specific HTML/DOM props
 * (`allowedTags`, `linkSafety`, `data-tone-stream-markdown`) do not apply.
 */
import { locale as nshLocale, reduceMotion, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  TextView,
  type MarkdownOptions,
  type TextViewCodeBlock,
  type TextViewCustomNode,
  type TextViewLinkPressEvent,
  type TextViewLinks,
} from "nsh/base";
import { toneColor } from "../looks";
import {
  STREAM_MARKDOWN_CITATION_NODE,
  buildStreamCitationMap,
  resolveStreamMarkdownCaret,
  resolveStreamMarkdownCodeMaxHeight,
  resolveStreamMarkdownContent,
  resolveStreamMarkdownControls,
  resolveStreamMarkdownMode,
  resolveStreamMarkdownSize,
  resolveStreamMarkdownStreaming,
  resolveStreamMarkdownTableMaxHeight,
  streamCitationAriaLabel,
  streamCitationExtensions,
  streamCitationSource,
  streamMarkdownLook,
  type StreamMarkdownLookOptions,
  type ToneStreamCaret,
  type ToneStreamCitation,
  type ToneStreamMarkdownCopy,
  type ToneStreamMarkdownDensity,
  type ToneStreamMarkdownMode,
  type ToneStreamMarkdownSize,
} from "../looks/stream-markdown";
import { ToneCodeBlock } from "./code-block";
import type { ToneCodeLanguage } from "./code-block-tokens";

export type {
  ToneStreamCaret,
  ToneStreamCitation,
  ToneStreamMarkdownCopy,
  ToneStreamMarkdownDensity,
  ToneStreamMarkdownMode,
  ToneStreamMarkdownSize,
};

const STREAM_CODE_LANGUAGES: Record<string, ToneCodeLanguage> = {
  tsx: "tsx",
  ts: "ts",
  typescript: "ts",
  jsx: "jsx",
  js: "js",
  javascript: "js",
  css: "css",
  html: "html",
  htm: "html",
  yaml: "yaml",
  yml: "yaml",
  markdown: "markdown",
  md: "markdown",
  mdx: "markdown",
  bash: "bash",
  sh: "sh",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  json: "json",
  python: "python",
  py: "python",
  sql: "sql",
  go: "go",
  golang: "go",
  rust: "rust",
  rs: "rust",
  swift: "swift",
  kotlin: "kotlin",
  kt: "kotlin",
  diff: "diff",
  patch: "diff",
  text: "text",
  txt: "text",
  plaintext: "text",
};

/** Normalizes a fenced code info string to Tone's code language set (`text` fallback). */
export function resolveStreamMarkdownCodeLanguage(language?: string | null): ToneCodeLanguage {
  const key = String(language ?? "").trim().toLowerCase();
  return STREAM_CODE_LANGUAGES[key] ?? "text";
}

export interface ToneStreamMarkdownProps {
  /** Markdown content (primary slot, matching `children`). */
  children?: string;
  /** Alternative markdown content alias; `children` wins when both are given. */
  content?: string;
  /** `"streaming"` (default) repairs incomplete trailing syntax; `"static"` parses as-is. */
  mode?: ToneStreamMarkdownMode;
  /** The reply is still arriving: shows `caret` while true. */
  isAnimating?: boolean;
  /** Caret shape while `isAnimating`: `"block"` (bar), `"circle"` (dot), `true` (block) or off. */
  caret?: ToneStreamCaret;
  /** Repair incomplete trailing Markdown in streaming mode (default `true`). */
  parseIncompleteMarkdown?: boolean;
  /** Show code block copy and wrap controls (default `true`). */
  controls?: boolean;
  /** Max height of a code block's scroll body (default 360). */
  codeBlockMaxHeight?: number;
  /** Max table height (default 280; accepted for parity, TextView tables grow with content). */
  tableMaxHeight?: number;
  /** Show line numbers in code blocks (default `false`). */
  lineNumbers?: boolean;
  /** Typography scale: `"sm"` (14pt, default) for chat/side panels, `"base"` (15pt). */
  size?: ToneStreamMarkdownSize;
  /** Density tier: `"compact"` tight chat replies, `"default"` Tone prose, `"spacious"` reading (defaults to the scope density axis). */
  density?: ToneStreamMarkdownDensity;
  /** Inline citation sources; `[n]` / `[^n]` markers become tappable chips. */
  citations?: ReadonlyArray<ToneStreamCitation>;
  /** Called when a citation chip is pressed. */
  onSelectCitation?: (source: ToneStreamCitation) => void;
  /** Copy and language locale (`en` / `zh*`); default NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root (merged with `font-sans`). */
  className?: string;
  /** Extra classes alias. */
  class?: string;
  /** Test ID; children add `-caret` and `-citation-<index>` suffixes. */
  testID?: string;
  /** Root style merged last. */
  style?: ViewStyle;
  /** Render prose in the secondary ink tone (default `false`). */
  muted?: boolean;
  /** Texts can be selected and copied (default `true`). */
  selectable?: boolean;
  /** What a link press does: `"report"` (default) or `"open"`. */
  links?: TextViewLinks;
  /** A link was pressed (`{ url }`). */
  onLinkPress?: (event: TextViewLinkPressEvent) => void;
  /** Extra Markdown options; `streaming` defaults to the mode/repair resolution. */
  options?: MarkdownOptions;
}

export function ToneStreamMarkdown(props: ToneStreamMarkdownProps): JSX.Element {
  const lookOptions: StreamMarkdownLookOptions = {
    size: () => props.size,
    density: () => props.density,
    locale: () => props.locale ?? nshLocale() ?? "en",
    muted: () => props.muted,
    style: () => props.style as Record<string, unknown> | undefined,
  };
  const look = streamMarkdownLook(lookOptions);
  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const content = (): string => resolveStreamMarkdownContent(props.children, props.content);
  const streaming = (): boolean =>
    resolveStreamMarkdownStreaming(props.mode, props.parseIncompleteMarkdown);
  const markdownOptions = (): MarkdownOptions => ({
    ...(props.options ?? {}),
    streaming: props.options?.streaming ?? streaming(),
  });
  const citationMap = () => buildStreamCitationMap(props.citations);
  const citationExtensions = () => streamCitationExtensions(props.citations);
  const controls = (): boolean => resolveStreamMarkdownControls(props.controls);
  const codeMaxHeight = (): number => resolveStreamMarkdownCodeMaxHeight(props.codeBlockMaxHeight);
  const caretKind = (): "block" | "circle" | null =>
    resolveStreamMarkdownCaret(props.caret, props.isAnimating);

  const renderCodeBlock = (block: TextViewCodeBlock): JSX.Element => (
    <ToneCodeBlock
      code={block.code}
      language={resolveStreamMarkdownCodeLanguage(block.language)}
      showLineNumbers={props.lineNumbers === true}
      showWrapToggle={controls()}
      copyable={controls()}
      defaultWrap={block.wrap === true}
      maxHeight={codeMaxHeight()}
      locale={look.locale()}
      style={{ marginTop: look.blockMargin(), marginBottom: look.blockMargin() }}
    />
  );

  const renderCustom = (node: TextViewCustomNode): JSX.Element => {
    if (node.name === STREAM_MARKDOWN_CITATION_NODE) {
      const index = Number.parseInt(node.attributes?.["1"] ?? "", 10);
      const source = Number.isFinite(index) ? streamCitationSource(citationMap(), index) : undefined;
      if (source) {
        return (
          <View
            testID={base(`citation-${source.index}`)}
            role="button"
            focusable
            accessibilityLabel={streamCitationAriaLabel(look.copy(), source)}
            style={look.citationChipStyle()}
            hoverStyle={look.citationHoverStyle()}
            onPress={() => props.onSelectCitation?.(source)}
          >
            <Text style={look.citationTextStyle()}>{`[${source.index}]`}</Text>
          </View>
        );
      }
    }
    return (
      <Text style={{ fontSize: look.bodySize(), color: toneColor(props.muted ? "tone-ink-secondary" : "tone-ink") }}>
        {node.text ?? ""}
      </Text>
    );
  };

  const caretView = (): JSX.Element => (
    <View
      testID={base("caret")}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      class={reduceMotion() ? "" : "animate-pulse"}
      style={look.caretStyle(caretKind() ?? "block")}
    />
  );

  const rootClass = (): string => {
    const extra = props.class ?? props.className ?? "";
    return `font-sans${extra ? ` ${extra}` : ""}`;
  };

  return (
    <TextView
      testID={props.testID}
      class={rootClass()}
      style={look.rootStyle}
      markdown={content()}
      options={markdownOptions()}
      extensions={citationExtensions()}
      classes={{ ...look.classes, root: rootClass() }}
      styles={look.styles}
      selectable={props.selectable !== false}
      links={props.links}
      onLinkPress={props.onLinkPress}
      renderCodeBlock={renderCodeBlock}
      renderCustom={renderCustom}
      streamingCaret={caretKind() ? caretView() : undefined}
    />
  );
}

export const StreamMarkdown = ToneStreamMarkdown;
export type StreamMarkdownProps = ToneStreamMarkdownProps;
export default ToneStreamMarkdown;
