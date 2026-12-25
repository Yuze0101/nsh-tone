/**
 * NSH Tone retained SDK behavior — accessible list reorder.
 *
 * Headless list reorder state machine: keyboard reordering
 * (`Alt+ArrowUp/Down` or `Alt+ArrowLeft/Right`, `Alt+Home/End`), programmatic
 * `move` / `moveUp` / `moveDown`, pointer drag session (`startPointerDrag` →
 * `setPointerOver` → `endPointerDrag`, `cancelDrag`) and polite live-region
 * announcements. Not covered by `nsh/base` as a reusable behavior (NSH's
 * native drag/drop is a primitive; a list's keyboard reorder + announcement is
 * app/behavior level). Retained from `@tone-ui/sdk`, adapted to NSH: no DOM
 * listeners, rect hit-testing or `PointerEvent`; the app/NSH drop target
 * supplies the hovered index (`setPointerOver`) and NSH `KeyEvent` is accepted.
 */

import {
  createToneStore,
  isImeComposingEvent,
  keyModifiers,
  preventKeyDefault,
  type ToneKeyEventLike,
} from "./store.ts";

export type ReorderOrientation = "vertical" | "horizontal";
export type ReorderMethod = "keyboard" | "pointer" | "programmatic";

export interface ReorderItem {
  readonly id: string;
  readonly label?: string;
  readonly disabled?: boolean;
}

export interface ReorderChangeMeta<TItem extends ReorderItem> {
  readonly item: TItem;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly method: ReorderMethod;
  readonly announcement: string;
}

export interface ReorderOptions<TItem extends ReorderItem = ReorderItem> {
  readonly items: readonly TItem[];
  readonly orientation?: ReorderOrientation;
  readonly onReorder?: (items: readonly TItem[], meta: ReorderChangeMeta<TItem>) => void;
}

export interface ReorderState<TItem extends ReorderItem = ReorderItem>
  extends Record<string, unknown> {
  items: readonly TItem[];
  draggingId: string | null;
  overIndex: number | null;
  liveAnnouncement: string;
}

export interface ReorderItemProps {
  readonly index: number;
  readonly dragging: boolean;
  readonly over: boolean;
  readonly disabled: boolean;
  /** NSH single Tab stop hint for the item row. */
  readonly focusable: boolean;
  readonly accessibilityState: {
    readonly disabled: boolean;
    readonly selected: boolean;
  };
  readonly onKeyDown: (event: ToneKeyEventLike) => boolean;
  /** NSH press hook starting the pointer drag session (primary button). */
  readonly onPressDown: () => boolean;
}

export interface ReorderLiveRegionProps {
  readonly role: "status";
  readonly accessibilityLiveRegion: "polite";
  readonly accessibilityLabel: string;
}

export interface ReorderBehavior<TItem extends ReorderItem = ReorderItem> {
  getItems: () => readonly TItem[];
  setItems: (items: readonly TItem[]) => void;
  getDraggingId: () => string | null;
  getOverIndex: () => number | null;
  getLiveAnnouncement: () => string;
  move: (fromIndex: number, toIndex: number, method?: ReorderMethod) => readonly TItem[];
  moveUp: (id: string, method?: ReorderMethod) => readonly TItem[];
  moveDown: (id: string, method?: ReorderMethod) => readonly TItem[];
  handleKeyDown: (id: string, event: ToneKeyEventLike) => boolean;
  startPointerDrag: (id: string, opts?: { readonly button?: number }) => boolean;
  setPointerOver: (index: number | null) => boolean;
  endPointerDrag: () => readonly TItem[];
  cancelDrag: () => void;
  getItemProps: (id: string) => ReorderItemProps;
  getLiveRegionProps: () => ReorderLiveRegionProps;
  subscribe: (listener: (state: ReorderState<TItem>) => void) => () => void;
  destroy: () => void;
}

