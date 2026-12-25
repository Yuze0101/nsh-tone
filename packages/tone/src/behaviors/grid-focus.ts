/**
 * NSH Tone retained SDK behavior — 2D grid focus navigation.
 *
 * Headless 2D grid roving focus for tables, data grids, color palettes and
 * calendars: ArrowUp/Down/Left/Right, Home/End (row start/end), Ctrl/Meta+Home/End
 * (grid start/end), PageUp/PageDown (column start/end), single tab stop and
 * disabled-cell skipping. Not covered by `nsh/base` as a reusable behavior
 * (calendar/data table/listbox each implement their own keys); retained from
 * `@tone-ui/sdk` as a DOM-free TS utility that returns NSH-view-compatible cell
 * props (`focusable`, `accessibilityState`, `onFocus`, `onKeyDown`).
 */

import {
  createToneStore,
  isImeComposingEvent,
  keyModifiers,
  preventKeyDefault,
  type ToneKeyEventLike,
} from "./store.ts";

export interface GridCoord {
  readonly row: number;
  readonly col: number;
}

export type GridMoveDirection =
  | "up"
  | "down"
  | "left"
  | "right"
  | "row-start"
  | "row-end"
  | "grid-start"
  | "grid-end"
  | "col-start"
  | "col-end";

export interface GridFocusOptions {
  /** Number of rows in the 2D grid. */
  readonly rows: number;
  /** Number of columns in the 2D grid. */
  readonly cols: number;
  /** Initial active cell coordinate (defaults to first enabled cell). */
  readonly initialCoord?: GridCoord | null;
  /** Optional predicate identifying disabled cells to skip. */
  readonly isCellDisabled?: (coord: GridCoord) => boolean;
  /** Wrap around vertically at top/bottom edges (default: false). */
  readonly loopRows?: boolean;
  /** Wrap around horizontally within a row (default: false). */
  readonly loopCols?: boolean;
  /** Wrap horizontal navigation across rows (calendar mode, default: false). */
  readonly wrapRowOnHorizontalEdge?: boolean;
  /** Whether navigation asks to move focus by default (default: true). */
  readonly focusOnMove?: boolean;
  /** Fired whenever the active grid cell changes. */
  readonly onActiveChange?: (coord: GridCoord | null) => void;
  /**
   * NSH focus hook: called when navigation requests focusing `coord` (bind to a
   * `ViewRef` / `TestRef` focus call; NSH core owns the actual platform focus).
   */
  readonly onFocusCoord?: (coord: GridCoord) => void;
}

interface GridFocusStoreState extends Record<string, unknown> {
  activeRow: number;
  activeCol: number;
  hasActive: boolean;
}

export interface GridCellState {
  readonly isActive: boolean;
  readonly isTabStop: boolean;
  readonly disabled: boolean;
}

export interface GridCellProps {
  readonly role: "cell";
  readonly focusable: boolean;
  readonly accessibilityState: {
    readonly disabled: boolean;
    readonly selected: boolean;
  };
  readonly onFocus: () => void;
  readonly onKeyDown: (event: ToneKeyEventLike) => boolean;
}

export interface GridFocusBehavior {
  getActiveCoord: () => GridCoord | null;
  setActiveCoord: (coord: GridCoord | null, opts?: { focus?: boolean }) => GridCoord | null;
  setDimensions: (rows: number, cols: number) => GridCoord | null;
  getDimensions: () => { readonly rows: number; readonly cols: number };
  move: (direction: GridMoveDirection, opts?: { focus?: boolean }) => GridCoord | null;
  handleKeyDown: (event: ToneKeyEventLike, opts?: { focus?: boolean }) => boolean;
  getCellState: (row: number, col: number) => GridCellState;
  getCellProps: (row: number, col: number) => GridCellProps;
  subscribe: (listener: (coord: GridCoord | null) => void) => () => void;
  destroy: () => void;
}

/**
 * Atomic 2D grid focus manager. NSH adaptation: no HTMLElement registry and no
 * DOM dataset/tabindex syncing; focus requests go through `onFocusCoord` and
 * cell props are NSH accessibility props instead of `data-*`/`aria-*` attributes.
 */
