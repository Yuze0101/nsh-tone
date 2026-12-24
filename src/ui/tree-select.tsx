/**
 * ToneTreeSelect — Tone UI's searchable hierarchical single / multi select on
 * NSH signals (bucket B: Tree + Combobox composition, no base tree-select).
 *
 * The trigger is Tone's opaque recessed field surface with a combobox role,
 * single value (optionally the full ancestor path), multi-select chips up to
 * `maxTagCount` plus a `+N` badge, a clear button and a rotating chevron. On
 * desktops a `nsh/base` `Popover` presents the paper dropdown (min 248pt,
 * 16pt corners) with an inline search row that filters and auto-expands
 * matching branches; on touch phones/tablets a `ToneSheet` bottom sheet holds
 * the same tree. Rows are `role="treeitem"` inside a `role="tree"` with
 * levels, expanded/selected/disabled states, branch chevrons (20pt pointer,
 * 40pt touch), selectable=false expand-only branches, disabled subtrees,
 * 16pt checkbox indicators in multiple mode, icons and neutral badges.
 * Keyboard: trigger ArrowDown/ArrowUp opens; rows support Up/Down skipping
 * disabled rows, Home/End, Right to expand or enter the first enabled child,
 * Left to collapse or move to the parent; Enter/Space (native press) selects
 * or toggles; search ArrowDown enters the first enabled row. Controlled or
 * uncontrolled single/multiple value, defaultExpanded/defaultExpandAll,
 * English/Chinese copy, label/description/error framing, and ToneField /
 * ToneFieldset / ToneForm context integration (name registration, errors,
 * disabled/required, control id).
 */
import { Scroll, cleanup, keymap, signal, Text, View, windowSize, platform, type InputRef, type JSX, type KeyEvent, type ViewStyle } from "nsh";
import { Input, Popover, type OpenChangeReason } from "nsh/base";
import {
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  read,
  toneColor,
  treeSelectLook,
  type Live,
  type ToneTreeSelectSize,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
  type ToneFormContextValue,
  type ToneFieldContextValue,
  type ToneFieldsetContextValue,
} from "./form-context";
import { ToneSheet } from "./sheet";

export type { ToneTreeSelectSize };

export interface ToneTreeSelectNode {
  /** Stable value used for selection, expansion and callbacks. */
  value: string;
  /** Visible row label and search text. */
  label: string;
  /** Leading icon: a bundled Tone icon name or a custom element. */
  icon?: ToneIconName | JSX.Element;
  /** Trailing neutral badge text. */
  badge?: string;
  /** Disabled node: dimmed 45%, not selectable, expandable via its chevron. */
  disabled?: boolean;
  /** Set `false` to make a branch expand-only and non-selectable. */
  selectable?: boolean;
  /** Child nodes; any children make the node a branch. */
  children?: ReadonlyArray<ToneTreeSelectNode>;
}

