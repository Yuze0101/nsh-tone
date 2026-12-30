/**
 * ToneCodeBlock — Tone UI's syntax-highlighted code viewer on NSH Views.
 *
 * A `.tone-code-surface` panel (tone-bg-subtle, 1pt tone-border, 22pt
 * continuous corners, mono lines) with a ruled header: either a mono language
 * label or pill tabs (roving tablist, Arrow/Home/End keys, selected pill),
 * a wrap toggle button and ToneCopyButton. Code lines render in a horizontal
 * Scroll (plus an inner vertical Scroll when `maxHeight` is set) with line
 * numbers, a diff gutter and accent/success/danger left bars and soft fills
 * for highlighted/added/removed lines; a lightweight tokenizer maps syntax to
 * Tone's Shiki CSS-variable colours. Long blocks can collapse behind a 48pt
 * bottom scrim and a ruled expand/collapse bar.
 */
import {
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type ViewStyle,
} from "nsh";
import { codeBlockLook, toneColor } from "../looks";
import { ToneIcon } from "../icons";
import { ToneButton } from "./button";
import { ToneCopyButton } from "./copy-button";
import {
  inferCodeLanguage,
  tokenizeCodeLines,
  type ToneCodeLanguage,
  type ToneCodeTab,
  type ToneCodeToken,
} from "./code-block-tokens";

export type { ToneCodeLanguage, ToneCodeTab };
export type { ToneCodeToken };
export { inferCodeLanguage, tokenizeCodeLines } from "./code-block-tokens";