export function createGridFocus(options: GridFocusOptions): GridFocusBehavior {
  let rows = Math.max(0, options.rows);
  let cols = Math.max(0, options.cols);
  const loopRows = options.loopRows ?? false;
  const loopCols = options.loopCols ?? false;
  const wrapRowOnHorizontalEdge = options.wrapRowOnHorizontalEdge ?? false;
  const focusOnMove = options.focusOnMove ?? true;

  function isInBounds(row: number, col: number): boolean {
    return row >= 0 && row < rows && col >= 0 && col < cols;
  }

  function isDisabled(row: number, col: number): boolean {
    if (!isInBounds(row, col)) return true;
    return options.isCellDisabled?.({ row, col }) ?? false;
  }

  function findFirstEnabled(): GridCoord | null {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (!isDisabled(r, c)) return { row: r, col: c };
      }
    }
    return null;
  }

  function findLastEnabled(): GridCoord | null {
    for (let r = rows - 1; r >= 0; r -= 1) {
      for (let c = cols - 1; c >= 0; c -= 1) {
        if (!isDisabled(r, c)) return { row: r, col: c };
      }
    }
    return null;
  }

  function resolveInitial(): GridCoord | null {
    if (
      options.initialCoord &&
      isInBounds(options.initialCoord.row, options.initialCoord.col) &&
      !isDisabled(options.initialCoord.row, options.initialCoord.col)
    ) {
      return { row: options.initialCoord.row, col: options.initialCoord.col };
    }
    return findFirstEnabled();
  }

  const initial = resolveInitial();
  const store = createToneStore<GridFocusStoreState>({
    activeRow: initial?.row ?? -1,
    activeCol: initial?.col ?? -1,
    hasActive: initial !== null,
  });

  function readActive(): GridCoord | null {
    const state = store.get();
    return state.hasActive ? { row: state.activeRow, col: state.activeCol } : null;
  }

  function commitActive(next: GridCoord | null, shouldFocus: boolean): GridCoord | null {
    const prev = readActive();
    const changed =
      (prev === null) !== (next === null) ||
      (prev !== null && next !== null && (prev.row !== next.row || prev.col !== next.col));

    if (changed) {
      store.set({
        activeRow: next?.row ?? -1,
        activeCol: next?.col ?? -1,
        hasActive: next !== null,
      });
      options.onActiveChange?.(next);
    }
    if (shouldFocus && next) {
      options.onFocusCoord?.(next);
    }
    return next;
  }

  function stepHorizontal(current: GridCoord, delta: 1 | -1): GridCoord | null {
    if (rows === 0 || cols === 0) return null;

    if (wrapRowOnHorizontalEdge) {
      const total = rows * cols;
      const startLinear = current.row * cols + current.col;
      for (let step = 1; step <= total; step += 1) {
        const raw = startLinear + delta * step;
        if (!loopRows && (raw < 0 || raw >= total)) return current;
        const wrapped = ((raw % total) + total) % total;
        const nextRow = Math.floor(wrapped / cols);
        const nextCol = wrapped % cols;
        if (!isDisabled(nextRow, nextCol)) return { row: nextRow, col: nextCol };
      }
      return current;
    }

    for (let step = 1; step <= cols; step += 1) {
      const rawCol = current.col + delta * step;
      if (!loopCols && (rawCol < 0 || rawCol >= cols)) return current;
      const nextCol = ((rawCol % cols) + cols) % cols;
      if (!isDisabled(current.row, nextCol)) return { row: current.row, col: nextCol };
    }
    return current;
  }

  function stepVertical(current: GridCoord, delta: 1 | -1): GridCoord | null {
    if (rows === 0 || cols === 0) return null;

    for (let step = 1; step <= rows; step += 1) {
      const rawRow = current.row + delta * step;
      if (!loopRows && (rawRow < 0 || rawRow >= rows)) return current;
      const nextRow = ((rawRow % rows) + rows) % rows;
      if (!isDisabled(nextRow, current.col)) return { row: nextRow, col: current.col };
    }
    return current;
  }

  function findInRow(row: number, fromEnd: boolean): GridCoord | null {
    if (row < 0 || row >= rows) return null;
    if (fromEnd) {
      for (let c = cols - 1; c >= 0; c -= 1) {
        if (!isDisabled(row, c)) return { row, col: c };
      }
      return null;
    }
    for (let c = 0; c < cols; c += 1) {
      if (!isDisabled(row, c)) return { row, col: c };
    }
    return null;
  }

  function findInCol(col: number, fromEnd: boolean): GridCoord | null {
    if (col < 0 || col >= cols) return null;
    if (fromEnd) {
      for (let r = rows - 1; r >= 0; r -= 1) {
        if (!isDisabled(r, col)) return { row: r, col };
      }
      return null;
    }
    for (let r = 0; r < rows; r += 1) {
      if (!isDisabled(r, col)) return { row: r, col };
    }
    return null;
  }

  function move(direction: GridMoveDirection, opts?: { focus?: boolean }): GridCoord | null {
    const shouldFocus = opts?.focus ?? focusOnMove;
    const current = readActive() ?? findFirstEnabled();
    if (!current) return commitActive(null, false);

    let next: GridCoord | null = current;
    switch (direction) {
      case "right":
        next = stepHorizontal(current, 1);
        break;
      case "left":
        next = stepHorizontal(current, -1);
        break;
      case "down":
        next = stepVertical(current, 1);
        break;
      case "up":
        next = stepVertical(current, -1);
        break;
      case "row-start":
        next = findInRow(current.row, false) ?? current;
        break;
      case "row-end":
        next = findInRow(current.row, true) ?? current;
        break;
      case "grid-start":
        next = findFirstEnabled() ?? current;
        break;
      case "grid-end":
        next = findLastEnabled() ?? current;
        break;
      case "col-start":
        next = findInCol(current.col, false) ?? current;
        break;
      case "col-end":
        next = findInCol(current.col, true) ?? current;
        break;
    }
    return commitActive(next, shouldFocus);
  }

  function handleKeyDown(event: ToneKeyEventLike, opts?: { focus?: boolean }): boolean {
    if (isImeComposingEvent(event)) return false;
    const shouldFocus = opts?.focus ?? focusOnMove;
    const { control, meta } = keyModifiers(event);
    if (event.key === "ArrowRight") {
      preventKeyDefault(event);
      move("right", { focus: shouldFocus });
      return true;
    }
    if (event.key === "ArrowLeft") {
      preventKeyDefault(event);
      move("left", { focus: shouldFocus });
      return true;
    }
    if (event.key === "ArrowDown") {
      preventKeyDefault(event);
      move("down", { focus: shouldFocus });
      return true;
    }
    if (event.key === "ArrowUp") {
      preventKeyDefault(event);
      move("up", { focus: shouldFocus });
      return true;
    }
    if (event.key === "Home") {
      preventKeyDefault(event);
      move(control || meta ? "grid-start" : "row-start", { focus: shouldFocus });
      return true;
    }
    if (event.key === "End") {
      preventKeyDefault(event);
      move(control || meta ? "grid-end" : "row-end", { focus: shouldFocus });
      return true;
    }
    if (event.key === "PageUp") {
      preventKeyDefault(event);
      move("col-start", { focus: shouldFocus });
      return true;
    }
    if (event.key === "PageDown") {
      preventKeyDefault(event);
      move("col-end", { focus: shouldFocus });
      return true;
    }
    return false;
  }

  function setActiveCoord(coord: GridCoord | null, opts?: { focus?: boolean }): GridCoord | null {
    if (coord === null) return commitActive(null, false);
    if (!isInBounds(coord.row, coord.col) || isDisabled(coord.row, coord.col)) {
      return readActive();
    }
    return commitActive({ row: coord.row, col: coord.col }, opts?.focus ?? false);
  }

  function setDimensions(nextRows: number, nextCols: number): GridCoord | null {
    rows = Math.max(0, Math.floor(nextRows));
    cols = Math.max(0, Math.floor(nextCols));
    const current = readActive();
    if (current && isInBounds(current.row, current.col) && !isDisabled(current.row, current.col)) {
      return current;
    }
    return commitActive(findFirstEnabled(), false);
  }

  function getCellState(row: number, col: number): GridCellState {
    const active = readActive();
    const tabStop = active ?? findFirstEnabled();
    const disabled = isDisabled(row, col);
    return {
      isActive: Boolean(active && !disabled && active.row === row && active.col === col),
      isTabStop: Boolean(tabStop && !disabled && tabStop.row === row && tabStop.col === col),
      disabled,
    };
  }

  function getCellProps(row: number, col: number): GridCellProps {
    const cell = getCellState(row, col);
    return {
      role: "cell",
      focusable: cell.isTabStop,
      accessibilityState: { disabled: cell.disabled, selected: cell.isActive },
      onFocus: () => {
        if (!isDisabled(row, col)) setActiveCoord({ row, col }, { focus: false });
      },
      onKeyDown: (event) => handleKeyDown(event),
    };
  }

  return {
    getActiveCoord: readActive,
    setActiveCoord,
    setDimensions,
    getDimensions: () => ({ rows, cols }),
    move,
    handleKeyDown,
    getCellState,
    getCellProps,
    subscribe(listener) {
      return store.subscribe((next) =>
        listener(next.hasActive ? { row: next.activeRow, col: next.activeCol } : null)
      );
    },
    destroy() {
      store.destroy();
    },
  };
}
