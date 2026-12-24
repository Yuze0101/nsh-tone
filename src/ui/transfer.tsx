/**
 * ToneTransfer — Tone UI's dual-pane transfer list on NSH (bucket B: two
 * listboxes of checkbox-indicator option rows around a middle action bar).
 *
 * The root is Tone's card surface (16pt corners, 1pt `tone-border`,
 * `shadowCard`, 45% when disabled) and switches between a vertical stack
 * (source above, actions bar, target below) and a two-column row when its
 * measured width reaches 420pt (Tone's `@[420px]:flex-row` container query;
 * NSH has no container queries, so `onLayout` drives the layout). Each pane
 * has a header toggle (16pt checkbox indicator: checked / indeterminate dash
 * / unchecked; 14pt/500 title and 12pt tabular count), an optional inline
 * search row (32pt recessed field well; label + description filtering), and a
 * `role="listbox"` of `role="option"` rows (`selected` state, 16pt
 * indicator, 14pt/500 label, 12pt description, selected/hover/focus/disabled
 * states, 44pt minimum on touch). The action bar holds two 32pt paper buttons
 * (move checked visible items to the target / back to the source; disabled
 * until a movable item is checked) whose chevrons rotate 90° when stacked.
 * Keyboard: Up/Down (wrap) and Home/End move focus between enabled options;
 * Enter/Space use NSH native press activation; checked items are pruned from
 * their pane's selection when moved. Controlled `value` (target ids) or
 * uncontrolled `defaultValue`, `titles`, `searchable`, `listHeight`,
 * `disabled`, English/Chinese copy, and optional `name` registration with
 * `ToneForm` (the live target id array).
 */
import { Scroll, signal, Text, View, type InputRef, type JSX, type KeyEvent, type ViewStyle } from "nsh";
import { Input } from "nsh/base";
import {
  read,
  toneColor,
  transferLook,
  type Live,
  type TransferOptionState,
} from "../looks";
import { ToneIcon } from "../icons";
import { useToneFormValue } from "./form-context";

export interface ToneTransferItem {
  /** Stable id used for target membership, selection and callbacks. */
  id: string;
  /** Visible row label and search text. */
  label: string;
  /** Supporting line under the label (also searchable). */
  description?: string;
  /** The item cannot be checked or moved. */
  disabled?: boolean;
}

export type ToneTransferTitles = readonly [string, string];

export interface ToneTransferProps {
  /** Every item available to move between the source and target panes. */
  items: ReadonlyArray<ToneTransferItem>;
  /** Controlled ids currently in the target (right / bottom) pane. */
  value?: ReadonlyArray<string>;
  /** Initial target ids when uncontrolled. */
  defaultValue?: ReadonlyArray<string>;
  /** Called with the next target id array whenever items are moved. */
  onChange?: (nextTargetIds: string[]) => void;
  /** Pane titles `[sourceTitle, targetTitle]` (default Available / Selected, or 可选列表 / 已选列表). */
  titles?: ToneTransferTitles;
  /** Show an inline search field in both panes (default true). */
  searchable?: boolean;
  /** Max height of each list body in points (default 220). */
  listHeight?: number;
  /** Disables both panes, search fields, header toggles and action buttons; dims 45%. */
  disabled?: boolean;
  /** Locale for default copy and reader labels (`zh*` → Chinese); default `en`. */
  locale?: Live<string | undefined>;
  /** NSH extension: registers the live target id array with the nearest ToneForm. */
  name?: string;
  /** NSH extension: reader label for the root card (no role added). */
  accessibilityLabel?: string | null;
  "aria-label"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the root card. */
  style?: Live<ViewStyle | undefined>;
  /** Root test ID; pane `-source` / `-target`, header toggle `-source-toggle` / `-target-toggle`, count `-source-count` / `-target-count`, search `-source-search` / `-target-search`, list `-source-list` / `-target-list`, option `-source-item-${id}` / `-target-item-${id}`, actions `-to-target` / `-to-source`. */
  testID?: string;
}

type TransferSide = "source" | "target";

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function filterTransferList(
  list: ReadonlyArray<ToneTransferItem>,
  query: string
): ReadonlyArray<ToneTransferItem> {
  const norm = query.trim().toLowerCase();
  if (!norm) return list;
  return list.filter(
    (item) =>
      item.label.toLowerCase().includes(norm) ||
      (item.description?.toLowerCase().includes(norm) ?? false)
  );
}

/**
 * ToneTransfer: a dual-pane transfer card with search, header select-all
 * toggles, checkbox-indicator rows, a middle action bar, keyboard navigation
 * and controlled/uncontrolled target ids.
 */
