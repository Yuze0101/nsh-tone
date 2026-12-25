/**
 * `nsh-tone/behaviors` — retained Tone SDK headless behaviors after comparing
 * all 14 upstream `@tone-ui/sdk` behaviors with `nsh/base` (W-15).
 *
 * Kept as pure TS utilities (no DOM): approval-gate, grid-focus, reorder and
 * the focus-recovery supplement. The other 10 behaviors are covered natively
 * by `nsh/base` / `nsh-core` and were dropped. See `docs/sdk-behaviors.md`.
 */
export {
  createApprovalGate,
  type ApprovalDecisionOptions,
  type ApprovalGateBehavior,
  type ApprovalGateOptions,
  type ApprovalRecord,
  type ApprovalRequestHandle,
  type ApprovalRequestInput,
  type ApprovalStatus,
  type TonePrimitiveActionRisk,
} from "./approval-gate.ts";
export {
  createFocusRecovery,
  type ActiveItemRemovalParams,
  type FocusRecoveryBehavior,
  type FocusRecoveryOptions,
  type FocusRestoreOptions,
} from "./focus-recovery.ts";
export {
  createGridFocus,
  type GridCellProps,
  type GridCellState,
  type GridCoord,
  type GridFocusBehavior,
  type GridFocusOptions,
  type GridMoveDirection,
} from "./grid-focus.ts";
export {
  createReorder,
  type ReorderBehavior,
  type ReorderChangeMeta,
  type ReorderItem,
  type ReorderItemProps,
  type ReorderLiveRegionProps,
  type ReorderMethod,
  type ReorderOptions,
  type ReorderOrientation,
  type ReorderState,
} from "./reorder.ts";
export type { ToneFocusTarget, ToneKeyEventLike, ToneKeyModifiers, ToneStore } from "./store.ts";
