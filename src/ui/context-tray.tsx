/**
 * ToneContextTray — Tone UI's context-budget tracker and provenance manager
 * on NSH Views, `nsh` Scroll, `nsh/base` Button, ToneSegmentedControl,
 * ToneCheckbox, ToneBadge, ToneButton, ToneIcon and `signal` (bucket B).
 *
 * A `.tone-card` paper (16pt continuous corners, `shadowCard`, clipped) with
 * a ruled header (layers glyph, title, mono budget readout tinted by 68/85%
 * thresholds, an 8pt category proportion bar and a segmented category
 * filter), a 288pt-capped dividing item list (checkbox/bullet, category dot,
 * label with pin and low-priority badge, optional mono detail, share bar and
 * trailing compact tokens + hover-danger remove button) with an inline
 * empty message, and a subtle footer with Prune low-priority and Compact
 * context actions.
 *
 * NSH deviations are documented in `docs-site/src/content/api/context-tray.*.md`:
 * the proportion bar is a row of category segments with width percentages
 * instead of cumulative scaleX layers (no panel transition), the share fill keeps
 * a scaleX transform, segmented option labels inline the muted counts as
 * plain label text (with the category dot as a custom icon node), the compact
 * empty state is an inline centered message (ToneEmptyState is not built
 * yet), host haptics/sound are no-ops, and `className` / `class` / `testID`
 * / `style` are NSH additions.
 */
import { locale as nshLocale, Scroll, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  contextTrayItemSharePct,
  contextTrayLook,
  contextTrayRemoveLabel,
  contextTrayToggleLabel,
  formatCompactTokens,
  formatContextTrayBudget,
  formatContextTrayPruneLabel,
  isContextItemEnabled,
  resolveContextTrayCopy,
  resolveContextTrayFilterOptions,
  resolveContextTraySegments,
  resolveContextTrayTitle,
  resolveContextTrayVisibleItems,
  summarizeContextTray,
  type ToneContextFilter,
  type ToneContextItem,
  type ToneContextItemCategory,
  type ToneContextTrayCopy,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneCheckbox } from "./checkbox";
import { ToneSegmentedControl } from "./segmented-control";

export {
  CONTEXT_TRAY_BAR_HEIGHT,
  CONTEXT_TRAY_BULLET_OFFSET,
  CONTEXT_TRAY_BULLET_SIZE,
  CONTEXT_TRAY_CATEGORIES,
  CONTEXT_TRAY_CHECK_OFFSET,
  CONTEXT_TRAY_DANGER_PCT,
  CONTEXT_TRAY_DETAIL_GAP,
  CONTEXT_TRAY_DISABLED_OPACITY,
  CONTEXT_TRAY_DOT_SIZE,
  CONTEXT_TRAY_EMPTY_PAD_Y,
  CONTEXT_TRAY_FOOTER_GAP,
  CONTEXT_TRAY_FOOTER_PAD_X,
  CONTEXT_TRAY_FOOTER_PAD_Y,
  CONTEXT_TRAY_HEADER_GAP,
  CONTEXT_TRAY_HEADER_PAD_X,
  CONTEXT_TRAY_HEADER_PAD_Y,
  CONTEXT_TRAY_HEADER_ROW_GAP,
  CONTEXT_TRAY_ICON_SIZE,
  CONTEXT_TRAY_LIST_MAX_HEIGHT,
  CONTEXT_TRAY_LIST_PAD_X,
  CONTEXT_TRAY_LIST_PAD_Y,
  CONTEXT_TRAY_PIN_SIZE,
  CONTEXT_TRAY_PIN_WRAP,
  CONTEXT_TRAY_REMOVE_ICON_SIZE,
  CONTEXT_TRAY_REMOVE_RADIUS,
  CONTEXT_TRAY_REMOVE_SIZE,
  CONTEXT_TRAY_ROW_GAP,
  CONTEXT_TRAY_ROW_PAD_X,
  CONTEXT_TRAY_ROW_PAD_Y,
  CONTEXT_TRAY_ROW_RADIUS,
  CONTEXT_TRAY_SHARE_GAP,
  CONTEXT_TRAY_SHARE_HEIGHT,
  CONTEXT_TRAY_SHARE_MIN_PCT,
  CONTEXT_TRAY_SHARE_WIDTH,
  CONTEXT_TRAY_TOKEN_GAP,
  CONTEXT_TRAY_WARNING_PCT,
  contextTrayCategoryColor,
  contextTrayCategoryColorToken,
  contextTrayItemSharePct,
  contextTrayLook,
  contextTrayRemoveLabel,
  contextTrayToggleLabel,
  formatContextTrayBudget,
  formatContextTrayPruneLabel,
  isContextItemEnabled,
  resolveContextCategoryLabel,
  resolveContextTrayBudgetColorToken,
  resolveContextTrayCopy,
  resolveContextTrayFilterOptions,
  resolveContextTraySegments,
  resolveContextTrayTitle,
  resolveContextTrayVisibleItems,
  summarizeContextTray,
} from "../looks";
export type {
  ContextTrayLookOptions,
  ToneContextFilter,
  ToneContextItem,
  ToneContextItemCategory,
  ToneContextPriority,
  ToneContextTrayCopy,
  ToneContextTrayFilterOption,
  ToneContextTraySegment,
  ToneContextTraySummary,
} from "../looks";

