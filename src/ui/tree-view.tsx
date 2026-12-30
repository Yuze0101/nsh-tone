/**
 * ToneTreeView — Tone UI's tree view for org/taxonomy and IDE file trees.
 *
 * A WAI-ARIA `role="tree"` of `role="treeitem"` rows: each branch row has a
 * 12pt chevron that turns 90° when open and a nested `role="group"` holding
 * its children; leaves reserve the chevron slot for alignment. Supports a
 * controlled or internal selected id, controlled/default expanded ids,
 * optional bottom-up leaf-truth multi-select checkboxes (`checkable` with
 * parent/child cascade, indeterminate branches, disabled subtrees excluded),
 * custom node icons, `renderIcon`, trailing badges, two visual variants
 * (`default` sans, `files` mono folder/file icons), and keyboard navigation
 * (Up/Down/Home/End skipping disabled rows, Right/Left expand/collapse and
 * move to child/parent, Enter/Space expand and select, Space toggles check
 * when checkable, typeahead with a 500ms multi-character buffer).
 */
import { Scroll, signal, Text, View, type JSX, type KeyEvent, type ViewStyle } from "nsh";
import type { AccessibilityState } from "nsh";
import {
  toneColor,
  treeViewLook,
  read,
  type Live,
  type TreeViewVariant,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneCheckbox } from "./checkbox";
import { ToneBadge } from "./badge";

export interface ToneTreeNode {
  /** Stable id used for selection, expansion, checks and callbacks. */
  id: string;
  /** Row label; also typeahead text. */
  label: string;
  /** Optional kind (`"folder" | "file"`); a `"folder"` is a branch even with no children. */
  kind?: "folder" | "file";
  /** Custom leading icon node (overrides `renderIcon` and the files variant icons). */
  icon?: JSX.Element;
  /** Trailing neutral badge text. */
  badge?: string;
  /** Disabled: dimmed 45%, not selectable/expandable/focusable, excluded from cascades. */
  disabled?: boolean;
  /** Child nodes; any children make the node a branch. */
  children?: ReadonlyArray<ToneTreeNode>;
}

export interface ToneTreeViewProps {
  /** Top-level nodes, in order. */
  nodes: ReadonlyArray<ToneTreeNode>;
  /** Selected node id (controlled): update it from `onSelect`. */
  selectedId?: string;
  /** A row was activated by press, Enter or Space (branch rows also toggle open). */
  onSelect?: (id: string) => void;
  /** Visual variant: `"default"` sans tree or `"files"` mono file tree. Auto `"files"` when any node has a `kind`. */
  variant?: TreeViewVariant;
  /** Controlled expanded node ids. */
  expandedIds?: ReadonlyArray<string>;
  /** Initially expanded ids when `expandedIds` is not set. */
  defaultExpanded?: ReadonlyArray<string>;
  /** Expanded ids changed by a press, Enter/Space or Right/Left. */
  onExpandedChange?: (ids: string[]) => void;
  /** Focus the row on pointer presses (default `true`); set `false` for a tree inside a Scroll when desktop focus would reset its scroll offset. */
  focusOnPress?: boolean;
  /** Render multi-select checkboxes with bottom-up leaf-truth state and parent/child cascade. */
  checkable?: boolean;
  /** Controlled checked ids (branch ids are reconciled from enabled leaves). */
  checkedIds?: ReadonlyArray<string>;
  /** Initially checked ids when `checkedIds` is not set. */
  defaultCheckedIds?: ReadonlyArray<string>;
  /** Checked ids changed by a checkbox, Space on a row, or keyboard cascade. */
  onCheckedChange?: (ids: string[]) => void;
  /** Custom icon rendering per node (used when `node.icon` is absent). */
  renderIcon?: (node: ToneTreeNode, state: { isBranch: boolean; isOpen: boolean }) => JSX.Element;
  /** Scroll the rows in a viewport capped at `maxHeight` (default: only when >120 visible rows). */
  virtualize?: boolean;
  /** Viewport max height when scrolling (default `360`). */
  maxHeight?: number;
  /** Accessible name of the tree (default `"File tree"` for files, `"Tree view"` otherwise). */
  accessibilityLabel?: string | null;
  /** Alias of `accessibilityLabel` for Tone parity. */
  ariaLabel?: string | null;
  /** Root id; row `${testID}-row-${id}`, checkbox `${testID}-check-${id}`, group `${testID}-group-${id}`. */
  testID?: string;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
}