export interface ToneCodeBlockProps {
  /** Multi-tab mode: array of code tabs. */
  tabs?: ReadonlyArray<ToneCodeTab>;
  /** Single-snippet shorthand when `tabs` is omitted. */
  code?: string;
  /** Optional header label for single-snippet mode. */
  title?: string;
  /** Syntax language for single-snippet mode (inferred from tab label/content when omitted; `"text"` fallback). */
  language?: ToneCodeLanguage;
  /** 1-based line numbers to highlight with a soft accent gutter bar. */
  highlightLines?: ReadonlyArray<number>;
  /** 1-based line numbers highlighted as inline diff additions (`+`). */
  addedLines?: ReadonlyArray<number>;
  /** 1-based line numbers highlighted as inline diff removals (`−`). */
  removedLines?: ReadonlyArray<number>;
  showLineNumbers?: boolean;
  startingLineNumber?: number;
  /** Enable soft line wrapping initially (default `false`). */
  defaultWrap?: boolean;
  /** Show the wrap toggle in the header (default `true`). */
  showWrapToggle?: boolean;
  /** Show the copy button in the header (default `true`). */
  copyable?: boolean;
  /** Collapse long blocks behind an expand/collapse bar (default `16` visible lines when `true`). */
  collapsible?: boolean;
  /** Maximum lines visible before collapsing (enables the collapse bar when exceeded). */
  maxVisibleLines?: number;
  /** Optional max height for scrolling long snippets (number or numeric px string). */
  maxHeight?: number | string;
  /** Enable syntax highlighting (default `true`). */
  highlight?: boolean;
  locale?: string;
  /** Texts in the code body can be selected and copied (default `true`). */
  selectable?: boolean;
  /** Extra classes on the root surface. */
  class?: string;
  /** Tone-compatible alias for `class`. */
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

function normalizeMaxHeight(value: number | string | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function ToneCodeBlock(props: ToneCodeBlockProps) {
  const look = codeBlockLook({});
  const id = (suffix?: string) =>
    props.testID ? (suffix ? `${props.testID}-${suffix}` : props.testID) : undefined;
  const zh = () => (props.locale ?? "en").toLowerCase().startsWith("zh");

  const resolvedTabs = (): ReadonlyArray<ToneCodeTab> => {
    if (props.tabs && props.tabs.length > 0) return props.tabs;
    if (props.code !== undefined) {
      return [
        {
          id: "snippet",
          label: props.title ?? (props.language ? props.language.toUpperCase() : "CODE"),
          code: props.code,
          language: props.language,
          highlightLines: props.highlightLines,
          addedLines: props.addedLines,
          removedLines: props.removedLines,
        },
      ];
    }
    return [];
  };

  const activeId = signal(resolvedTabs()[0]?.id ?? "");
  const wrapped = signal(props.defaultWrap === true);
  const expanded = signal(false);
  const tabRefs = new Map<string, { focus(): void }>();

  const hasMultipleTabs = () => resolvedTabs().length > 1;
  const currentIdx = () => {
    const tabs = resolvedTabs();
    const idx = tabs.findIndex((tab) => tab.id === activeId());
    return idx >= 0 ? idx : 0;
  };
  const current = (): ToneCodeTab | undefined => {
    const tabs = resolvedTabs();
    return tabs[currentIdx()] ?? tabs[0];
  };
  const currentCode = () => current()?.code ?? "";
  const currentLang = (): ToneCodeLanguage => inferCodeLanguage(current(), props.language);

  const focusTab = (tabId: string) => {
    // Tab state changes rebuild the reactive tab strip; restore focus once mounted.
    setTimeout(() => tabRefs.get(tabId)?.focus(), 0);
  };
  const selectTab = (tab: ToneCodeTab, focus = false) => {
    activeId.set(tab.id);
    expanded.set(false);
    if (focus) focusTab(tab.id);
  };
  const onTabKeyDown = (e: KeyEvent, idx: number) => {
    if (e.isComposing) return;
    const tabs = resolvedTabs();
    const total = tabs.length;
    if (total === 0) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % total;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + total) % total;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = total - 1;
    if (nextIdx === null) return;
    const target = tabs[nextIdx];
    if (!target) return;
    selectTab(target, true);
  };

  const lines = () => currentCode().split("\n");
  const safeStartLine = () => {
    const value = props.startingLineNumber ?? 1;
    return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 1;
  };
  const lineNoWidthPts = () => Math.max(2, String(safeStartLine() + lines().length - 1).length) * 7.2;
  const lineSet = (source?: ReadonlyArray<number>): Set<number> => new Set(source ?? []);
  const highlightSet = () => lineSet(current()?.highlightLines ?? props.highlightLines);
  const addedSet = () => lineSet(current()?.addedLines ?? props.addedLines);
  const removedSet = () => lineSet(current()?.removedLines ?? props.removedLines);
  const hasDiffGutter = () => {
    const added = current()?.addedLines ?? props.addedLines ?? [];
    const removed = current()?.removedLines ?? props.removedLines ?? [];
    return added.length > 0 || removed.length > 0 || currentLang() === "diff";
  };
  const collapseLimit = (): number | null => {
    if (props.maxVisibleLines !== undefined) return Math.max(1, props.maxVisibleLines);
    return props.collapsible ? 16 : null;
  };
  const canCollapse = () => {
    const limit = collapseLimit();
    return limit !== null && lines().length > limit;
  };
  const lineKind = (line: string, lineNo: number): "normal" | "added" | "removed" | "highlighted" => {
    const lang = currentLang();
    const isAdded = addedSet().has(lineNo) || (lang === "diff" && line.startsWith("+") && !line.startsWith("+++"));
    const isRemoved = removedSet().has(lineNo) || (lang === "diff" && line.startsWith("-") && !line.startsWith("---"));
    if (isAdded) return "added";
    if (isRemoved) return "removed";
    if (highlightSet().has(lineNo)) return "highlighted";
    return "normal";
  };

  const tokenLines = (): ToneCodeToken[][] | null => {
    if (props.highlight === false) return null;
    return tokenizeCodeLines(currentCode(), currentLang());
  };

  const renderCodeLine = (line: string, idx: number, tokensForLines: ToneCodeToken[][] | null): JSX.Element => {
    const lineNo = safeStartLine() + idx;
    const kind = lineKind(line, lineNo);
    const showNumbers = props.showLineNumbers !== false;
    const tokens = tokensForLines ? tokensForLines[idx] : null;
    const gutter = hasDiffGutter();
    const content =
      tokens && tokens.length > 0 ? (
        tokens.map((tok) => (
          <Text style={look.tokenStyle(tok.kind)}>{tok.content}</Text>
        ))
      ) : (
        <Text style={look.tokenStyle("plain")}>{line.length > 0 ? line : " "}</Text>
      );
    return (
      <View testID={id(`line-${idx}`)} style={look.lineStyle(kind)}>
        {showNumbers ? (
          <Text testID={id(`lineno-${idx}`)} style={look.lineNumberStyle(kind, lineNoWidthPts())}>
            {String(lineNo)}
          </Text>
        ) : null}
        {gutter ? (
          <Text testID={id(`diff-${idx}`)} style={look.diffGutterStyle(kind)}>
            {kind === "added" ? "+" : kind === "removed" ? "−" : " "}
          </Text>
        ) : null}
        <Text testID={id(`code-${idx}`)} style={look.lineContentStyle(wrapped())}>
          {content}
        </Text>
      </View>
    );
  };

  const renderLines = (from: number, to: number): JSX.Element[] => {
    const allLines = lines();
    const tokensForLines = tokenLines();
    const out: JSX.Element[] = [];
    for (let idx = from; idx < to; idx++) {
      out.push(renderCodeLine(allLines[idx] ?? "", idx, tokensForLines));
    }
    return out;
  };

  const renderBody = () => {
    const allLines = lines();
    const limit = collapseLimit();
    const collapsed = canCollapse() && !expanded();
    const headCount = limit !== null ? Math.min(limit, allLines.length) : allLines.length;
    const maxH = normalizeMaxHeight(props.maxHeight);
    const lineViews = collapsed ? renderLines(0, headCount) : renderLines(0, allLines.length);
    const wrap = wrapped();
    const inner = (
      <Scroll testID={id("scroll")} horizontal style={look.codeScrollStyle(wrap)}>
        <View
          testID={id("code-region")}
          selectable={props.selectable !== false}
          style={look.codeWrapStyle(wrap)}
        >
          {lineViews}
        </View>
      </Scroll>
    );
    return (
      <View testID={id("body")} style={look.bodyOuterStyle}>
        {maxH !== undefined ? (
          <Scroll testID={id("vscroll")} style={look.codeVScrollStyle(maxH)}>
            {inner}
          </Scroll>
        ) : (
          inner
        )}
        {collapsed ? (
          <View testID={id("scrim")} accessibilityElementsHidden style={look.scrimStyle} />
        ) : null}
      </View>
    );
  };

  const toggleCollapse = () => {
    expanded.set(!expanded());
  };

  const wrapButtonStyle = (): ViewStyle => ({});

  return (
    <View
      testID={id()}
      class={props.class ?? props.className}
      accessibilityLabel={undefined}
      style={{ ...look.surfaceStyle, ...(props.style ?? {}) }}
    >
      <View testID={id("header")} style={look.headerStyle}>
        {hasMultipleTabs() ? (
          <View
            testID={id("tabs")}
            role="tablist"
            accessibilityLabel={zh() ? "代码标签页" : "Code tabs"}
            style={look.tabsStyle}
          >
            {resolvedTabs().map((tab, idx) => {
              const active = tab.id === current()?.id;
              return (
                <View
                  testID={id(`tab-${tab.id}`)}
                  role="tab"
                  focusable
                  accessibilityState={{ selected: active }}
                  ref={(nodeRef: unknown) => {
                    if (nodeRef) tabRefs.set(tab.id, nodeRef as { focus(): void });
                    else tabRefs.delete(tab.id);
                  }}
                  onPress={() => selectTab(tab, true)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                  style={look.tabStyle(active)}
                  hoverStyle={look.tabHoverStyle(active)}
                  activeStyle={look.tabActiveStyle}
                  focusVisibleStyle={look.tabFocusVisibleStyle}
                >
                  <Text style={look.tabTextStyle(active)}>{tab.label}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text testID={id("label")} style={look.labelStyle}>
            {current()?.label ?? ""}
          </Text>
        )}
        <View style={look.actionsStyle}>
          {props.showWrapToggle !== false ? (
            <ToneButton
              testID={id("wrap")}
              variant="ghost"
              size="sm"
              selected={wrapped()}
              label={zh() ? "换行" : "Wrap"}
              accessibilityLabel={zh() ? "切换自动换行" : "Toggle line wrap"}
              style={wrapButtonStyle()}
              onPress={() => wrapped.set(!wrapped())}
            />
          ) : null}
          {props.copyable !== false && current() ? (
            <ToneCopyButton
              testID={id("copy")}
              text={currentCode()}
              label={zh() ? "复制" : "Copy"}
              copiedLabel={zh() ? "已复制" : "Copied"}
              variant="ghost"
              size="sm"
            />
          ) : null}
        </View>
      </View>

      {hasMultipleTabs() ? (
        <View
          testID={id("panel")}
          role="tabpanel"
          accessibilityLabel={current()?.label ?? undefined}
        >
          {renderBody()}
        </View>
      ) : (
        renderBody()
      )}

      {canCollapse() ? (
        <View
          testID={id("collapse")}
          role="button"
          focusable
          accessibilityState={{ expanded: expanded() }}
          onPress={toggleCollapse}
          style={look.collapseBarStyle}
          hoverStyle={look.collapseBarHoverStyle}
          activeStyle={look.collapseBarActiveStyle}
          focusVisibleStyle={look.collapseBarFocusVisibleStyle}
        >
          <ToneIcon
            name="chevron-down"
            size={13}
            tint={toneColor("tone-ink-secondary")}
            style={look.collapseIconStyle(expanded())}
          />
          <Text style={look.collapseTextStyle}>
            {expanded()
              ? zh()
                ? "收起代码"
                : "Collapse code"
              : zh()
                ? `展开全部 ${lines().length} 行`
                : `Show all ${lines().length} lines`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default ToneCodeBlock;