export interface ToneContextTrayProps {
  /** Context entries (system / file / history / tool). */
  items: ReadonlyArray<ToneContextItem>;
  /** Model context window capacity in tokens. */
  maxTokens: number;
  /** Header title; defaults to "Context Budget & Sources" / "上下文预算与来源". */
  title?: string;
  /** When set, each row shows a checkbox and toggles via this callback. */
  onToggleItem?: (id: string, enabled: boolean) => void;
  /** When set, non-pinned rows show a trailing remove button calling this. */
  onRemoveItem?: (id: string) => void;
  /** When set, the footer shows the primary "Compact context" button. */
  onCompact?: () => void;
  /** When set, the footer shows the secondary "Prune low-priority" button. */
  onPrune?: () => void;
  /** Primary Compact button shows its loading state. */
  compacting?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root card. */
  className?: string;
  /** Extra classes for the root card (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneContextTray: context budget header with category bar and filter,
 * provenance item list with toggles, share bars and removal, plus compact
 * and prune footer actions.
 */
export function ToneContextTray(props: ToneContextTrayProps): JSX.Element {
  const filter = signal<ToneContextFilter>("all");
  const hoveredItem = signal<string | null>(null);
  const hoveredRemove = signal<string | null>(null);

  const look = contextTrayLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = (): ToneContextTrayCopy => resolveContextTrayCopy(resolvedLocale());
  const summary = () => summarizeContextTray(props.items, props.maxTokens);
  const visible = () => resolveContextTrayVisibleItems(props.items, filter());
  const filterOptions = () => resolveContextTrayFilterOptions(props.items, summary(), resolvedLocale());

  const renderItem = (item: ToneContextItem, idx: number): JSX.Element => {
    const enabled = isContextItemEnabled(item);
    const hovered = hoveredItem() === item.id;
    const removeHovered = hoveredRemove() === item.id;
    const category: ToneContextItemCategory = item.category;
    const sharePct = contextTrayItemSharePct(item.tokens, props.maxTokens);
    return (
      <View
        testID={base(`item-${item.id}`)}
        style={look.itemRowStyle(hovered, enabled, idx === 0)}
        onMouseEnter={() => hoveredItem.set(item.id)}
        onMouseLeave={() => {
          if (hoveredItem() === item.id) hoveredItem.set(null);
        }}
      >
        <View testID={base(`item-${item.id}-left`)} style={look.itemLeftStyle}>
          {props.onToggleItem ? (
            <View testID={base(`check-wrap-${item.id}`)} style={look.checkboxWrapStyle}>
              <ToneCheckbox
                testID={base(`check-${item.id}`)}
                checked={enabled}
                onCheckedChange={(checked) => props.onToggleItem?.(item.id, checked)}
                accessibilityLabel={contextTrayToggleLabel(item.label, enabled, resolvedLocale())}
              />
            </View>
          ) : (
            <View
              testID={base(`bullet-${item.id}`)}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.bulletStyle(category)}
            />
          )}
          <View testID={base(`item-${item.id}-text`)} style={look.itemTextStyle}>
            <View testID={base(`item-${item.id}-title-row`)} style={look.itemTitleRowStyle}>
              <View
                testID={base(`item-${item.id}-dot`)}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.categoryDotStyle(category)}
              />
              <Text testID={base(`item-${item.id}-label`)} style={look.itemLabelStyle(!enabled)}>
                {item.label}
              </Text>
              {item.pinned ? (
                <View
                  testID={base(`pin-${item.id}`)}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={look.pinWrapStyle}
                >
                  <ToneIcon
                    name="pin"
                    size={11}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.pinTint}
                  />
                </View>
              ) : null}
              {item.priority === "low" ? (
                <ToneBadge testID={base(`low-${item.id}`)} tone="neutral" label={copy().low} />
              ) : null}
            </View>
            {item.detail ? (
              <Text testID={base(`item-${item.id}-detail`)} style={look.detailStyle}>
                {item.detail}
              </Text>
            ) : null}
            <View testID={base(`item-${item.id}-share`)} style={look.shareTrackStyle}>
              <View
                testID={base(`item-${item.id}-share-fill`)}
                style={look.shareFillStyle(category, sharePct)}
              />
            </View>
          </View>
        </View>
        <View testID={base(`item-${item.id}-right`)} style={look.itemRightStyle}>
          <Text testID={base(`tokens-${item.id}`)} style={look.tokensStyle}>
            {formatCompactTokens(item.tokens)}
          </Text>
          {props.onRemoveItem && !item.pinned ? (
            <Button
              testID={base(`remove-${item.id}`)}
              accessibilityLabel={contextTrayRemoveLabel(item.label, resolvedLocale())}
              hitSlop={look.removeHitSlop}
              style={look.removeButtonStyle(removeHovered)}
              focusVisibleStyle={look.removeFocusVisibleStyle}
              onMouseEnter={() => hoveredRemove.set(item.id)}
              onMouseLeave={() => {
                if (hoveredRemove() === item.id) hoveredRemove.set(null);
              }}
              onPress={() => props.onRemoveItem?.(item.id)}
            >
              <ToneIcon
                name="trash"
                size={12}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.removeTint(removeHovered)}
              />
            </Button>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("header")} style={look.headerStyle}>
        <View testID={base("header-row")} style={look.headerRowStyle}>
          <View testID={base("header-left")} style={look.headerLeftStyle}>
            <View
              testID={base("icon")}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.iconWrapStyle}
            >
              <ToneIcon
                name="layers"
                size={14}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.iconTint}
              />
            </View>
            <Text testID={base("title")} style={look.titleStyle}>
              {resolveContextTrayTitle(props.title, resolvedLocale())}
            </Text>
          </View>
          <Text testID={base("budget")} style={look.budgetStyle(summary().pct)}>
            {formatContextTrayBudget(summary().activeTokens, props.maxTokens, summary().pct)}
          </Text>
        </View>

        <View
          testID={base("bar")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.barTrackStyle}
        >
          {resolveContextTraySegments(summary(), props.maxTokens).map((segment) => (
            <View
              testID={base(`segment-${segment.category}`)}
              style={{ ...look.segmentStyle(segment.category), width: `${segment.ratio * 100}%` }}
            />
          ))}
        </View>

        <ToneSegmentedControl<ToneContextFilter>
          testID={base("filter")}
          size="sm"
          locale={resolvedLocale()}
          ariaLabel={copy().filterAria}
          value={filter()}
          onChange={(value) => filter.set(value)}
          options={filterOptions().map((option) => ({
            value: option.value,
            label: option.label,
            ...(option.category
              ? { icon: <View style={look.segDotStyleFor(option.category)} /> }
              : {}),
          }))}
        />
      </View>

      <Scroll testID={base("list")} style={look.listStyle}>
        <View testID={base("list-content")} style={{ flexDirection: "column" }}>
          {visible().length === 0 ? (
            <View testID={base("empty")} style={look.emptyWrapStyle}>
              <Text testID={base("empty-text")} style={look.emptyTextStyle}>
                {copy().noItems}
              </Text>
            </View>
          ) : (
            visible().map((item, idx) => renderItem(item, idx))
          )}
        </View>
      </Scroll>

      {props.onCompact || props.onPrune ? (
        <View testID={base("footer")} style={look.footerStyle}>
          {props.onPrune ? (
            <ToneButton
              testID={base("prune")}
              variant="secondary"
              size="sm"
              icon="trash"
              label={formatContextTrayPruneLabel(summary().lowPriorityCount, resolvedLocale())}
              onPress={() => props.onPrune?.()}
            />
          ) : (
            <View testID={base("footer-spacer")} style={look.footerSpacerStyle} />
          )}
          {props.onCompact ? (
            <ToneButton
              testID={base("compact")}
              variant="primary"
              size="sm"
              icon="scissors"
              label={copy().compact}
              loading={!!props.compacting}
              onPress={() => props.onCompact?.()}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export const ContextTray = ToneContextTray;
export type ContextTrayProps = ToneContextTrayProps;
export default ToneContextTray;