type CheckState = "checked" | "indeterminate" | "unchecked";

interface VisibleEntry {
  node: ToneTreeNode;
  parentId: string | null;
  depth: number;
}

function isBranchNode(node: ToneTreeNode): boolean {
  return node.kind === "folder" || Boolean(node.children && node.children.length > 0);
}

/** Enabled leaf ids under `node` (or `node.id` itself when it has no children); disabled subtrees are skipped. */
function collectEnabledLeafIds(node: ToneTreeNode): string[] {
  if (node.disabled) return [];
  if (!node.children || node.children.length === 0) return [node.id];
  const leaves: string[] = [];
  for (const child of node.children) leaves.push(...collectEnabledLeafIds(child));
  return leaves;
}

/** Derives check state strictly from enabled descendant leaves. */
function resolveNodeCheckState(node: ToneTreeNode, checkedSet: Set<string>): CheckState {
  if (!node.children || node.children.length === 0) return checkedSet.has(node.id) ? "checked" : "unchecked";
  const leaves = collectEnabledLeafIds(node);
  if (leaves.length === 0) return checkedSet.has(node.id) ? "checked" : "unchecked";
  let count = 0;
  for (const id of leaves) if (checkedSet.has(id)) count += 1;
  if (count === 0) return "unchecked";
  if (count === leaves.length) return "checked";
  return "indeterminate";
}

/** Reconciles branch ids bottom-up from the enabled leaf set. */
function reconcileCheckedIds(nodes: ReadonlyArray<ToneTreeNode>, leafSet: Set<string>): string[] {
  const next = new Set<string>(leafSet);
  const walk = (list: ReadonlyArray<ToneTreeNode>) => {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        walk(node.children);
        const leaves = collectEnabledLeafIds(node);
        if (leaves.length > 0) {
          if (leaves.every((id) => leafSet.has(id))) next.add(node.id);
          else next.delete(node.id);
        }
      }
    }
  };
  walk(nodes);
  return Array.from(next);
}

/** Expands seeded branch ids into their enabled leaves. */
function expandCheckedLeaves(nodes: ReadonlyArray<ToneTreeNode>, rawSet: Set<string>): Set<string> {
  const leafSet = new Set<string>();
  const walk = (list: ReadonlyArray<ToneTreeNode>, ancestorChecked: boolean) => {
    for (const node of list) {
      const selfChecked = rawSet.has(node.id);
      if (node.children && node.children.length > 0) {
        walk(node.children, ancestorChecked || selfChecked);
      } else if (!node.disabled && (selfChecked || ancestorChecked)) {
        leafSet.add(node.id);
      }
    }
  };
  walk(nodes, false);
  return leafSet;
}

/**
 * ToneTreeView: a Tone-styled tree with expansion, selection, optional
 * multi-select checkboxes, custom icons, badges and keyboard navigation.
 */
