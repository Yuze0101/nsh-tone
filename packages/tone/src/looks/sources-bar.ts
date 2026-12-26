/**
 * Sources bar look: Tone UI's citation sources disclosure (a rounded surface
 * panel with a full-width header — book icon, tabular `Sources (N)` title,
 * up to three mono domain chips and a rotating chevron — over an expandable
 * border-top body holding a wrapped grid of source cards; each card shows
 * `[index] title`, a hover-shifting arrow-up-right glyph, the mono domain and
 * a two-line clamped excerpt).
 *
 * Root: `surface` fill, 1pt `tone-border` edge, `radii.xl` (22) corners.
 * Header: full-width row (space-between, centre, 12pt gap, 14×8pt padding,
 * transparent, focus ring, 44pt minimum height on touch pointers) wrapping a
 * shrinking left group (8pt gap) of a 13pt muted `file-text` glyph, a 14pt
 * semibold tabular ink title (`Sources (N)` / `来源 (N)`), and up to three
 * 13pt mono muted domain chips on `subtle` fill (6pt corners, 6×2pt padding,
 * 4pt gaps, single-line ellipsis), plus a 13pt faint `chevron-down` glyph that
 * turns 180° with a micro transform transition when expanded. Body: 1pt
 * `tone-border-subtle` top rule, 12pt padding, wrapped row of source cards
 * (8pt gaps, 200pt flex basis, growing to two columns when room). Card: a
 * column button (4pt gap, `radii.lg` (16) corners, `subtle` fill, 10pt
 * padding, `hover` fill on hover, focus ring) with a space-between top row
 * (14pt semibold tabular ink `[N] title` with single-line ellipsis + 12pt
 * faint `arrow-up-right` that shifts 2pt up-right and turns `tone-ink` while
 * the card is hovered), 13pt mono faint domain, and 14pt/23pt muted excerpt
 * clamped to two lines.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";

/** A citation source rendered by the sources bar (shared with citation chips). */
export interface ToneCitationSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  url?: string;
  excerpt: string;
  confidence?: number;
  publishedAt?: string;
}

/** Localized sources bar copy. */
export interface ToneSourcesBarCopy {
  sources: string;
}

/** Look options. */
export interface SourcesBarLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Maximum domain chips shown in the header (Tone `slice(0, 3)`). */
export const SOURCES_BAR_MAX_DOMAIN_CHIPS = 3;
/** Header horizontal padding (`px-3.5`). */
export const SOURCES_BAR_HEADER_PAD_X = 14;
/** Header vertical padding (`py-2`). */
export const SOURCES_BAR_HEADER_PAD_Y = 8;
/** Header row gap (`gap-3`). */
export const SOURCES_BAR_HEADER_GAP = 12;
/** Gap inside the header left group (`gap-2`). */
export const SOURCES_BAR_LEFT_GAP = 8;
/** Gap between domain chips (`gap-1`). */
export const SOURCES_BAR_DOMAIN_GAP = 4;
/** Domain chip horizontal padding (`px-1.5`). */
export const SOURCES_BAR_DOMAIN_PAD_X = 6;
/** Domain chip vertical padding (`py-0.5`). */
export const SOURCES_BAR_DOMAIN_PAD_Y = 2;
/** Minimum header height on touch pointers (`min-h-[44px]`). */
export const SOURCES_BAR_TOUCH_MIN_HEIGHT = 44;
/** Header book glyph size (`BookOpen size={13}`). */
export const SOURCES_BAR_ICON_SIZE = 13;
/** Header chevron size (`ChevronDown size={13}`). */
export const SOURCES_BAR_CHEVRON_SIZE = 13;
/** Card arrow glyph size (`ArrowUpRight size={12}`). */
export const SOURCES_BAR_ARROW_SIZE = 12;
/** Body padding (`p-3`). */
export const SOURCES_BAR_BODY_PAD = 12;
/** Grid gap between cards (`gap-2`). */
export const SOURCES_BAR_GRID_GAP = 8;
/** Card padding (`p-2.5`). */
export const SOURCES_BAR_CARD_PAD = 10;
/** Gap between card rows (`gap-1`). */
export const SOURCES_BAR_CARD_GAP = 4;
/** Flex basis for the wrapped two-column card grid (NSH replacement for `sm:grid-cols-2`). */
export const SOURCES_BAR_CARD_BASIS = 200;
/** Excerpt line clamp count (`line-clamp-2`). */
export const SOURCES_BAR_EXCERPT_MAX_LINES = 2;
/** Excerpt line height (`leading-relaxed` 1.625 × caption 14 → 23). */
export const SOURCES_BAR_EXCERPT_LINE_RATIO = 1.625;
/** Arrow hover translation in points (`translate-x-0.5 -translate-y-0.5`). */
export const SOURCES_BAR_ARROW_HOVER_SHIFT = 2;

