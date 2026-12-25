/**
 * Minimal dependency-free reactive store and key-event helpers for the NSH
 * Tone retained SDK behaviors (`nsh-tone/behaviors`).
 *
 * Zero DOM: runs identically in Node/Bun tests and QuickJS inside NSH. Key
 * events accept both NSH `KeyEvent` (the `modifiers` object) and DOM-style
 * `{ altKey, ctrlKey, metaKey, shiftKey }` fields.
 */

export type ToneStoreListener<TState> = (next: TState, prev: TState) => void;

export interface ToneStore<TState extends Record<string, unknown>> {
  readonly get: () => TState;
  readonly set: (
    patch: Partial<TState> | ((prev: TState) => Partial<TState> | TState)
  ) => TState;
  readonly subscribe: (listener: ToneStoreListener<TState>) => () => void;
  readonly destroy: () => void;
}

/** Minimal focus handle accepted by focus-recovery (e.g. an NSH ViewRef adapter). */
export interface ToneFocusTarget {
  readonly focus: () => void;
  /** Optional availability check (disabled/hidden/reactive removal); default true. */
  readonly isEnabled?: () => boolean;
}

/** Structural key event accepted by grid/reorder behaviors (NSH or DOM shaped). */
export interface ToneKeyEventLike {
  readonly key: string;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly modifiers?: {
    readonly alt?: boolean;
    readonly control?: boolean;
    readonly meta?: boolean;
    readonly shift?: boolean;
  };
  readonly preventDefault?: () => void;
}

function shallowEqualRecord(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.is(a[key], b[key])) return false;
  }
  return true;
}

export function createToneStore<TState extends Record<string, unknown>>(
  initialState: TState
): ToneStore<TState> {
  let state: TState = { ...initialState };
  const listeners = new Set<ToneStoreListener<TState>>();
  let destroyed = false;

  return {
    get() {
      return state;
    },
    set(patch) {
      if (destroyed) return state;
      const prev = state;
      const update = typeof patch === "function" ? patch(prev) : patch;
      const next: TState = { ...prev, ...update };
      if (shallowEqualRecord(prev, next)) return state;
      state = next;
      for (const listener of Array.from(listeners)) {
        listener(next, prev);
      }
      return state;
    },
    subscribe(listener) {
      if (destroyed) return () => {};
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy() {
      destroyed = true;
      listeners.clear();
    },
  };
}

let toneIdCounter = 0;

export function createToneId(prefix: string): string {
  toneIdCounter += 1;
  return `tone-${prefix}-${toneIdCounter}`;
}

/** CJK IME composition guard using the field names NSH `KeyEvent` / DOM share. */
export function isImeComposingEvent(event: ToneKeyEventLike): boolean {
  return (
    event.isComposing === true ||
    event.key === "Process" ||
    event.keyCode === 229
  );
}

export interface ToneKeyModifiers {
  readonly alt: boolean;
  readonly control: boolean;
  readonly meta: boolean;
  readonly shift: boolean;
}

export function keyModifiers(event: ToneKeyEventLike): ToneKeyModifiers {
  return {
    alt: event.altKey ?? event.modifiers?.alt ?? false,
    control: event.ctrlKey ?? event.modifiers?.control ?? false,
    meta: event.metaKey ?? event.modifiers?.meta ?? false,
    shift: event.shiftKey ?? event.modifiers?.shift ?? false,
  };
}

export function preventKeyDefault(event: ToneKeyEventLike): void {
  if (typeof event.preventDefault === "function") {
    event.preventDefault();
  }
}