export interface ToneTreeSelectProps {
  /** Hierarchical nodes, in order. */
  nodes: ReadonlyArray<ToneTreeSelectNode>;
  /** Controlled selected value: a string (single) or string array (multiple). */
  value?: string | string[];
  /** Initial value when uncontrolled. */
  defaultValue?: string | string[];
  /** Tone-style change callback: a string in single mode, an array in multiple mode. */
  onChange?: (value: string | string[]) => void;
  /** NSH convenience alias of `onChange` with the same signature. */
  onValueChange?: (value: string | string[]) => void;
  /** Multi-select with chips in the trigger. */
  multiple?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt trigger. */
  size?: ToneTreeSelectSize;
  /** Inline search field in the popup filtering the tree (default true). */
  searchable?: boolean;
  /** Show a clear button while something is selected (default true). */
  clearable?: boolean;
  /** Single mode: show the full ancestor path (`Parent / Child`) in the trigger. */
  showPath?: boolean;
  /** Separator between path labels (default `" / "`). */
  pathSeparator?: string;
  /** Visible chips in multiple mode before collapsing into a `+N` badge (default 2). */
  maxTagCount?: number;
  /** Branch values expanded initially when uncontrolled. */
  defaultExpanded?: ReadonlyArray<string>;
  /** Expand every branch initially. */
  defaultExpandAll?: boolean;
  /** Shown while there is no selection (default "Select item..." / "选择节点..."). */
  placeholder?: string;
  /** Search field placeholder and reader name (default "Search tree..." / "搜索层级节点..."). */
  searchPlaceholder?: string;
  /** Empty / no-match message (default "No matching nodes" / "无匹配节点"). */
  emptyLabel?: string;
  /** Touch presentations (non-desktop platforms) use a bottom sheet (default true). */
  mobileSheet?: boolean;
  /** Title of the bottom sheet (default the placeholder). */
  mobileTitle?: string;
  /** Force the bottom sheet on desktop too. */
  forceMobileSheet?: boolean;
  /** Locale for default copy, reader labels and footer (`zh*` → Chinese); default `en`. */
  locale?: Live<string | undefined>;
  /** `nativeID` of the trigger. */
  id?: string;
  /** Form field name: registers the value with the nearest ToneForm and resolves its error. */
  name?: string;
  disabled?: boolean;
  required?: boolean;
  /** Error message (string) or invalid flag (true); `false` suppresses an inherited form error. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** NSH extension: visible label above the field (hidden inside ToneField). */
  label?: string;
  /** NSH extension: help line under the field (hidden inside ToneField). */
  description?: string;
  /** NSH extension: controlled popup visibility; without it the component owns it. */
  open?: boolean | null;
  /** NSH extension: open at first while uncontrolled. */
  defaultOpen?: boolean;
  /** NSH extension: opened or closed (trigger, outside press, Escape, back or single selection). */
  onOpenChange?: (event: { open: boolean; reason?: OpenChangeReason }) => void;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string | null;
  "aria-labelledby"?: string | null;
  "aria-required"?: boolean | "true" | "false";
  /** Reader name of the trigger (defaults to `label`). */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  "aria-label"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the trigger. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the root wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Root test ID; trigger `-trigger`, value text `-value`, clear `-clear`, search `-search`, search clear `-search-clear`, tree `-tree`, row `-node-${value}`, chevron `-chevron-${value}`, label `-label-${value}`, group `-group-${value}`, footer `-footer`, footer clear `-footer-clear`, error `-error`, sheet `-sheet`. */
  testID?: string;
}

interface TreeSelectFlatInfo {
  node: ToneTreeSelectNode;
  parentValue: string | null;
  pathLabels: string[];
  hasChildren: boolean;
}

interface VisibleEntry {
  node: ToneTreeSelectNode;
  depth: number;
  parentValue: string | null;
}

function safeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function indexNodes(
  nodes: ReadonlyArray<ToneTreeSelectNode>,
  parentValue: string | null = null,
  ancestors: string[] = [],
  map: Map<string, TreeSelectFlatInfo> = new Map()
): Map<string, TreeSelectFlatInfo> {
  for (const node of nodes) {
    const pathLabels = [...ancestors, node.label];
    const hasChildren = Boolean(node.children && node.children.length > 0);
    map.set(node.value, { node, parentValue, pathLabels, hasChildren });
    if (hasChildren && node.children) {
      indexNodes(node.children, node.value, pathLabels, map);
    }
  }
  return map;
}

function filterNodes(
  nodes: ReadonlyArray<ToneTreeSelectNode>,
  queryLower: string
): ToneTreeSelectNode[] {
  if (!queryLower) return [...nodes];
  const out: ToneTreeSelectNode[] = [];
  for (const node of nodes) {
    const selfMatch = node.label.toLowerCase().includes(queryLower);
    const filteredChildren = node.children ? filterNodes(node.children, queryLower) : [];
    if (selfMatch || filteredChildren.length > 0) {
      out.push({
        ...node,
        children: selfMatch ? node.children : filteredChildren,
      });
    }
  }
  return out;
}