export function ToneTransfer(props: ToneTransferProps) {
  const uncontrolled = signal<string[]>([...(props.defaultValue ?? [])]);
  const sourceChecked = signal<string[]>([]);
  const targetChecked = signal<string[]>([]);
  const sourceQuery = signal("");
  const targetQuery = signal("");
  const rootWidth = signal(0);
  const optionRefs = new Map<string, { focus(): void }>();

  const wide = () => rootWidth() >= 420;
  const disabled = () => !!props.disabled;
  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const listHeight = () => {
    const h = props.listHeight ?? 220;
    return typeof h === "number" && Number.isFinite(h) && h > 0 ? h : 220;
  };
  const currentTargetIds = (): string[] =>
    props.value !== undefined ? [...props.value] : [...uncontrolled()];
  const targetSet = () => new Set(currentTargetIds());

  useToneFormValue(props.name, () => currentTargetIds());

  const sourceItems = (): ToneTransferItem[] => {
    const set = targetSet();
    return props.items.filter((item) => !set.has(item.id));
  };
  const targetItems = (): ToneTransferItem[] => {
    const set = targetSet();
    return props.items.filter((item) => set.has(item.id));
  };
  const sourceVisible = (): ReadonlyArray<ToneTransferItem> =>
    filterTransferList(sourceItems(), sourceQuery());
  const targetVisible = (): ReadonlyArray<ToneTransferItem> =>
    filterTransferList(targetItems(), targetQuery());
  const visibleFor = (side: TransferSide): ReadonlyArray<ToneTransferItem> =>
    side === "source" ? sourceVisible() : targetVisible();
  const checkedFor = (side: TransferSide): string[] =>
    side === "source" ? sourceChecked() : targetChecked();
  const setCheckedFor = (side: TransferSide, next: string[]) => {
    if (side === "source") sourceChecked.set(next);
    else targetChecked.set(next);
  };
  const queryFor = (side: TransferSide): string =>
    side === "source" ? sourceQuery() : targetQuery();
  const setQueryFor = (side: TransferSide, value: string) => {
    if (side === "source") sourceQuery.set(value);
    else targetQuery.set(value);
  };
  const sourceTitle = () =>
    props.titles?.[0] ?? (isZh() ? "可选列表" : "Available");
  const targetTitle = () =>
    props.titles?.[1] ?? (isZh() ? "已选列表" : "Selected");

  const look = transferLook({
    wide,
    disabled,
    style: () => read(props.style),
  });

  const focusOption = (side: TransferSide, id: string) => {
    optionRefs.get(`${side}:${id}`)?.focus();
  };

  const commitTarget = (next: string[]) => {
    if (props.value === undefined) uncontrolled.set(next);
    props.onChange?.(next);
  };

  const toggleId = (side: TransferSide, id: string) => {
    if (disabled()) return;
    const current = checkedFor(side);
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    setCheckedFor(side, next);
  };

  const toggleAll = (side: TransferSide, visible: ReadonlyArray<ToneTransferItem>) => {
    if (disabled()) return;
    const selectable = visible.filter((item) => !item.disabled);
    if (selectable.length === 0) return;
    const current = checkedFor(side);
    const allSelected = selectable.every((item) => current.includes(item.id));
    const nextSet = new Set(current);
    for (const item of selectable) {
      if (allSelected) nextSet.delete(item.id);
      else nextSet.add(item.id);
    }
    setCheckedFor(side, Array.from(nextSet));
  };

  const moveToTarget = () => {
    if (disabled()) return;
    const movable = sourceVisible().filter(
      (item) => !item.disabled && sourceChecked().includes(item.id)
    );
    if (movable.length === 0) return;
    const moveIds = new Set(movable.map((item) => item.id));
    const next = [...currentTargetIds()];
    const set = targetSet();
    for (const item of movable) {
      if (!set.has(item.id)) next.push(item.id);
    }
    sourceChecked.set(sourceChecked().filter((id) => !moveIds.has(id)));
    commitTarget(next);
  };

  const moveToSource = () => {
    if (disabled()) return;
    const movable = targetVisible().filter(
      (item) => !item.disabled && targetChecked().includes(item.id)
    );
    if (movable.length === 0) return;
    const moveIds = new Set(movable.map((item) => item.id));
    const next = currentTargetIds().filter((id) => !moveIds.has(id));
    targetChecked.set(targetChecked().filter((id) => !moveIds.has(id)));
    commitTarget(next);
  };

  const canMoveToTarget = () =>
    !disabled() &&
    sourceVisible().some((item) => !item.disabled && sourceChecked().includes(item.id));
  const canMoveToSource = () =>
    !disabled() &&
    targetVisible().some((item) => !item.disabled && targetChecked().includes(item.id));

  const onOptionKeyDown = (
    e: KeyEvent,
    side: TransferSide,
    item: ToneTransferItem,
    visible: ReadonlyArray<ToneTransferItem>
  ) => {
    if (disabled() || e.isComposing) return;
    const enabled = visible.filter((entry) => !entry.disabled);
    if (enabled.length === 0) return;
    const idx = enabled.findIndex((entry) => entry.id === item.id);
    if (idx < 0) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown") nextIdx = (idx + 1) % enabled.length;
    else if (e.key === "ArrowUp") nextIdx = (idx - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = enabled.length - 1;
    if (nextIdx !== null) focusOption(side, enabled[nextIdx]!.id);
  };

  const renderIndicator = (
    state: "checked" | "mixed" | "unchecked",
    indicatorTestID?: string
  ) => (
    <View
      testID={indicatorTestID}
      accessible={false}
      accessibilityElementsHidden
      style={look.indicatorStyle(state !== "unchecked")}
    >
      {state === "checked" ? (
        <ToneIcon name="check" size={11} tint={toneColor("tone-ink-on-accent")} />
      ) : state === "mixed" ? (
        <View style={look.indicatorDashStyle} />
      ) : null}
    </View>
  );

  const titleFor = (side: TransferSide): string =>
    side === "source" ? sourceTitle() : targetTitle();
  const totalCountFor = (side: TransferSide): number =>
    (side === "source" ? sourceItems() : targetItems()).length;
  const selectableFor = (side: TransferSide): ToneTransferItem[] =>
    visibleFor(side).filter((item) => !item.disabled);
  const checkedVisibleCountFor = (side: TransferSide): number => {
    const checked = checkedFor(side);
    return selectableFor(side).filter((item) => checked.includes(item.id)).length;
  };
  const allCheckedFor = (side: TransferSide): boolean => {
    const selectable = selectableFor(side);
    return selectable.length > 0 && checkedVisibleCountFor(side) === selectable.length;
  };
  const someCheckedFor = (side: TransferSide): boolean =>
    checkedVisibleCountFor(side) > 0 && !allCheckedFor(side);
  const toggleDisabledFor = (side: TransferSide): boolean =>
    disabled() || selectableFor(side).length === 0;
  const countTextFor = (side: TransferSide): string =>
    `${checkedVisibleCountFor(side) > 0 ? `${checkedVisibleCountFor(side)} / ` : ""}${totalCountFor(side)}`;
  const filterPlaceholderFor = (): string => (isZh() ? "筛选项目…" : "Filter items…");
  const filterLabelFor = (side: TransferSide): string => {
    const title = titleFor(side);
    return isZh() ? `筛选${title}` : `Filter ${title}`;
  };
  const emptyCopyFor = (): string => (isZh() ? "暂无项目" : "No items");
  const toggleTargetLabel = (): string => (isZh() ? "移入已选列表" : "Move selected to target");
  const toggleSourceLabel = (): string => (isZh() ? "移回可选列表" : "Move selected back to source");

  const renderPane = (side: TransferSide): JSX.Element => {
    const id = (suffix: string) => (props.testID ? `${props.testID}-${side}-${suffix}` : undefined);
    return (
      <View
        testID={props.testID ? `${props.testID}-${side}` : undefined}
        style={look.paneStyle}
      >
        <View testID={id("header")} style={look.headerStyle}>
          <View
            testID={id("toggle")}
            role="button"
            accessibilityLabel={titleFor(side)}
            accessibilityState={{
              pressed: someCheckedFor(side) ? "mixed" : allCheckedFor(side),
              disabled: toggleDisabledFor(side),
            }}
            disabled={toggleDisabledFor(side)}
            onPress={() => toggleAll(side, visibleFor(side))}
            style={look.headerToggleStyle}
            focusVisibleStyle={look.headerToggleFocusVisibleStyle}
            disabledStyle={look.headerToggleDisabledStyle}
          >
            {renderIndicator(
              allCheckedFor(side) ? "checked" : someCheckedFor(side) ? "mixed" : "unchecked",
              id("toggle-indicator")
            )}
            <Text style={look.headerTitleStyle}>{titleFor(side)}</Text>
          </View>
          <Text testID={id("count")} style={look.headerCountStyle}>
            {countTextFor(side)}
          </Text>
        </View>
        {props.searchable !== false ? (
          <View testID={id("search-row")} style={look.searchRowStyle}>
            <View
              testID={id("search-field")}
              style={look.searchFieldStyle}
              focusWithinStyle={look.searchFieldFocusWithinStyle}
            >
              <ToneIcon name="search" size={13} tint={toneColor("tone-ink-muted")} />
              <Input
                testID={id("search")}
                style={look.searchInputStyle()}
                focusStyle={{}}
                disabledStyle={{ opacity: 1 }}
                value={queryFor(side)}
                placeholder={filterPlaceholderFor()}
                accessibilityLabel={filterLabelFor(side)}
                disabled={disabled()}
                onChange={(e) => setQueryFor(side, e.value)}
              />
            </View>
          </View>
        ) : null}
        <View
          testID={id("list")}
          role="listbox"
          accessibilityLabel={titleFor(side)}
          style={look.listViewportStyle(listHeight())}
        >
          <Scroll
            testID={id("scroll")}
            style={look.listScrollStyle(listHeight())}
            contentStyle={look.listContentStyle}
          >
            {visibleFor(side).length === 0 ? (
              <View style={look.emptyStyle(listHeight())}>
                <Text style={look.emptyTextStyle}>{emptyCopyFor()}</Text>
              </View>
            ) : (
              visibleFor(side).map((item) => {
                const isChecked = checkedFor(side).includes(item.id);
                const itemDisabled = disabled() || !!item.disabled;
                const rootDisabled = disabled();
                const state: TransferOptionState = {
                  checked: isChecked,
                  itemDisabled,
                  rootDisabled,
                };
                const sid = safeId(item.id);
                const key = `${side}:${item.id}`;
                return (
                  <View
                    testID={props.testID ? `${props.testID}-${side}-item-${sid}` : undefined}
                    role="option"
                    accessibilityLabel={item.label}
                    accessibilityDescription={item.description ?? undefined}
                    accessibilityState={{ selected: isChecked, disabled: itemDisabled }}
                    disabled={itemDisabled}
                    focusable={!itemDisabled}
                    ref={(nodeRef: unknown) => {
                      if (nodeRef) optionRefs.set(key, nodeRef as { focus(): void });
                      else optionRefs.delete(key);
                    }}
                    onPress={(e) => {
                      const keyboard = e.clickCount === 0;
                      toggleId(side, item.id);
                      if (keyboard) {
                        setTimeout(() => focusOption(side, item.id), 0);
                      }
                    }}
                    onKeyDown={(e) => onOptionKeyDown(e, side, item, visibleFor(side))}
                    style={look.optionStyle(state)}
                    hoverStyle={look.optionHoverStyle(state)}
                    focusVisibleStyle={look.optionFocusVisibleStyle}
                  >
                    {renderIndicator(
                      isChecked ? "checked" : "unchecked",
                      props.testID ? `${props.testID}-${side}-item-${sid}-indicator` : undefined
                    )}
                    <View style={look.optionBodyStyle}>
                      <Text style={look.optionLabelStyle}>{item.label}</Text>
                      {item.description !== undefined ? (
                        <Text style={look.optionDescriptionStyle}>{item.description}</Text>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </Scroll>
        </View>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      accessibilityLabel={props.accessibilityLabel ?? props["aria-label"] ?? undefined}
      style={look.rootStyle}
      onLayout={(e) => {
        if (e.bounds.size.width > 0 && Math.abs(e.bounds.size.width - rootWidth()) > 0.5) {
          rootWidth.set(e.bounds.size.width);
        }
      }}
    >
      {renderPane("source")}
      <View style={look.actionBarStyle}>
        <View
          testID={props.testID ? `${props.testID}-to-target` : undefined}
          role="button"
          accessibilityLabel={toggleTargetLabel()}
          disabled={!canMoveToTarget()}
          onPress={moveToTarget}
          style={look.actionButtonStyle}
          hoverStyle={look.actionHoverStyle}
          activeStyle={look.actionActiveStyle}
          focusVisibleStyle={look.actionFocusVisibleStyle}
          disabledStyle={look.actionDisabledStyle}
        >
          <View testID={props.testID ? `${props.testID}-to-target-icon` : undefined} style={look.actionIconStyle("forward")}>
            <ToneIcon name="chevron-right" size={15} tint={toneColor("tone-ink")} />
          </View>
        </View>
        <View
          testID={props.testID ? `${props.testID}-to-source` : undefined}
          role="button"
          accessibilityLabel={toggleSourceLabel()}
          disabled={!canMoveToSource()}
          onPress={moveToSource}
          style={look.actionButtonStyle}
          hoverStyle={look.actionHoverStyle}
          activeStyle={look.actionActiveStyle}
          focusVisibleStyle={look.actionFocusVisibleStyle}
          disabledStyle={look.actionDisabledStyle}
        >
          <View testID={props.testID ? `${props.testID}-to-source-icon` : undefined} style={look.actionIconStyle("back")}>
            <ToneIcon name="chevron-right" size={15} tint={toneColor("tone-ink")} />
          </View>
        </View>
      </View>
      {renderPane("target")}
    </View>
  );
}

export type TransferItem = ToneTransferItem;
export type TransferProps = ToneTransferProps;
export const Transfer = ToneTransfer;
export default ToneTransfer;