export function createReorder<TItem extends ReorderItem = ReorderItem>(
  options: ReorderOptions<TItem>
): ReorderBehavior<TItem> {
  const orientation: ReorderOrientation = options.orientation ?? "vertical";

  const store = createToneStore<ReorderState<TItem>>({
    items: [...options.items],
    draggingId: null,
    overIndex: null,
    liveAnnouncement: "",
  });

  let dragOriginIndex: number | null = null;

  function formatAnnouncement(item: TItem, toIndex: number, total: number): string {
    const label = item.label ?? item.id;
    return `Moved ${label} to position ${toIndex + 1} of ${total}.`;
  }

  function move(
    fromIndex: number,
    toIndex: number,
    method: ReorderMethod = "programmatic"
  ): readonly TItem[] {
    const current = store.get().items;
    if (
      fromIndex < 0 ||
      fromIndex >= current.length ||
      toIndex < 0 ||
      toIndex >= current.length ||
      fromIndex === toIndex
    ) {
      return current;
    }

    const moving = current[fromIndex];
    if (!moving || moving.disabled) return current;

    const next = [...current];
    next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moving);

    const announcement = formatAnnouncement(moving, toIndex, next.length);
    store.set({ items: next, liveAnnouncement: announcement });
    options.onReorder?.(next, {
      item: moving,
      fromIndex,
      toIndex,
      method,
      announcement,
    });
    return next;
  }

  function moveByDelta(id: string, delta: -1 | 1, method: ReorderMethod): readonly TItem[] {
    const current = store.get().items;
    const fromIndex = current.findIndex((item) => item.id === id);
    if (fromIndex === -1) return current;
    const targetIndex = fromIndex + delta;
    if (targetIndex < 0 || targetIndex >= current.length) return current;
    return move(fromIndex, targetIndex, method);
  }

  function moveUp(id: string, method: ReorderMethod = "programmatic"): readonly TItem[] {
    return moveByDelta(id, -1, method);
  }

  function moveDown(id: string, method: ReorderMethod = "programmatic"): readonly TItem[] {
    return moveByDelta(id, 1, method);
  }

  function handleKeyDown(id: string, event: ToneKeyEventLike): boolean {
    const { alt, control, meta } = keyModifiers(event);
    if (!alt || control || meta || isImeComposingEvent(event)) return false;

    const current = store.get().items;
    const index = current.findIndex((item) => item.id === id);
    if (index === -1 || current[index]?.disabled) return false;

    const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";

    if (event.key === prevKey) {
      preventKeyDefault(event);
      move(index, Math.max(0, index - 1), "keyboard");
      return true;
    }
    if (event.key === nextKey) {
      preventKeyDefault(event);
      move(index, Math.min(current.length - 1, index + 1), "keyboard");
      return true;
    }
    if (event.key === "Home") {
      preventKeyDefault(event);
      move(index, 0, "keyboard");
      return true;
    }
    if (event.key === "End") {
      preventKeyDefault(event);
      move(index, current.length - 1, "keyboard");
      return true;
    }
    return false;
  }

  function startPointerDrag(id: string, opts?: { readonly button?: number }): boolean {
    if (opts?.button !== undefined && opts.button !== 0) return false;
    const current = store.get().items;
    const fromIndex = current.findIndex((item) => item.id === id);
    if (fromIndex === -1 || current[fromIndex]?.disabled) return false;

    dragOriginIndex = fromIndex;
    const label = current[fromIndex]!.label ?? id;
    store.set({
      draggingId: id,
      overIndex: fromIndex,
      liveAnnouncement: `Picked up ${label} at position ${fromIndex + 1} of ${current.length}.`,
    });
    return true;
  }

  function setPointerOver(index: number | null): boolean {
    const state = store.get();
    if (state.draggingId === null) return false;
    if (
      index !== null &&
      (!Number.isInteger(index) || index < 0 || index >= state.items.length)
    ) {
      return false;
    }
    store.set({ overIndex: index });
    return true;
  }

  function endPointerDrag(): readonly TItem[] {
    const state = store.get();
    const origin = dragOriginIndex;
    const target = state.overIndex;
    dragOriginIndex = null;
    if (state.draggingId === null) return state.items;
    store.set({ draggingId: null, overIndex: null });
    if (origin !== null && target !== null && origin !== target) {
      return move(origin, target, "pointer");
    }
    return store.get().items;
  }

  function cancelDrag(): void {
    const state = store.get();
    dragOriginIndex = null;
    if (!state.draggingId) return;
    const item = state.items.find((entry) => entry.id === state.draggingId);
    store.set({
      draggingId: null,
      overIndex: null,
      liveAnnouncement: `Cancelled reordering ${item?.label ?? state.draggingId}.`,
    });
  }

  function getItemProps(id: string): ReorderItemProps {
    const state = store.get();
    const index = state.items.findIndex((item) => item.id === id);
    const item = index !== -1 ? state.items[index] : undefined;
    const disabled = Boolean(item?.disabled);
    const dragging = state.draggingId === id;
    return {
      index,
      dragging,
      over: state.overIndex === index && state.draggingId !== null,
      disabled,
      focusable: !disabled,
      accessibilityState: { disabled, selected: dragging },
      onKeyDown: (event) => handleKeyDown(id, event),
      onPressDown: () => startPointerDrag(id, { button: 0 }),
    };
  }

  return {
    getItems: () => store.get().items,
    setItems(items) {
      store.set({ items: [...items] });
    },
    getDraggingId: () => store.get().draggingId,
    getOverIndex: () => store.get().overIndex,
    getLiveAnnouncement: () => store.get().liveAnnouncement,
    move,
    moveUp,
    moveDown,
    handleKeyDown,
    startPointerDrag,
    setPointerOver,
    endPointerDrag,
    cancelDrag,
    getItemProps,
    getLiveRegionProps: () => ({
      role: "status",
      accessibilityLiveRegion: "polite",
      accessibilityLabel: store.get().liveAnnouncement,
    }),
    subscribe: (listener) => store.subscribe((next) => listener(next)),
    destroy() {
      dragOriginIndex = null;
      store.destroy();
    },
  };
}
