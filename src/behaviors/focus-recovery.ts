/**
 * NSH Tone retained SDK behavior — focus recovery supplement.
 *
 * `nsh-core` already traps/restores modal focus and `nsh-base` popups return
 * focus to their trigger (`popup.rs` `focus_back_on_close`), so the DOM
 * overlay-restore part of upstream `focus-recovery` is dropped. Retained here
 * is the uncovered supplement: capturing an explicit/focused target and
 * restoring it safely, plus choosing the nearest enabled sibling (next, then
 * previous), container, or fallback when a focused list item is removed.
 *
 * NSH adaptation: works on `ToneFocusTarget` handles (e.g. a `ViewRef` or a
 * tiny `{ focus, isEnabled }` adapter) instead of `HTMLElement`/`activeElement`;
 * there is no `MutationObserver` — reactive list updates call
 * `recoverFromRemoval` when they remove the active item.
 */

import type { ToneFocusTarget } from "./store.ts";

export interface FocusRecoveryOptions {
  /** Returns the currently focused target (NSH has no `document.activeElement`). */
  readonly getActiveTarget?: () => ToneFocusTarget | null | undefined;
  /** Fallback target used if the captured target is removed or disabled. */
  readonly fallbackTarget?: ToneFocusTarget | null | (() => ToneFocusTarget | null | undefined);
}

export interface FocusRestoreOptions {
  readonly fallback?: ToneFocusTarget | null;
}

export interface ActiveItemRemovalParams {
  /** Remaining item targets AFTER removal (or current items excluding the removed one). */
  readonly items: readonly (ToneFocusTarget | null | undefined)[];
  /** Former index of the item that was removed. */
  readonly removedIndex: number;
  /** Optional container fallback if no enabled items remain. */
  readonly container?: ToneFocusTarget | null;
}

export interface FocusRecoveryBehavior {
  /** Captures the currently focused target (or an explicit target) before an overlay/action. */
  capture: (explicitTarget?: ToneFocusTarget | null) => ToneFocusTarget | null;
  /** Restores focus safely to the captured target or a fallback. */
  restore: (options?: FocusRestoreOptions) => ToneFocusTarget | null;
  /** Recovers focus to the nearest enabled sibling/container/fallback when an item is removed. */
  recoverFromRemoval: (params: ActiveItemRemovalParams) => ToneFocusTarget | null;
  /** Returns the currently captured previous target (if any). */
  getPreviousTarget: () => ToneFocusTarget | null;
  destroy: () => void;
}

function isUsableTarget(target: ToneFocusTarget | null | undefined): target is ToneFocusTarget {
  if (!target) return false;
  try {
    return target.isEnabled ? target.isEnabled() : true;
  } catch {
    return false;
  }
}

function focusTarget(target: ToneFocusTarget): ToneFocusTarget {
  target.focus();
  return target;
}

export function createFocusRecovery(options: FocusRecoveryOptions = {}): FocusRecoveryBehavior {
  let previousTarget: ToneFocusTarget | null = null;

  function resolveFallback(override?: ToneFocusTarget | null): ToneFocusTarget | null {
    if (isUsableTarget(override)) return override;
    const configured =
      typeof options.fallbackTarget === "function"
        ? options.fallbackTarget()
        : options.fallbackTarget;
    return isUsableTarget(configured) ? configured : null;
  }

  function capture(explicitTarget?: ToneFocusTarget | null): ToneFocusTarget | null {
    if (isUsableTarget(explicitTarget)) {
      previousTarget = explicitTarget;
      return previousTarget;
    }
    const active = options.getActiveTarget?.();
    if (isUsableTarget(active)) {
      previousTarget = active;
      return previousTarget;
    }
    previousTarget = resolveFallback(null);
    return previousTarget;
  }

  function restore(restoreOptions: FocusRestoreOptions = {}): ToneFocusTarget | null {
    const candidate = previousTarget;
    previousTarget = null;

    if (isUsableTarget(candidate)) return focusTarget(candidate);

    const fallback = resolveFallback(restoreOptions.fallback);
    return fallback ? focusTarget(fallback) : null;
  }

  function recoverFromRemoval(params: ActiveItemRemovalParams): ToneFocusTarget | null {
    const { items, removedIndex, container } = params;
    const clampedIndex = Math.max(0, Math.min(removedIndex, items.length));

    // Prefer the item that shifted into `removedIndex` (next sibling), searching forward first.
    for (let i = clampedIndex; i < items.length; i += 1) {
      const candidate = items[i];
      if (isUsableTarget(candidate)) return focusTarget(candidate);
    }

    // Otherwise fall back to the nearest preceding enabled sibling.
    for (let i = Math.min(clampedIndex - 1, items.length - 1); i >= 0; i -= 1) {
      const candidate = items[i];
      if (isUsableTarget(candidate)) return focusTarget(candidate);
    }

    if (isUsableTarget(container)) return focusTarget(container);

    const fallback = resolveFallback(previousTarget);
    return fallback ? focusTarget(fallback) : null;
  }

  return {
    capture,
    restore,
    recoverFromRemoval,
    getPreviousTarget: () => previousTarget,
    destroy() {
      previousTarget = null;
    },
  };
}
