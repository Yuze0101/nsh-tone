/**
 * ToneProse — Tone UI's long-form Markdown & AI response typography on NSH.
 *
 * Tone defines `.tone-prose` as a typography container for long-form HTML
 * (65ch measure, relaxed leading, CJK 1.82 leading / 40ic measure, heading
 * scale, quotes, lists, inline code, code blocks, kbd, tables and rules).
 * NSH has no CSS element selectors, so ToneProse renders `nsh/base` TextView
 * and styles its parts through `looks/prose.ts` `proseLook`: body size
 * sm/base/lg, optional measure, `lang`/`locale` zh handling and pass-through
 * of TextView's content, selection, links, streaming, search and render
 * props.
 */
import {
  TextView,
  type MarkdownExtension,
  type MarkdownOptions,
  type TextViewCodeAction,
  type TextViewCodeActionEvent,
  type TextViewCodeBlock,
  type TextViewContextMenuSelectEvent,
  type TextViewCustomNode,
  type TextViewDocument,
  type TextViewImage,
  type TextViewImageContext,
  type TextViewLinkPressEvent,
  type TextViewLinks,
  type TextViewMath,
  type TextViewMenuItem,
  type TextViewRange,
  type TextViewSelectionEvent,
  type TextViewTable,
  type TextViewTaskPressEvent,
} from "nsh/base";
import type { JSX, ViewStyle } from "nsh";
import { proseLook, type ToneProseDensity, type ToneProseSize } from "../looks";

export type { ToneProseDensity, ToneProseSize };
export type { TextViewDocument };

export interface ToneProseProps {
  /** The document as Markdown (CommonMark + GitHub tables, task lists, footnotes, alerts, formulas, inline HTML). */
  markdown?: string | null;
  /** The document as HTML, when `markdown` is not given. */
  html?: string | null;
  /** The document as structured blocks, when neither `markdown` nor `html` is given. */
  document?: TextViewDocument | null;
  /** Body type scale: `sm` (14pt caption), `base` (15pt, default), `lg` (17pt). */
  size?: ToneProseSize;
  /** Limit the reading measure (default `true`): 65ch for Latin, 40ic (≈40em) for zh. */
  measure?: boolean;
  /** Density tier: `compact` tight rhythm, `default` Tone prose, `spacious` airy reading (defaults to the scope density axis). */
  density?: ToneProseDensity;
  /** Document language tag (Tone's `:lang(zh)`): `zh*` switches CJK leading, tracking, measure and heading tracking. */
  lang?: string;
  /** Alias used for language detection when `lang` is omitted. */
  locale?: string;
  /** Tone's `as` landmark: `article` / `section` / `main` map to the NSH role; `div` (default) adds none. */
  as?: "div" | "article" | "section" | "main";
  /** Its texts can be selected and copied. */
  selectable?: boolean;
  /** What a link press does: `"report"` (default) or `"open"` for external links. */
  links?: TextViewLinks;
  /** A link was pressed: `{ url }` (`#anchor` for headings, `#footnote-…` for footnotes). */
  onLinkPress?: (event: TextViewLinkPressEvent) => void;
  /** Markdown options (e.g. `streaming: true` while a reply grows). */
  options?: MarkdownOptions;
  /** Markdown extensions becoming custom nodes. */
  extensions?: MarkdownExtension[];
  /** Ranges of plain text shown as search matches. */
  searchMatches?: TextViewRange[];
  /** Which of `searchMatches` is the current match. */
  currentSearchMatch?: number | null;
  /** Inline caret shown at the end of the last block while streaming. */
  streamingCaret?: JSX.Element;
  /** Whether code blocks show a horizontal scrollbar (default true). */
  codeBlockScrollbar?: boolean;
  /** Whether code blocks name their language (default true). */
  codeBlockLanguageLabel?: boolean;
  /** Whether tables show a horizontal scrollbar (default true). */
  tableScrollbar?: boolean;
  /** Code block action buttons (built-in `{ id: "copy" }` plus app ids). */
  codeBlockActions?: TextViewCodeAction[];
  /** An action of a code block was pressed. */
  onCodeBlockAction?: (event: TextViewCodeActionEvent) => void;
  /** Shows a custom node. */
  renderCustom?: (value: TextViewCustomNode) => JSX.Element;
  /** Shows a code block in place of the default. */
  renderCodeBlock?: (value: TextViewCodeBlock) => JSX.Element;
  /** Shows the icon of an app code-block action. */
  renderCodeBlockAction?: (value: TextViewCodeAction) => JSX.Element;
  /** Content above each table. */
  renderTableActions?: (value: TextViewTable) => JSX.Element;
  /** Shows a formula. */
  renderMath?: (value: TextViewMath) => JSX.Element;
  /** Shows an image in place of the default. */
  renderImage?: (value: TextViewImage, context: TextViewImageContext) => JSX.Element;
  /** An image that is not in a link was pressed. */
  onImagePress?: (event: { image: TextViewImage }) => void;
  /** The box of a task item was pressed. */
  onTaskPress?: (event: TextViewTaskPressEvent) => void;
  /** The selection changed. */
  onSelectionChange?: (event: TextViewSelectionEvent) => void;
  /** Desktop right-click menu items. */
  contextMenu?: TextViewMenuItem[];
  /** A context menu item was chosen. */
  onContextMenuSelect?: (event: TextViewContextMenuSelectEvent) => void;
  /** Extra classes on the root (merged with `font-sans`). */
  class?: string;
  /** Tone-compatible alias for `class`. */
  className?: string;
  /** Root style merged last (width, measure, spacing). */
  style?: ViewStyle;
  testID?: string;
  accessibilityLabel?: string;
}