const SOURCES_BAR_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → `来源`, otherwise `Sources`. */
export function resolveSourcesBarCopy(locale?: string): ToneSourcesBarCopy {
  return { sources: isChineseLocale(locale) ? "来源" : "Sources" };
}

/** Header title: `Sources (N)` / `来源 (N)`. */
export function resolveSourcesBarTitle(count: number, locale?: string): string {
  return `${resolveSourcesBarCopy(locale).sources} (${count})`;
}

/** Card heading: `[index] title` (index rendered verbatim). */
export function formatSourcesBarSourceTitle(source: Pick<ToneCitationSource, "index" | "title">): string {
  return `[${source.index}] ${source.title}`;
}

/** Domains shown as header chips: the first three sources in order. */
export function sourcesBarDomains(sources: ReadonlyArray<ToneCitationSource>): string[] {
  return sources.slice(0, SOURCES_BAR_MAX_DOMAIN_CHIPS).map((source) => source.domain);
}

/** Whether the bar renders at all (`sources.length > 0`). */
export function sourcesBarHasSources(sources: ReadonlyArray<ToneCitationSource>): boolean {
  return sources.length > 0;
}

/** Reactive sources bar look. */
export function sourcesBarLook(options: SourcesBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const excerptLine = () => Math.round(caption() * SOURCES_BAR_EXCERPT_LINE_RATIO);
  const radii = () => m().radii;

  return {
    get rootStyle(): ViewStyle {
      return {
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        ...extra(),
      };
    },
    get headerButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: SOURCES_BAR_HEADER_GAP,
        paddingHorizontal: SOURCES_BAR_HEADER_PAD_X,
        paddingVertical: SOURCES_BAR_HEADER_PAD_Y,
        minHeight: axis.pointer ? undefined : SOURCES_BAR_TOUCH_MIN_HEIGHT,
        backgroundColor: toneColor("transparent"),
      };
    },
    get headerButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: SOURCES_BAR_LEFT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get bookIconWrapStyle(): ViewStyle {
      return {
        width: SOURCES_BAR_ICON_SIZE,
        height: SOURCES_BAR_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    get domainsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: SOURCES_BAR_DOMAIN_GAP,
        flexShrink: 1,
        minWidth: 0,
        overflow: "hidden",
      };
    },
    get domainChipStyle(): TextStyle {
      return {
        fontFamily: SOURCES_BAR_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        backgroundColor: toneColor("tone-bg-subtle"),
        borderRadius: radii().sm,
        paddingHorizontal: SOURCES_BAR_DOMAIN_PAD_X,
        paddingVertical: SOURCES_BAR_DOMAIN_PAD_Y,
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get chevronWrapStyle(): ViewStyle {
      return {
        width: SOURCES_BAR_CHEVRON_SIZE,
        height: SOURCES_BAR_CHEVRON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    chevronStyle(expanded: boolean): ViewStyle {
      return {
        width: SOURCES_BAR_CHEVRON_SIZE,
        height: SOURCES_BAR_CHEVRON_SIZE,
        transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
        transformOrigin: "center center",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    get chevronTint(): string {
      return toneColor("tone-ink-faint");
    },
    get bookIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get bodyStyle(): ViewStyle {
      return {
        width: "100%",
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
      };
    },
    get gridStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: SOURCES_BAR_GRID_GAP,
        padding: SOURCES_BAR_BODY_PAD,
        minWidth: 0,
      };
    },
    cardButtonStyle(hovered: boolean): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "flex-start",
        gap: SOURCES_BAR_CARD_GAP,
        borderRadius: radii().lg,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "tone-bg-subtle"),
        padding: SOURCES_BAR_CARD_PAD,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: SOURCES_BAR_CARD_BASIS,
        minWidth: 0,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get cardHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get cardFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get cardTopRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        width: "100%",
        minWidth: 0,
      };
    },
    get cardTitleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get arrowWrapStyle(): ViewStyle {
      return {
        width: SOURCES_BAR_ARROW_SIZE,
        height: SOURCES_BAR_ARROW_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    arrowStyle(hovered: boolean): ViewStyle {
      return {
        width: SOURCES_BAR_ARROW_SIZE,
        height: SOURCES_BAR_ARROW_SIZE,
        transform: hovered
          ? `translate(${SOURCES_BAR_ARROW_HOVER_SHIFT}px, -${SOURCES_BAR_ARROW_HOVER_SHIFT}px)`
          : "translate(0px, 0px)",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    arrowTint(hovered: boolean): string {
      return hovered ? toneColor("tone-ink") : toneColor("tone-ink-faint");
    },
    get cardDomainStyle(): TextStyle {
      return {
        fontFamily: SOURCES_BAR_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get cardExcerptStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: excerptLine(),
        color: toneColor("tone-ink-muted"),
        numberOfLines: SOURCES_BAR_EXCERPT_MAX_LINES,
        textOverflow: "ellipsis",
      };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