function collectParents(nodes: ReadonlyArray<ToneTreeSelectNode>): string[] {
  const ids: string[] = [];
  const walk = (list: ReadonlyArray<ToneTreeSelectNode>) => {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        ids.push(node.value);
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return ids;
}

function normalizeSelected(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  if (Array.isArray(value)) return value.filter((v) => typeof v === "string" && v.length > 0);
  return value === "" ? [] : [value];
}

/**
 * ToneTreeSelect: a searchable hierarchical single/multi select with a
 * recessed trigger, chips, desktop popover or touch sheet, keyboard tree
 * navigation and form-context integration.
 */
export function ToneTreeSelect(props: ToneTreeSelectProps) {
  const form = ToneFormContext() as ToneFormContextValue | null;
  const field = ToneFieldContext() as ToneFieldContextValue | null;
  const fieldset = ToneFieldsetContext() as ToneFieldsetContextValue | null;

  const initialExpanded = () => {
    const ids = props.defaultExpandAll ? collectParents(props.nodes) : (props.defaultExpanded ?? []);
    const record: Record<string, boolean> = {};
    for (const id of ids) record[id] = true;
    return record;
  };
  const expandedMap = signal<Record<string, boolean>>(initialExpanded());
  const uncontrolledValue = signal<string | string[]>(
    props.defaultValue !== undefined
      ? Array.isArray(props.defaultValue)
        ? [...props.defaultValue]
        : props.defaultValue
      : props.multiple
        ? []
        : ""
  );
  const internalOpen = signal(!!props.defaultOpen);
  const query = signal("");
  const composing = signal(false);
  const focusedVal = signal<string | null>(null);
  const hoveredNode = signal<string | null>(null);
  const hoveredChevron = signal<string | null>(null);
  const triggerWidth = signal(0);

  let searchRef: InputRef | undefined;
  let unbindSearchDown: (() => void) | undefined;
  const rowRefs = new Map<string, { focus(): void }>();
  let indexedNodes: ReadonlyArray<ToneTreeSelectNode> | undefined;
  let indexedMap: Map<string, TreeSelectFlatInfo> = new Map();

  const nodeMap = (): Map<string, TreeSelectFlatInfo> => {
    const nodes = props.nodes;
    if (nodes !== indexedNodes) {
      indexedNodes = nodes;
      indexedMap = indexNodes(nodes);
    }
    return indexedMap;
  };

  const isZh = () => (read(props.locale) ?? "en").toLowerCase().startsWith("zh");
  const useSheet = () =>
    !!props.forceMobileSheet || (props.mobileSheet !== false && platform.idiom !== "desktop");
  const multiple = () => !!props.multiple;
  const fieldsetDisabled = () => fieldset?.disabled() ?? false;
  const disabled = () => !!props.disabled || !!field?.disabled() || fieldsetDisabled();
  const required = () => Boolean(props.required ?? field?.required() ?? false);
  const resolvedName = () => props.name ?? field?.name;
  const controlId = () => props.id ?? field?.controlId;

  const activeValue = (): string | string[] =>
    props.value !== undefined ? props.value : uncontrolledValue();
  const selectedValues = (): string[] => normalizeSelected(activeValue());
  const selectedInfos = (): TreeSelectFlatInfo[] => {
    const map = nodeMap();
    return selectedValues()
      .map((v) => map.get(v))
      .filter((info): info is TreeSelectFlatInfo => Boolean(info));
  };

  useToneFormValue(resolvedName(), () =>
    multiple() ? selectedValues() : (selectedValues()[0] ?? "")
  );

  const open = () =>
    props.open !== undefined && props.open !== null ? props.open === true : internalOpen();
  const trimmedQuery = () => query().trim().toLowerCase();
  const filteredNodes = (): ToneTreeSelectNode[] => filterNodes(props.nodes, trimmedQuery());

  const visibleEntries = (): VisibleEntry[] => {
    const out: VisibleEntry[] = [];
    const expanded = expandedMap();
    const searching = trimmedQuery().length > 0;
    const walk = (
      list: ReadonlyArray<ToneTreeSelectNode>,
      depth: number,
      parentValue: string | null
    ) => {
      for (const node of list) {
        out.push({ node, depth, parentValue });
        const isOpen = searching || (expanded[node.value] ?? false);
        if (isOpen && node.children && node.children.length > 0) {
          walk(node.children, depth + 1, node.value);
        }
      }
    };
    walk(filteredNodes(), 0, null);
    return out;
  };

  const tabStopVal = (): string | null => {
    const entries = visibleEntries();
    const focused = focusedVal();
    if (focused && entries.some((e) => e.node.value === focused && !e.node.disabled)) {
      return focused;
    }
    const firstSelected = selectedValues().find((v) =>
      entries.some((e) => e.node.value === v && !e.node.disabled)
    );
    if (firstSelected) return firstSelected;
    return entries.find((e) => !e.node.disabled)?.node.value ?? null;
  };

  const ariaInvalid = () =>
    props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const formError = (): string | null => (resolvedName() ? (form?.errorFor(resolvedName()) ?? null) : null);
  const errorMessage = (): string | undefined => {
    const e = props.error;
    if (typeof e === "string" && e.length > 0) return e;
    if (e === false) return undefined;
    if (field) return field.errorMessage();
    return formError() ?? (typeof e === "string" ? undefined : (e === true ? undefined : undefined));
  };
  const hasError = (): boolean => {
    const e = props.error;
    const explicit = typeof e === "string" ? e.length > 0 : Boolean(e);
    return (
      explicit ||
      Boolean(props.invalid) ||
      Boolean(field?.invalid()) ||
      Boolean(formError()) ||
      ariaInvalid()
    );
  };
  const showInlineError = (): boolean => Boolean(errorMessage() && !field?.errorMessage());

  const placeholderText = () =>
    props.placeholder ?? (isZh() ? "选择节点..." : "Select item...");
  const searchPlaceholderText = () =>
    props.searchPlaceholder ?? (isZh() ? "搜索层级节点..." : "Search tree...");
  const emptyText = () =>
    props.emptyLabel ?? (isZh() ? "无匹配节点" : "No matching nodes");
  const sheetTitle = () => props.mobileTitle ?? placeholderText();
  const displaySingle = () => {
    const first = selectedInfos()[0];
    if (!first) return placeholderText();
    return props.showPath
      ? first.pathLabels.join(props.pathSeparator ?? " / ")
      : first.node.label;
  };
  const accessibilityValueText = () => {
    const infos = selectedInfos();
    if (infos.length === 0) return "";
    return multiple()
      ? infos.map((info) => info.node.label).join(", ")
      : props.showPath
        ? infos[0]!.pathLabels.join(props.pathSeparator ?? " / ")
        : infos[0]!.node.label;
  };

  const look = treeSelectLook({
    size: () => props.size,
    open,
    invalid: hasError,
    disabled,
    multiple,
    style: () => read(props.wrapperStyle),
  });

  const unbindSearchNav = () => {
    if (unbindSearchDown) {
      unbindSearchDown();
      unbindSearchDown = undefined;
    }
  };
  const bindSearchNav = () => {
    if (unbindSearchDown) return;
    // A focused native Input keeps arrow keys; bind Down for the focus through
    // the keymap while the search field is focused so it enters the tree.
    unbindSearchDown = keymap.bind(
      "down",
      () => {
        if (composing()) return;
        const first = visibleEntries().find((entry) => !entry.node.disabled);
        if (first) focusRow(first.node.value);
      },
      { when: "always", forFocus: true }
    );
  };
  cleanup(unbindSearchNav);

  const focusRow = (value: string) => {
    unbindSearchNav();
    focusedVal.set(value);
    rowRefs.get(value)?.focus();
    restoreFocus(value);
  };
  const restoreFocus = (value: string) => {
    setTimeout(() => {
      rowRefs.get(value)?.focus();
    }, 0);
  };

  const requestOpen = (next: boolean, reason: OpenChangeReason = "triggerPress") => {
    if (props.open === undefined || props.open === null) internalOpen.set(next);
    if (!next) {
      query.set("");
      hoveredNode.set(null);
      hoveredChevron.set(null);
      focusedVal.set(null);
      unbindSearchNav();
    }
    props.onOpenChange?.({ open: next, reason });
  };

  const handleOpen = () => {
    const target = tabStopVal();
    if (props.searchable !== false) {
      bindSearchNav();
      setTimeout(() => {
        searchRef?.focus();
      }, 0);
    } else if (target) {
      focusedVal.set(target);
      setTimeout(() => {
        rowRefs.get(target)?.focus();
      }, 0);
    }
  };

  const emitNext = (next: string | string[]) => {
    if (props.value === undefined) uncontrolledValue.set(next);
    props.onChange?.(next);
    props.onValueChange?.(next);
  };

  const toggleExpand = (value: string) => {
    const current = expandedMap();
    expandedMap.set({ ...current, [value]: !current[value] });
  };

  const selectNode = (node: ToneTreeSelectNode) => {
    if (disabled() || node.disabled) return;
    const hasKids = Boolean(node.children && node.children.length > 0);
    if (node.selectable === false) {
      if (hasKids) {
        toggleExpand(node.value);
        restoreFocus(node.value);
      }
      return;
    }
    if (multiple()) {
      const current = selectedValues();
      const next = current.includes(node.value)
        ? current.filter((v) => v !== node.value)
        : [...current, node.value];
      emitNext(next);
      restoreFocus(node.value);
    } else {
      emitNext(node.value);
      requestOpen(false, "select");
    }
  };

  const clearSelection = () => {
    if (disabled()) return;
    emitNext(multiple() ? [] : "");
  };

  const onRowKeyDown = (
    e: KeyEvent,
    node: ToneTreeSelectNode,
    parentValue: string | null
  ) => {
    if (e.isComposing) return;
    const entries = visibleEntries();
    const idx = entries.findIndex((entry) => entry.node.value === node.value);
    if (idx < 0) return;
    const hasKids = Boolean(node.children && node.children.length > 0);
    const isExpanded = trimmedQuery().length > 0 || (expandedMap()[node.value] ?? false);

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const delta = e.key === "ArrowDown" ? 1 : -1;
      let i = idx + delta;
      while (i >= 0 && i < entries.length) {
        if (!entries[i]!.node.disabled) {
          focusRow(entries[i]!.node.value);
          break;
        }
        i += delta;
      }
    } else if (e.key === "Home") {
      const first = entries.find((entry) => !entry.node.disabled);
      if (first) focusRow(first.node.value);
    } else if (e.key === "End") {
      for (let i = entries.length - 1; i >= 0; i -= 1) {
        if (!entries[i]!.node.disabled) {
          focusRow(entries[i]!.node.value);
          break;
        }
      }
    } else if (e.key === "ArrowRight" && hasKids) {
      if (!isExpanded) {
        expandedMap.set({ ...expandedMap(), [node.value]: true });
        restoreFocus(node.value);
      } else {
        const firstChild = node.children?.find((child) => !child.disabled);
        if (firstChild) focusRow(firstChild.value);
      }
    } else if (e.key === "ArrowLeft") {
      if (hasKids && isExpanded && trimmedQuery().length === 0) {
        expandedMap.set({ ...expandedMap(), [node.value]: false });
        restoreFocus(node.value);
      } else if (parentValue) {
        const parentEntry = entries.find((entry) => entry.node.value === parentValue);
        if (parentEntry && !parentEntry.node.disabled) focusRow(parentValue);
      }
    }
  };

  const onSearchKeyDown = (e: KeyEvent) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown") {
      const first = visibleEntries().find((entry) => !entry.node.disabled);
      if (first) focusRow(first.node.value);
    }
  };

  const renderMark = (checked: boolean, sid: string) => (
    <View
      testID={props.testID ? `${props.testID}-mark-${sid}` : undefined}
      accessible={false}
      accessibilityElementsHidden
      style={look.indicatorStyle(checked)}
    >
      {checked ? <ToneIcon name="check" size={11} tint={toneColor("tone-ink-on-accent")} /> : null}
    </View>
  );

  const renderChip = (info: TreeSelectFlatInfo) => {
    const removeLabel = isZh() ? `移除 ${info.node.label}` : `Remove ${info.node.label}`;
    const sid = safeId(info.node.value);
    return (
      <View testID={props.testID ? `${props.testID}-chip-${sid}` : undefined} style={look.chipStyle}>
        <Text style={look.chipTextStyle}>{info.node.label}</Text>
        <View
          testID={props.testID ? `${props.testID}-chip-${sid}-remove` : undefined}
          role="button"
          accessibilityLabel={removeLabel}
          disabled={disabled()}
          onPress={() => selectNode(info.node)}
          hitSlop={look.chipRemoveHitSlop}
          style={look.chipRemoveStyle}
          focusVisibleStyle={look.chipRemoveFocusVisibleStyle}
          disabledStyle={look.chipRemoveDisabledStyle}
        >
          <ToneIcon name="x" size={10} tint={toneColor("tone-ink-muted")} />
        </View>
      </View>
    );
  };

  const renderNodes = (
    list: ReadonlyArray<ToneTreeSelectNode>,
    depth: number,
    parentValue: string | null,
    touch: boolean
  ): JSX.Element => (
    <>
      {list.map((node) => {
        const hasKids = Boolean(node.children && node.children.length > 0);
        const searching = trimmedQuery().length > 0;
        const isExpanded = searching || (expandedMap()[node.value] ?? false);
        const isSelected = selectedValues().includes(node.value);
        const isBranchOnly = node.selectable === false;
        const isTabStop = !node.disabled && node.value === tabStopVal();
        const hovered = hoveredNode() === node.value;
        const chevronHot = hoveredChevron() === node.value;
        const sid = safeId(node.value);
        const state = {
          ...(hasKids ? { expanded: isExpanded } : {}),
          ...(isBranchOnly ? {} : { selected: isSelected }),
          disabled: !!node.disabled,
        };
        return (
          <View style={{ flexDirection: "column", width: "100%" }}>
            <View
              testID={props.testID ? `${props.testID}-node-${sid}` : undefined}
              role="treeitem"
              accessibilityLabel={node.label}
              accessibilityLevel={depth + 1}
              accessibilityState={state}
              focusable={isTabStop}
              ref={(nodeRef: unknown) => {
                if (nodeRef) rowRefs.set(node.value, nodeRef as { focus(): void });
                else rowRefs.delete(node.value);
              }}
              onFocus={() => {
                if (focusedVal() !== node.value) {
                  focusedVal.set(node.value);
                  restoreFocus(node.value);
                }
              }}
              onKeyDown={(e) => onRowKeyDown(e, node, parentValue)}
              onPress={() => {
                if (node.disabled) return;
                focusedVal.set(node.value);
                focusRow(node.value);
                selectNode(node);
              }}
              onMouseEnter={() => hoveredNode.set(node.value)}
              onMouseLeave={() => {
                if (hoveredNode() === node.value) hoveredNode.set(null);
              }}
              focusVisibleStyle={look.rowFocusVisibleStyle}
              style={look.rowStyle(depth, isSelected, !!node.disabled, hovered, touch)}
            >
              {hasKids ? (
                <View
                  testID={props.testID ? `${props.testID}-chevron-${sid}` : undefined}
                  focusable={false}
                  accessibilityElementsHidden
                  onPress={() => {
                    toggleExpand(node.value);
                    restoreFocus(node.value);
                  }}
                  onMouseEnter={() => hoveredChevron.set(node.value)}
                  onMouseLeave={() => {
                    if (hoveredChevron() === node.value) hoveredChevron.set(null);
                  }}
                  style={look.chevronSlotStyle(touch, chevronHot)}
                >
                  <View style={look.rowChevronStyle(isExpanded)}>
                    <ToneIcon
                      name="chevron-right"
                      size={13}
                      tint={toneColor(chevronHot ? "tone-ink" : "tone-ink-faint")}
                    />
                  </View>
                </View>
              ) : (
                <View style={look.leafSpacerStyle(touch)} />
              )}
              <View style={look.contentStyle(touch)}>
                <View style={look.contentMainStyle}>
                  {multiple() && !isBranchOnly ? renderMark(isSelected, sid) : null}
                  {node.icon !== undefined ? (
                    typeof node.icon === "string" ? (
                      <ToneIcon
                        name={node.icon as ToneIconName}
                        size={14}
                        tint={toneColor("tone-ink-muted")}
                      />
                    ) : (
                      <View style={look.iconWrapStyle}>{node.icon}</View>
                    )
                  ) : null}
                  <Text
                    testID={props.testID ? `${props.testID}-label-${sid}` : undefined}
                    style={look.nodeLabelStyle(isSelected, hovered, touch)}
                  >
                    {node.label}
                  </Text>
                </View>
                {node.badge !== undefined || (!multiple() && isSelected) ? (
                  <View style={look.rowTrailingStyle}>
                    {node.badge !== undefined ? (
                      <View style={look.badgeStyle}>
                        <Text style={look.badgeTextStyle}>{node.badge}</Text>
                      </View>
                    ) : null}
                    {!multiple() && isSelected ? (
                      <ToneIcon name="check" size={13} tint={toneColor("tone-ink")} />
                    ) : null}
                  </View>
                ) : null}
              </View>
            </View>
            {hasKids && isExpanded && node.children ? (
              <View
                testID={props.testID ? `${props.testID}-group-${sid}` : undefined}
                role="group"
                style={look.treeListStyle}
              >
                {renderNodes(node.children, depth + 1, node.value, touch)}
              </View>
            ) : null}
          </View>
        );
      })}
    </>
  );

  const treeContent = (touch: boolean): JSX.Element => {
    const maxHeight = touch
      ? Math.max(220, Math.min(480, Math.round(windowSize().height * 0.48)))
      : 240;
    return (
      <View testID={props.testID ? `${props.testID}-content` : undefined} style={look.popupBodyStyle}>
        {props.searchable !== false ? (
          <View
            testID={props.testID ? `${props.testID}-search-row` : undefined}
            style={look.searchRowStyle()}
            focusWithinStyle={look.searchRowFocusWithinStyle()}
          >
            <ToneIcon name="search" size={13} tint={toneColor("tone-ink-faint")} />
            <Input
              ref={(node: InputRef) => {
                searchRef = node;
              }}
              testID={props.testID ? `${props.testID}-search` : undefined}
              style={look.searchInputStyle()}
              focusStyle={{}}
              disabledStyle={{ opacity: 1 }}
              value={query()}
              placeholder={searchPlaceholderText()}
              accessibilityLabel={searchPlaceholderText()}
              onChange={(e) => query.set(e.value)}
              onCompositionChange={(e) => composing.set(e.composing)}
              onFocus={bindSearchNav}
              onBlur={unbindSearchNav}
              onKeyDown={(e) => onSearchKeyDown(e)}
            />
            {query() ? (
              <View
                testID={props.testID ? `${props.testID}-search-clear` : undefined}
                role="button"
                accessibilityLabel={isZh() ? "清空搜索" : "Clear search"}
                onPress={() => {
                  query.set("");
                  setTimeout(() => {
                    searchRef?.focus();
                  }, 0);
                }}
                style={look.searchClearStyle}
                hoverStyle={look.searchClearHoverStyle}
                focusVisibleStyle={look.searchClearFocusVisibleStyle}
              >
                <ToneIcon name="x" size={11} tint={toneColor("tone-ink-faint")} />
              </View>
            ) : null}
          </View>
        ) : null}
        <View style={look.treeViewportStyle}>
          <View
            testID={props.testID ? `${props.testID}-tree` : undefined}
            role="tree"
            style={{ minWidth: 0 }}
          >
            <Scroll
              testID={props.testID ? `${props.testID}-tree-scroll` : undefined}
              style={look.treeScrollStyle(maxHeight)}
              contentStyle={look.treeListStyle}
            >
              {filteredNodes().length === 0 ? (
                <View style={look.emptyStyle}>
                  <Text style={look.emptyTextStyle}>{emptyText()}</Text>
                </View>
              ) : (
                renderNodes(filteredNodes(), 0, null, touch)
              )}
            </Scroll>
          </View>
        </View>
        {multiple() && selectedInfos().length > 0 ? (
          <View testID={props.testID ? `${props.testID}-footer` : undefined} style={look.footerStyle}>
            <Text style={look.footerCountStyle}>
              {isZh()
                ? `已选 ${selectedInfos().length} 项`
                : `${selectedInfos().length} selected`}
            </Text>
            <View
              testID={props.testID ? `${props.testID}-footer-clear` : undefined}
              role="button"
              accessibilityLabel={isZh() ? "清除" : "Clear"}
              onPress={clearSelection}
              style={look.footerClearStyle}
              hoverStyle={look.footerClearHoverStyle}
              focusVisibleStyle={look.footerClearFocusVisibleStyle}
            >
              <Text style={look.footerClearTextStyle}>{isZh() ? "清除" : "Clear"}</Text>
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  const toggleTrigger = () => {
    if (disabled()) return;
    requestOpen(!open(), "triggerPress");
  };

  const trigger = (
    <View
      testID={props.testID ? `${props.testID}-trigger` : undefined}
      nativeID={controlId()}
      role="combobox"
      accessibilityLabel={
        props.accessibilityLabel ?? props["aria-label"] ?? props.label ?? undefined
      }
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={
        errorMessage() ??
        props.description ??
        field?.description() ??
        props["aria-describedby"] ??
        undefined
      }
      accessibilityValue={{ text: accessibilityValueText() }}
      accessibilityState={{
        expanded: open(),
        disabled: disabled(),
        invalid: hasError(),
        hasPopup: true,
      }}
      focusable={!disabled()}
      disabled={disabled()}
      onPress={useSheet() ? toggleTrigger : undefined}
      onKeyDown={(e) => {
        if (disabled() || e.isComposing) return;
        if (!open() && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          requestOpen(true, "triggerPress");
        }
      }}
      style={{ ...look.triggerStyle, ...(read(props.style) ?? {}) }}
      hoverStyle={look.triggerHoverStyle}
      focusStyle={look.triggerFocusStyle}
      focusVisibleStyle={look.triggerFocusStyle}
    >
      <View style={look.triggerContentStyle}>
        {multiple()
          ? selectedInfos()
              .slice(0, Math.max(0, props.maxTagCount ?? 2))
              .map((info) => renderChip(info))
          : null}
        {multiple() &&
        selectedInfos().length > Math.max(0, props.maxTagCount ?? 2) ? (
          <View style={look.overflowBadgeStyle}>
            <Text style={look.overflowBadgeTextStyle}>
              {`+${selectedInfos().length - Math.max(0, props.maxTagCount ?? 2)}`}
            </Text>
          </View>
        ) : null}
        {!multiple() || selectedInfos().length === 0 ? (
          <Text
            testID={props.testID && !multiple() ? `${props.testID}-value` : undefined}
            style={look.valueTextStyle(selectedInfos().length === 0)}
          >
            {displaySingle()}
          </Text>
        ) : null}
      </View>
      <View style={look.trailingStyle}>
        {props.clearable !== false && selectedInfos().length > 0 && !disabled() ? (
          <View
            testID={props.testID ? `${props.testID}-clear` : undefined}
            role="button"
            accessibilityLabel={isZh() ? "清除选择" : "Clear selection"}
            onPress={clearSelection}
            hitSlop={look.clearHitSlop}
            style={look.clearButtonStyle}
            hoverStyle={look.clearHoverStyle}
            focusVisibleStyle={look.clearFocusVisibleStyle}
          >
            <ToneIcon name="x" size={11} tint={toneColor("tone-ink-faint")} />
          </View>
        ) : null}
        <View style={look.triggerChevronStyle(open())}>
          <ToneIcon
            name="chevron-down"
            size={14}
            tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
          />
        </View>
      </View>
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      style={look.rootStyle}
      onLayout={(e) => {
        if (e.bounds.size.width > 0 && Math.abs(e.bounds.size.width - triggerWidth()) > 0.5) {
          triggerWidth.set(e.bounds.size.width);
        }
      }}
    >
      {props.label !== undefined && !field ? (
        <Text style={fieldLabelStyle()}>
          {required() ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      {useSheet() ? (
        <>
          {trigger}
          <ToneSheet
            testID={props.testID ? `${props.testID}-sheet` : undefined}
            open={open() && !disabled()}
            side="bottom"
            title={sheetTitle()}
            onOpenChange={(e) => requestOpen(e.open, e.reason)}
            onOpen={handleOpen}
          >
            {treeContent(true)}
          </ToneSheet>
        </>
      ) : (
        <Popover
          open={open() && !disabled()}
          trigger={trigger}
          placement="bottom"
          align="start"
          offset={6}
          margin={8}
          popupStyle={look.popupStyle(triggerWidth())}
          popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
          popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
          onOpenChange={(e) => requestOpen(e.open, e.reason)}
          onOpen={handleOpen}
        >
          {treeContent(false)}
        </Popover>
      )}
      {showInlineError() ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description !== undefined && !field ? (
        <Text style={fieldDescriptionStyle()}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export type TreeSelectNode = ToneTreeSelectNode;
export type TreeSelectProps = ToneTreeSelectProps;
export const TreeSelect = ToneTreeSelect;
export default ToneTreeSelect;