function isZh(lang: string | undefined, locale: string | undefined): boolean {
  const value = (lang ?? locale ?? "").trim().toLowerCase();
  return value.startsWith("zh");
}

export function ToneProse(props: ToneProseProps) {
  const look = proseLook({
    size: () => props.size,
    measure: () => props.measure,
    density: () => props.density,
    zh: () => isZh(props.lang, props.locale),
    style: () => props.style as Record<string, unknown> | undefined,
  });

  const rootClass = () => {
    const extra = props.class ?? props.className ?? "";
    return `font-sans${extra ? ` ${extra}` : ""}`;
  };

  return (
    <TextView
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      role={props.as === "article" ? "group" : props.as === "section" || props.as === "main" ? "region" : undefined}
      class={look.classes.root ? rootClass() : rootClass()}
      style={look.rootStyle}
      markdown={props.markdown}
      html={props.html}
      document={props.document}
      options={props.options}
      extensions={props.extensions}
      classes={{ ...look.classes, root: rootClass() }}
      styles={look.styles}
      selectable={props.selectable}
      searchMatches={props.searchMatches}
      currentSearchMatch={props.currentSearchMatch}
      links={props.links}
      contextMenu={props.contextMenu}
      codeBlockScrollbar={props.codeBlockScrollbar}
      codeBlockLanguageLabel={props.codeBlockLanguageLabel}
      tableScrollbar={props.tableScrollbar}
      streamingCaret={props.streamingCaret}
      renderCustom={props.renderCustom}
      renderCodeBlock={props.renderCodeBlock}
      renderCodeBlockAction={props.renderCodeBlockAction}
      codeBlockActions={props.codeBlockActions}
      renderTableActions={props.renderTableActions}
      renderMath={props.renderMath}
      renderImage={props.renderImage}
      onLinkPress={props.onLinkPress}
      onImagePress={props.onImagePress}
      onTaskPress={props.onTaskPress}
      onCodeBlockAction={props.onCodeBlockAction}
      onSelectionChange={props.onSelectionChange}
      onContextMenuSelect={props.onContextMenuSelect}
    />
  );
}

export const Prose = ToneProse;
export type ProseProps = ToneProseProps;
export default ToneProse;
