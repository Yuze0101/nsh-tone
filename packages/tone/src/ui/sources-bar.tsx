/**
 * ToneSourcesBar — Tone UI's citation sources disclosure on NSH Views,
 * `nsh/base` Button, ToneIcon and `signal`.
 *
 * A 22pt-radius `surface` panel (1pt `tone-border`) whose full-width header
 * row shows a `file-text` glyph, a tabular `Sources (N)` / `来源 (N)` title,
 * up to three mono domain chips and a `chevron-down` turning 180° on expand.
 * While expanded, a subtle-ruled body holds a wrapped row of source cards:
 * `[N] title` + hover-shifting `arrow-up-right`, mono domain and a two-line
 * clamped muted excerpt; pressing a card calls `onSelectSource`.
 *
 * NSH deviations are documented in `docs-site/src/content/api/sources-bar.*.md`:
 * the BookOpen glyph maps to bundled `file-text`, domain chips are always
 * shown (no `sm` breakpoint hiding), the `sm:grid-cols-2` card grid becomes a
 * wrapped flex row with 200pt flex-basis columns, collapse and chevron motion
 * are a micro CSS transform rotation (instant body swap) rather than
 * `ToneCollapse` + spring, and `className` / `class` / `testID` / `style` are
 * NSH additions.
 */
import { locale as nshLocale, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  formatSourcesBarSourceTitle,
  resolveSourcesBarTitle,
  sourcesBarDomains,
  sourcesBarLook,
  type ToneCitationSource,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";

export {
  formatSourcesBarSourceTitle,
  resolveSourcesBarCopy,
  resolveSourcesBarTitle,
  sourcesBarDomains,
  sourcesBarHasSources,
  sourcesBarLook,
  SOURCES_BAR_ARROW_HOVER_SHIFT,
  SOURCES_BAR_ARROW_SIZE,
  SOURCES_BAR_BODY_PAD,
  SOURCES_BAR_CARD_BASIS,
  SOURCES_BAR_CARD_GAP,
  SOURCES_BAR_CARD_PAD,
  SOURCES_BAR_CHEVRON_SIZE,
  SOURCES_BAR_DOMAIN_GAP,
  SOURCES_BAR_DOMAIN_PAD_X,
  SOURCES_BAR_DOMAIN_PAD_Y,
  SOURCES_BAR_EXCERPT_LINE_RATIO,
  SOURCES_BAR_EXCERPT_MAX_LINES,
  SOURCES_BAR_GRID_GAP,
  SOURCES_BAR_HEADER_GAP,
  SOURCES_BAR_HEADER_PAD_X,
  SOURCES_BAR_HEADER_PAD_Y,
  SOURCES_BAR_ICON_SIZE,
  SOURCES_BAR_LEFT_GAP,
  SOURCES_BAR_MAX_DOMAIN_CHIPS,
  SOURCES_BAR_TOUCH_MIN_HEIGHT,
} from "../looks";
export type {
  SourcesBarLookOptions,
  ToneCitationSource,
  ToneSourcesBarCopy,
} from "../looks";

export interface ToneSourcesBarProps {
  /** Citation sources; an empty list renders nothing. */
  sources: ReadonlyArray<ToneCitationSource>;
  /** Expand the excerpts body at first (default `false`). */
  defaultExpanded?: boolean;
  /** Called when a source card is pressed. */
  onSelectSource?: (source: ToneCitationSource) => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root panel. */
  className?: string;
  /** Extra classes for the root panel (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged over the panel. */
  style?: ViewStyle;
}

/**
 * ToneSourcesBar: collapsible citation sources bar with domain chips and
 * selectable source cards.
 */
export function ToneSourcesBar(props: ToneSourcesBarProps): JSX.Element | null {
  const expanded = signal(props.defaultExpanded ?? false);
  const hoveredCard = signal<string | null>(null);
  const look = sourcesBarLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");

  if (props.sources.length === 0) return null;

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <Button
        testID={base("header")}
        accessibilityLabel={`${resolveSourcesBarTitle(props.sources.length, resolvedLocale())}${
          sourcesBarDomains(props.sources).length > 0
            ? ` ${sourcesBarDomains(props.sources).join(" ")}`
            : ""
        }`}
        expanded={expanded()}
        style={look.headerButtonStyle}
        focusVisibleStyle={look.headerButtonFocusVisibleStyle}
        onPress={() => expanded.set(!expanded())}
      >
        <View testID={base("header-left")} style={look.headerLeftStyle}>
          <View
            testID={base("header-icon")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.bookIconWrapStyle}
          >
            <ToneIcon
              name="file-text"
              size={13}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.bookIconTint}
            />
          </View>
          <Text testID={base("title")} style={look.titleStyle}>
            {resolveSourcesBarTitle(props.sources.length, resolvedLocale())}
          </Text>
          <View testID={base("domains")} style={look.domainsStyle}>
            {sourcesBarDomains(props.sources).map((domain, i) => (
              <Text testID={base(`domain-${i}`)} style={look.domainChipStyle}>
                {domain}
              </Text>
            ))}
          </View>
        </View>
        <View
          testID={base("chevron")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.chevronWrapStyle}
        >
          <View style={look.chevronStyle(expanded())}>
            <ToneIcon
              name="chevron-down"
              size={13}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.chevronTint}
            />
          </View>
        </View>
      </Button>
      {expanded() ? (
        <View testID={base("body")} style={look.bodyStyle}>
          <View testID={base("grid")} style={look.gridStyle}>
            {props.sources.map((source) => {
              const hovered = hoveredCard() === source.id;
              return (
                <Button
                  testID={base(`card-${source.id}`)}
                  accessibilityLabel={`${formatSourcesBarSourceTitle(source)} ${source.domain} ${source.excerpt}`}
                  style={look.cardButtonStyle(hovered)}
                  hoverStyle={look.cardHoverStyle}
                  focusVisibleStyle={look.cardFocusVisibleStyle}
                  onMouseEnter={() => hoveredCard.set(source.id)}
                  onMouseLeave={() => {
                    if (hoveredCard() === source.id) hoveredCard.set(null);
                  }}
                  onPress={() => props.onSelectSource?.(source)}
                >
                  <View testID={base(`card-${source.id}-top`)} style={look.cardTopRowStyle}>
                    <Text testID={base(`card-${source.id}-title`)} style={look.cardTitleStyle}>
                      {formatSourcesBarSourceTitle(source)}
                    </Text>
                    <View
                      testID={base(`card-${source.id}-arrow`)}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      style={look.arrowWrapStyle}
                    >
                      <View style={look.arrowStyle(hovered)}>
                        <ToneIcon
                          name="arrow-up-right"
                          size={12}
                          strokeWidth={TONE_ICON_STROKE}
                          absoluteStrokeWidth
                          tint={look.arrowTint(hovered)}
                        />
                      </View>
                    </View>
                  </View>
                  <Text testID={base(`card-${source.id}-domain`)} style={look.cardDomainStyle}>
                    {source.domain}
                  </Text>
                  <Text testID={base(`card-${source.id}-excerpt`)} style={look.cardExcerptStyle}>
                    {source.excerpt}
                  </Text>
                </Button>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

export const SourcesBar = ToneSourcesBar;
export type SourcesBarProps = ToneSourcesBarProps;
export default ToneSourcesBar;