export function ToneTreeView(props: ToneTreeViewProps) {
  const internalExpanded = signal<string[]>(props.defaultExpanded ? [...props.defaultExpanded] : []);
  const expandedList = (): ReadonlyArray<string> =>
    props.expandedIds !== undefined ? props.expandedIds : internalExpanded();
  const expandedSet = () => new Set(expandedList());

  const internalChecked = signal<string[]>(props.defaultCheckedIds ? [...props.defaultCheckedIds] : []);
  const checkedList = (): ReadonlyArray<string> =>
    props.checkedIds !== undefined ? props.checkedIds : internalChecked();
  const checkedSet = () => new Set(checkedList());

  const pendingKey = { key: "" };
  const typeahead = { buffer: "", timer: undefined as ReturnType<typeof setTimeout> | undefined };
  const refs = new Map<string, { focus(): void }>();

  const variant = (): TreeViewVariant =>
    props.variant ?? (props.nodes.some((n) => n.kind === "folder" || n.kind === "file") ? "files" : "default");
  const look = treeViewLook({ variant: variant() });
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const visibleEntries = (): VisibleEntry[] => {
    const out: VisibleEntry[] = [];
    const walk = (list: ReadonlyArray<ToneTreeNode>, parentId: string | null, depth: number) => {
      const open = expandedSet();
      for (const node of list) {
        out.push({ node, parentId, depth });
        if (isBranchNode(node) && open.has(node.id) && node.children && node.children.length > 0) {
          walk(node.children, node.id, depth + 1);
        }
      }
    };
    walk(props.nodes, null, 0);
    return out;
  };

  const focusNode = (nodeId: string) => {
    refs.get(nodeId)?.focus();
  };

  // State changes rebuild the reactive row tree; keep the keyboard on the row
  // the user was acting on once the new nodes are mounted.
  const restoreFocus = (nodeId: string) => {
    setTimeout(() => refs.get(nodeId)?.focus(), 0);
  };

  const setExpandedFor = (nodeId: string, open: boolean, keepFocus = true) => {
    const current = expandedList();
    const next = open ? Array.from(new Set([...current, nodeId])) : current.filter((item) => item !== nodeId);
    if (props.expandedIds === undefined) internalExpanded.set(next);
    props.onExpandedChange?.(next);
    if (keepFocus) restoreFocus(nodeId);
  };

  const toggleCheckNode = (node: ToneTreeNode) => {
    if (node.disabled) return;
    const currentList = checkedList();
    const currentSet = checkedSet();
    const targetLeaves = collectEnabledLeafIds(node);
    if (targetLeaves.length === 0) {
      const next = currentSet.has(node.id) ? currentList.filter((item) => item !== node.id) : [...currentList, node.id];
      if (props.checkedIds === undefined) internalChecked.set(next);
      props.onCheckedChange?.(next);
      restoreFocus(node.id);
      return;
    }
    const currentLeafSet = new Set<string>();
    const collectCurrentLeaves = (list: ReadonlyArray<ToneTreeNode>) => {
      for (const n of list) {
        if (n.children && n.children.length > 0) collectCurrentLeaves(n.children);
        else if (!n.disabled && currentSet.has(n.id)) currentLeafSet.add(n.id);
      }
    };
    collectCurrentLeaves(props.nodes);
    const allChecked = targetLeaves.every((leafId) => currentLeafSet.has(leafId));
    if (currentLeafSet.size === 0 && currentSet.has(node.id)) {
      const seeded = expandCheckedLeaves(props.nodes, currentSet);
      for (const leafId of seeded) currentLeafSet.add(leafId);
    }
    const nextLeafSet = new Set(currentLeafSet);
    if (allChecked) for (const leafId of targetLeaves) nextLeafSet.delete(leafId);
    else for (const leafId of targetLeaves) nextLeafSet.add(leafId);
    const next = reconcileCheckedIds(props.nodes, nextLeafSet);
    if (props.checkedIds === undefined) internalChecked.set(next);
    props.onCheckedChange?.(next);
    if (props.checkable) restoreFocus(node.id);
  };

  const activate = (node: ToneTreeNode, isBranch: boolean, isOpen: boolean, keepFocus: boolean) => {
    if (node.disabled) return;
    focusNode(node.id);
    if (isBranch) setExpandedFor(node.id, !isOpen, keepFocus);
    props.onSelect?.(node.id);
    if (keepFocus) restoreFocus(node.id);
  };

  const onRowPress = (node: ToneTreeNode, isBranch: boolean, isOpen: boolean) => {
    const key = pendingKey.key;
    pendingKey.key = "";
    if (key === " " && props.checkable) {
      toggleCheckNode(node);
      return;
    }
    activate(node, isBranch, isOpen, key !== "" || props.focusOnPress !== false);
  };

  const onRowKeyDown = (e: KeyEvent, node: ToneTreeNode, parentId: string | null) => {
    if (e.isComposing) return;
    const entries = visibleEntries();
    const idx = entries.findIndex((entry) => entry.node.id === node.id);
    if (idx < 0) return;
    const isBranch = isBranchNode(node);
    const open = expandedSet().has(node.id);

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const delta = e.key === "ArrowDown" ? 1 : -1;
      let i = idx + delta;
      while (i >= 0 && i < entries.length) {
        if (!entries[i]!.node.disabled) {
          focusNode(entries[i]!.node.id);
          break;
        }
        i += delta;
      }
    } else if (e.key === "Home") {
      const first = entries.find((entry) => !entry.node.disabled);
      if (first) focusNode(first.node.id);
    } else if (e.key === "End") {
      for (let i = entries.length - 1; i >= 0; i -= 1) {
        if (!entries[i]!.node.disabled) {
          focusNode(entries[i]!.node.id);
          break;
        }
      }
    } else if (e.key === "ArrowRight") {
      if (isBranch) {
        if (!open) setExpandedFor(node.id, true);
        else {
          const firstChild = node.children?.find((child) => !child.disabled);
          if (firstChild) focusNode(firstChild.id);
        }
      }
    } else if (e.key === "ArrowLeft") {
      if (isBranch && open) setExpandedFor(node.id, false);
      else if (parentId) {
        const parentEntry = entries.find((entry) => entry.node.id === parentId);
        if (parentEntry && !parentEntry.node.disabled) focusNode(parentId);
      }
    } else if (e.key === " " || e.key === "Enter") {
      // Record the key; the base pressable fires onPress right after and
      // decides: Space toggles the checkbox when checkable, otherwise both
      // keys expand a branch and select the row.
      pendingKey.key = e.key;
    } else if (e.key.length === 1 && !e.modifiers.control && !e.modifiers.alt && !e.modifiers.platform) {
      if (typeahead.timer !== undefined) clearTimeout(typeahead.timer);
      typeahead.buffer += e.key.toLowerCase();
      const query = typeahead.buffer;
      typeahead.timer = setTimeout(() => {
        typeahead.buffer = "";
        typeahead.timer = undefined;
      }, 500);
      const total = entries.length;
      const startOffset = query.length === 1 ? 1 : 0;
      for (let step = startOffset; step < total + startOffset; step += 1) {
        const entry = entries[(idx + step) % total]!;
        if (!entry.node.disabled && entry.node.label.toLowerCase().startsWith(query)) {
          focusNode(entry.node.id);
          break;
        }
      }
    }
  };

  const renderRowInner = (node: ToneTreeNode, depth: number, isBranch: boolean, isOpen: boolean, isSelected: boolean, checkState: CheckState) => (
    <>
      <View style={look.innerStyle}>
        {isBranch ? (
          <View testID={id(`chevron-${node.id}`)} style={look.chevronStyle(isOpen)}>
            <ToneIcon name="chevron-right" size={12} tint={toneColor("tone-ink-faint")} />
          </View>
        ) : (
          <View style={look.leafSpacerStyle} />
        )}
        {props.checkable ? (
          <ToneCheckbox
            testID={id(`check-${node.id}`)}
            checked={checkState === "indeterminate" ? "indeterminate" : checkState === "checked"}
            disabled={node.disabled}
            accessibilityLabel={node.label}
            onCheckedChange={() => toggleCheckNode(node)}
          />
        ) : null}
        {node.icon !== undefined ? (
          <View testID={id(`icon-${node.id}`)} style={look.iconWrapStyle}>{node.icon}</View>
        ) : props.renderIcon ? (
          <View testID={id(`icon-${node.id}`)} style={look.iconWrapStyle}>{props.renderIcon(node, { isBranch, isOpen })}</View>
        ) : variant() === "files" ? (
          <View testID={id(`icon-${node.id}`)} style={look.iconWrapStyle}>
            <ToneIcon
              name={isBranch ? "folder" : "file-text"}
              size={14}
              tint={toneColor("tone-ink-muted")}
            />
          </View>
        ) : null}
        <Text testID={id(`label-${node.id}`)} style={look.labelStyle(isSelected)}>
          {node.label}
        </Text>
      </View>
      {node.badge !== undefined ? (
        <ToneBadge
          testID={id(`badge-${node.id}`)}
          label={node.badge}
          tone="neutral"
          size="sm"
          style={look.badgeStyle}
        />
      ) : null}
    </>
  );

  const renderBranchChildren = (node: ToneTreeNode, depth: number): JSX.Element | null => {
    if (!isBranchNode(node) || !node.children || node.children.length === 0) return null;
    if (!expandedSet().has(node.id)) return null;
    return (
      <View testID={id(`group-${node.id}`)} role="group" style={look.groupStyle}>
        <View style={look.groupLineStyle(depth)} />
        {renderTreeItems(node.children, depth + 1, node.id)}
      </View>
    );
  };

  const renderTreeItems = (list: ReadonlyArray<ToneTreeNode>, depth: number, parentId: string | null): JSX.Element => (
    <>
      {list.map((node) => {
        const isBranch = isBranchNode(node);
        const isOpen = expandedSet().has(node.id);
        const isSelected = props.selectedId === node.id;
        const checkState: CheckState = props.checkable ? resolveNodeCheckState(node, checkedSet()) : "unchecked";
        const disabled = !!node.disabled;
        const state: AccessibilityState = {
          ...(isBranch ? { expanded: isOpen } : {}),
          selected: isSelected,
          disabled,
          ...(props.checkable
            ? { checked: checkState === "indeterminate" ? "mixed" : checkState === "checked" }
            : {}),
        };
        return (
          <View style={{ flexDirection: "column", width: "100%" }}>
            <View
              testID={id(`row-${node.id}`)}
              role="treeitem"
              accessibilityLabel={node.label}
              accessibilityLevel={depth + 1}
              accessibilityState={state}
              disabled={disabled}
              focusable={!disabled}
              ref={(nodeRef: unknown) => {
                if (nodeRef) refs.set(node.id, nodeRef as { focus(): void });
                else refs.delete(node.id);
              }}
              onFocusIn={() => {
                  if (typeahead.timer !== undefined) {
                  clearTimeout(typeahead.timer);
                  typeahead.timer = undefined;
                  typeahead.buffer = "";
                }
              }}
              onKeyDown={(e) => onRowKeyDown(e, node, parentId)}
              onPress={() => onRowPress(node, isBranch, isOpen)}
              class={look.rowClass}
              style={look.rowStyle(depth, isSelected)}
              hoverStyle={disabled ? undefined : look.rowHoverStyle(isSelected)}
              activeStyle={disabled ? undefined : look.rowActiveStyle}
              focusVisibleStyle={look.rowFocusVisibleStyle}
              disabledStyle={look.rowDisabledStyle}
            >
              {renderRowInner(node, depth, isBranch, isOpen, isSelected, checkState)}
            </View>
            {renderBranchChildren(node, depth)}
          </View>
        );
      })}
    </>
  );

  const shouldScroll = () => props.virtualize ?? visibleEntries().length > 120;
  const maxHeight = () => props.maxHeight ?? 360;

  return (
    <View
      testID={props.testID}
      role="tree"
      accessibilityLabel={
        props.accessibilityLabel ?? props.ariaLabel ?? (variant() === "files" ? "File tree" : "Tree view")
      }
      class={props.class}
      style={{ ...look.rootStyle, ...(read(props.style) ?? {}) }}
    >
      {shouldScroll() ? (
        <Scroll
          testID={id("scroll")}
          style={look.scrollStyle(maxHeight())}
          contentStyle={{ gap: 2 }}
        >
          {renderTreeItems(props.nodes, 0, null)}
        </Scroll>
      ) : (
        renderTreeItems(props.nodes, 0, null)
      )}
    </View>
  );
}

export default ToneTreeView;
