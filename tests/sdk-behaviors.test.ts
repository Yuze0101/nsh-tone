// W-15 SDK behavior comparison: retained TS utilities (approval-gate, grid-focus,
// reorder, focus-recovery supplement) after deduping against nsh/base & nsh-core.
// Run: node --test tests/sdk-behaviors.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  createApprovalGate,
  createFocusRecovery,
  createGridFocus,
  createReorder,
  type ToneFocusTarget,
  type ToneKeyEventLike,
} from "../packages/tone/src/behaviors/index.ts";

function keyEvent(
  key: string,
  opts: Partial<ToneKeyEventLike> = {}
): ToneKeyEventLike & { prevented: number } {
  const ev = {
    key,
    prevented: 0,
    preventDefault() {
      ev.prevented += 1;
    },
    ...opts,
  };
  return ev;
}

test("approval-gate: pending -> approved with awaitable decision, audit fields and hooks", async () => {
  const requested: string[] = [];
  const resolved: Array<{ id: string; status: string; resolvedBy?: string; note?: string }> = [];
  const gate = createApprovalGate({
    onRequest: (record) => requested.push(record.id),
    onResolve: (record) =>
      resolved.push({
        id: record.id,
        status: record.status,
        resolvedBy: record.resolvedBy,
        note: record.note,
      }),
  });

  const handle = gate.request({
    title: "Deploy production",
    description: "Roll out v2 to prod",
    action: "deploy_prod",
    risk: "destructive",
    payload: { region: "us-east" },
    requestedBy: "agent",
  });

  assert.match(handle.record.id, /^tone-approval-\d+$/);
  assert.equal(handle.record.status, "pending");
  assert.equal(handle.record.risk, "destructive");
  assert.equal(handle.record.requestedBy, "agent");
  assert.equal(gate.getStatus(handle.record.id), "pending");
  assert.equal(gate.getPending().length, 1);
  assert.equal(gate.getLatestPending()?.id, handle.record.id);
  assert.equal(gate.getResolved().length, 0);
  assert.deepEqual(requested, [handle.record.id]);

  const waiting = handle.wait();
  const approved = gate.approve(handle.record.id, { resolvedBy: "alice", note: "looks good" });
  assert.equal(approved?.status, "approved");
  assert.equal(approved?.resolvedBy, "alice");
  assert.equal(approved?.note, "looks good");
  assert.equal(typeof approved?.resolvedAt, "string");

  const settled = await waiting;
  assert.equal(settled.status, "approved");
  assert.equal(settled.note, "looks good");
  // Re-resolving a settled record is a no-op.
  assert.equal(gate.approve(handle.record.id), null);
  assert.equal(gate.reject(handle.record.id), null);
  assert.equal(gate.getPending().length, 0);
  assert.equal(gate.getResolved().length, 1);
  assert.deepEqual(resolved, [
    { id: handle.record.id, status: "approved", resolvedBy: "alice", note: "looks good" },
  ]);

  // reject / rejectLatest / approveLatest
  const first = gate.request({ title: "Delete A", action: "delete_a" });
  const second = gate.request({ title: "Delete B", action: "delete_b", risk: "destructive" });
  assert.equal(gate.rejectLatest({ note: "too risky" })?.id, second.record.id);
  assert.equal((await second.wait()).status, "rejected");
  assert.equal(gate.approveLatest()?.id, first.record.id);
  assert.equal(gate.approveLatest(), null);
  assert.equal(gate.rejectLatest(), null);
  assert.equal(gate.get("missing"), null);
  assert.equal(gate.getStatus("missing"), null);
  assert.equal(gate.getAll().length, 3);
});

test("approval-gate: duplicate pending id supersedes, subscribe works, destroy rejects pending", async () => {
  const gate = createApprovalGate();
  const snapshots: number[] = [];
  const unsubscribe = gate.subscribe((records) => snapshots.push(records.length));

  const oldHandle = gate.request({ id: "dup", title: "Old request", action: "old_action" });
  const oldWait = oldHandle.wait();
  const newHandle = gate.request({ id: "dup", title: "New request", action: "new_action" });
  const superseded = await oldWait;
  assert.equal(superseded.status, "rejected");
  assert.equal(superseded.resolvedBy, "system");
  assert.match(superseded.note ?? "", /Superseded/);
  assert.equal(gate.getAll().length, 1);
  assert.equal(gate.get("dup")?.title, "New request");
  assert.equal(gate.getStatus("dup"), "pending");
  assert.ok(snapshots.length >= 2);

  const pendingHandle = gate.request({ title: "Pending", action: "pending_action" });
  const pendingWait = pendingHandle.wait();
  gate.destroy();
  const destroyed = await pendingWait;
  assert.equal(destroyed.status, "rejected");
  assert.equal(destroyed.resolvedBy, "system");
  assert.equal(destroyed.note, "Approval gate destroyed before decision.");
  assert.equal(gate.getPending().length, 0);

  // Requests after destroy are immediately rejected without touching state.
  const after = gate.request({ title: "Late", action: "late_action" });
  assert.equal(after.record.status, "rejected");
  assert.equal(after.record.resolvedBy, "system");
  assert.equal((await after.wait()).status, "rejected");
  assert.equal(gate.getAll().length, 2);
  unsubscribe();
  gate.destroy();
});

test("grid-focus: navigation, disabled skipping, loops, Home/End/Page keys and NSH modifiers", () => {
  const changes: Array<{ row: number; col: number } | null> = [];
  const focused: string[] = [];
  const grid = createGridFocus({
    rows: 3,
    cols: 4,
    isCellDisabled: ({ row, col }) => (row === 0 && col === 1) || (row === 1 && col === 2),
    onActiveChange: (coord) => changes.push(coord),
    onFocusCoord: (coord) => focused.push(`${coord.row}:${coord.col}`),
  });

  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 0 });
  // Skips disabled (0,1) on horizontal move.
  grid.move("right");
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 2 });
  grid.move("right");
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 3 });
  // No loop: stays at edge.
  grid.move("right");
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 3 });
  // Down skips disabled (1,2)? col 3 is enabled so goes (1,3).
  grid.move("down");
  assert.deepEqual(grid.getActiveCoord(), { row: 1, col: 3 });
  grid.move("down");
  assert.deepEqual(grid.getActiveCoord(), { row: 2, col: 3 });
  grid.move("down");
  assert.deepEqual(grid.getActiveCoord(), { row: 2, col: 3 });
  grid.move("left");
  assert.deepEqual(grid.getActiveCoord(), { row: 2, col: 2 });
  grid.move("up");
  // (1,2) is disabled, so moving up from (2,2) skips to (0,2).
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 2 });
  grid.move("row-start");
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 0 });
  grid.move("row-end");
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 3 });

  // Key events (NSH KeyEvent shape with modifiers object)
  const down = keyEvent("ArrowDown", { modifiers: { alt: false, control: false, meta: false, shift: false } });
  assert.equal(grid.handleKeyDown(down), true);
  assert.equal(down.prevented, 1);
  assert.deepEqual(grid.getActiveCoord(), { row: 1, col: 3 });

  const ctrlHome = keyEvent("Home", { modifiers: { control: true } });
  assert.equal(grid.handleKeyDown(ctrlHome), true);
  assert.equal(ctrlHome.prevented, 1);
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 0 });

  const metaEnd = keyEvent("End", { metaKey: true });
  assert.equal(grid.handleKeyDown(metaEnd), true);
  assert.deepEqual(grid.getActiveCoord(), { row: 2, col: 3 });

  const pageUp = keyEvent("PageUp");
  assert.equal(grid.handleKeyDown(pageUp), true);
  assert.deepEqual(grid.getActiveCoord(), { row: 0, col: 3 });

  const pageDown = keyEvent("PageDown");
  assert.equal(grid.handleKeyDown(pageDown), true);
  assert.deepEqual(grid.getActiveCoord(), { row: 2, col: 3 });

  // IME composing and unknown key are ignored.
  assert.equal(grid.handleKeyDown(keyEvent("ArrowLeft", { isComposing: true })), false);
  assert.equal(grid.handleKeyDown(keyEvent("Enter")), false);

  // focus:false suppresses onFocusCoord; focusCoord fired for moves above.
  const beforeFocus = focused.length;
  grid.move("up", { focus: false });
  assert.equal(focused.length, beforeFocus);
  assert.deepEqual(grid.getActiveCoord(), { row: 1, col: 3 });

  // Invalid / disabled setActiveCoord is ignored.
  assert.deepEqual(grid.setActiveCoord({ row: 9, col: 9 }), { row: 1, col: 3 });
  assert.deepEqual(grid.setActiveCoord({ row: 0, col: 1 }), { row: 1, col: 3 });
  assert.deepEqual(grid.setActiveCoord({ row: 2, col: 0 }, { focus: true }), { row: 2, col: 0 });
  assert.equal(focused[focused.length - 1], "2:0");
  assert.equal(changes[changes.length - 1]?.row, 2);

  grid.destroy();
});

test("grid-focus: loop/wrap modes, dimensions, cell props, subscribe and initial selection", () => {
  // Loops rows & cols
  const loop = createGridFocus({ rows: 2, cols: 2, loopRows: true, loopCols: true });
  loop.move("left");
  assert.deepEqual(loop.getActiveCoord(), { row: 0, col: 1 });
  loop.move("up");
  assert.deepEqual(loop.getActiveCoord(), { row: 1, col: 1 });
  loop.move("right");
  assert.deepEqual(loop.getActiveCoord(), { row: 1, col: 0 });
  loop.destroy();

  // Calendar wrap across rows
  const cal = createGridFocus({ rows: 2, cols: 3, wrapRowOnHorizontalEdge: true });
  assert.deepEqual(cal.setActiveCoord({ row: 0, col: 2 }), { row: 0, col: 2 });
  cal.move("right");
  assert.deepEqual(cal.getActiveCoord(), { row: 1, col: 0 });
  assert.deepEqual(cal.setActiveCoord({ row: 0, col: 0 }), { row: 0, col: 0 });
  cal.move("left");
  assert.deepEqual(cal.getActiveCoord(), { row: 0, col: 0 });
  cal.move("right");
  cal.move("left");
  // loopRows is false: moving left at the start edge stays in (0,0).
  assert.deepEqual(cal.getActiveCoord(), { row: 0, col: 0 });
  cal.destroy();

  const calLoop = createGridFocus({ rows: 2, cols: 3, wrapRowOnHorizontalEdge: true, loopRows: true });
  calLoop.move("left");
  assert.deepEqual(calLoop.getActiveCoord(), { row: 1, col: 2 });
  calLoop.destroy();

  // Initial coord disabled -> first enabled; all disabled -> null
  const skipInitial = createGridFocus({
    rows: 2,
    cols: 2,
    initialCoord: { row: 0, col: 0 },
    isCellDisabled: ({ row, col }) => row === 0 && col === 0,
  });
  assert.deepEqual(skipInitial.getActiveCoord(), { row: 0, col: 1 });
  assert.deepEqual(skipInitial.getCellState(0, 0), {
    isActive: false,
    isTabStop: false,
    disabled: true,
  });
  assert.deepEqual(skipInitial.getCellState(0, 1), {
    isActive: true,
    isTabStop: true,
    disabled: false,
  });
  const props = skipInitial.getCellProps(0, 1);
  assert.equal(props.role, "cell");
  assert.equal(props.focusable, true);
  assert.deepEqual(props.accessibilityState, { disabled: false, selected: true });
  assert.equal(props.onKeyDown(keyEvent("ArrowDown")), true);
  assert.deepEqual(skipInitial.getActiveCoord(), { row: 1, col: 1 });
  const otherProps = skipInitial.getCellProps(1, 0);
  assert.equal(otherProps.focusable, false);
  otherProps.onFocus();
  assert.deepEqual(skipInitial.getActiveCoord(), { row: 1, col: 0 });

  const seen: Array<{ row: number; col: number } | null> = [];
  const unsub = skipInitial.subscribe((coord) => seen.push(coord));
  skipInitial.setActiveCoord({ row: 0, col: 1 });
  assert.deepEqual(seen, [{ row: 0, col: 1 }]);
  unsub();
  skipInitial.setActiveCoord({ row: 1, col: 1 });
  assert.equal(seen.length, 1);

  // setDimensions keeps valid active, re-inits otherwise (cell 0,0 is disabled here -> null)
  assert.deepEqual(skipInitial.setDimensions(1, 1), null);
  assert.deepEqual(skipInitial.getDimensions(), { rows: 1, cols: 1 });
  assert.equal(seen.length, 1); // unsubscribed listener did not fire
  assert.equal(skipInitial.getActiveCoord(), null);
  skipInitial.setDimensions(1, 1);
  const keep = createGridFocus({ rows: 2, cols: 2, initialCoord: { row: 1, col: 1 } });
  assert.deepEqual(keep.setDimensions(3, 3), { row: 1, col: 1 });
  assert.deepEqual(keep.getDimensions(), { rows: 3, cols: 3 });
  keep.destroy();
  const tiny = createGridFocus({ rows: 2, cols: 2, isCellDisabled: () => true });
  assert.equal(tiny.getActiveCoord(), null);
  assert.equal(tiny.move("right")?.row, undefined);
  assert.equal(tiny.getCellProps(0, 0).focusable, false);
  tiny.destroy();
  skipInitial.destroy();
});

test("reorder: programmatic moves, disabled guard, announcements and subscribe", () => {
  const metas: Array<{ from: number; to: number; method: string }> = [];
  const reorder = createReorder({
    items: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma", disabled: true },
      { id: "d", label: "Delta" },
    ],
    onReorder: (_items, meta) => metas.push({ from: meta.fromIndex, to: meta.toIndex, method: meta.method }),
  });

  assert.deepEqual(reorder.getItems().map((i) => i.id), ["a", "b", "c", "d"]);
  const moved = reorder.move(0, 2);
  assert.deepEqual(moved.map((i) => i.id), ["b", "c", "a", "d"]);
  assert.equal(reorder.getLiveAnnouncement(), "Moved Alpha to position 3 of 4.");
  assert.deepEqual(metas, [{ from: 0, to: 2, method: "programmatic" }]);

  // Disabled item cannot be moved.
  assert.deepEqual(reorder.move(1, 0), reorder.getItems());
  // Same index / out of bounds no-ops.
  assert.equal(reorder.move(2, 2), reorder.getItems());
  assert.equal(reorder.move(-1, 0), reorder.getItems());
  assert.equal(reorder.move(0, 99), reorder.getItems());

  assert.deepEqual(reorder.moveDown("b").map((i) => i.id), ["c", "b", "a", "d"]);
  assert.deepEqual(reorder.moveUp("d").map((i) => i.id), ["c", "b", "d", "a"]);
  assert.equal(reorder.moveUp("missing"), reorder.getItems());

  const snapshots: number[] = [];
  const unsub = reorder.subscribe((state) => snapshots.push(state.items.length));
  reorder.setItems([{ id: "x" }, { id: "y" }]);
  assert.equal(snapshots.length, 1);
  unsub();
  reorder.destroy();
});

test("reorder: keyboard Alt+Arrow/Home/End by orientation, IME guard and preventDefault", () => {
  const vertical = createReorder({
    items: [
      { id: "a" },
      { id: "b" },
      { id: "c" },
    ],
  });
  const altDown = keyEvent("ArrowDown", { altKey: true });
  assert.equal(vertical.handleKeyDown("a", altDown), true);
  assert.equal(altDown.prevented, 1);
  assert.equal(vertical.getLiveAnnouncement(), "Moved a to position 2 of 3.");
  assert.deepEqual(vertical.getItems().map((i) => i.id), ["b", "a", "c"]);

  // NSH modifiers shape
  const nshUp = keyEvent("ArrowUp", { modifiers: { alt: true } });
  assert.equal(vertical.handleKeyDown("a", nshUp), true);
  assert.deepEqual(vertical.getItems().map((i) => i.id), ["a", "b", "c"]);

  // Horizontal keys ignored in vertical mode; modifiers/control and IME stop it
  assert.equal(vertical.handleKeyDown("b", keyEvent("ArrowRight", { altKey: true })), false);
  assert.equal(vertical.handleKeyDown("b", keyEvent("ArrowDown", { altKey: true, ctrlKey: true })), false);
  assert.equal(vertical.handleKeyDown("b", keyEvent("ArrowDown", { altKey: true, isComposing: true })), false);
  assert.equal(vertical.handleKeyDown("b", keyEvent("ArrowDown")), false);
  assert.equal(vertical.handleKeyDown("missing", keyEvent("ArrowDown", { altKey: true })), false);

  const altEnd = keyEvent("End", { altKey: true });
  assert.equal(vertical.handleKeyDown("a", altEnd), true);
  assert.deepEqual(vertical.getItems().map((i) => i.id), ["b", "c", "a"]);
  assert.equal(vertical.getLiveAnnouncement(), "Moved a to position 3 of 3.");
  assert.equal(vertical.handleKeyDown("a", keyEvent("Home", { altKey: true })), true);
  assert.deepEqual(vertical.getItems().map((i) => i.id), ["a", "b", "c"]);
  vertical.destroy();

  const horizontal = createReorder({
    orientation: "horizontal",
    items: [
      { id: "x", label: "X" },
      { id: "y", label: "Y" },
    ],
  });
  assert.equal(horizontal.handleKeyDown("x", keyEvent("ArrowDown", { altKey: true })), false);
  assert.equal(horizontal.handleKeyDown("x", keyEvent("ArrowRight", { altKey: true })), true);
  assert.deepEqual(horizontal.getItems().map((i) => i.id), ["y", "x"]);
  assert.equal(horizontal.handleKeyDown("x", keyEvent("ArrowLeft", { altKey: true })), true);
  horizontal.destroy();
});

test("reorder: pointer drag session, cancel, item/live props and invalid transitions", () => {
  const reorder = createReorder({
    items: [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta", disabled: true },
      { id: "c", label: "Gamma" },
    ],
  });

  assert.equal(reorder.startPointerDrag("a", { button: 2 }), false);
  assert.equal(reorder.startPointerDrag("b"), false);
  assert.equal(reorder.startPointerDrag("missing"), false);
  assert.equal(reorder.setPointerOver(1), false);
  assert.equal(reorder.endPointerDrag().length, 3);

  assert.equal(reorder.startPointerDrag("a"), true);
  assert.equal(reorder.getDraggingId(), "a");
  assert.equal(reorder.getOverIndex(), 0);
  assert.equal(reorder.getLiveAnnouncement(), "Picked up Alpha at position 1 of 3.");
  assert.equal(reorder.setPointerOver(99), false);
  assert.equal(reorder.setPointerOver(2), true);
  assert.equal(reorder.getOverIndex(), 2);

  const itemProps = reorder.getItemProps("a");
  assert.equal(itemProps.index, 0);
  assert.equal(itemProps.dragging, true);
  assert.equal(itemProps.over, false);
  assert.equal(itemProps.focusable, true);
  assert.deepEqual(itemProps.accessibilityState, { disabled: false, selected: true });
  const overProps = reorder.getItemProps("c");
  assert.equal(overProps.over, true);
  assert.equal(overProps.dragging, false);
  const disabledProps = reorder.getItemProps("b");
  assert.equal(disabledProps.disabled, true);
  assert.equal(disabledProps.focusable, false);
  assert.equal(disabledProps.onPressDown(), false);

  const live = reorder.getLiveRegionProps();
  assert.equal(live.role, "status");
  assert.equal(live.accessibilityLiveRegion, "polite");
  assert.equal(live.accessibilityLabel, "Picked up Alpha at position 1 of 3.");

  assert.deepEqual(reorder.endPointerDrag().map((i) => i.id), ["b", "c", "a"]);
  assert.equal(reorder.getDraggingId(), null);
  assert.equal(reorder.getOverIndex(), null);
  assert.equal(reorder.getLiveAnnouncement(), "Moved Alpha to position 3 of 3.");

  // Cancel drag restores no movement and announces cancellation
  assert.equal(reorder.startPointerDrag("c"), true);
  assert.equal(reorder.setPointerOver(1), true);
  reorder.cancelDrag();
  assert.equal(reorder.getDraggingId(), null);
  assert.equal(reorder.getOverIndex(), null);
  assert.equal(reorder.getLiveAnnouncement(), "Cancelled reordering Gamma.");
  assert.deepEqual(reorder.getItems().map((i) => i.id), ["b", "c", "a"]);
  reorder.cancelDrag();
  assert.equal(reorder.getLiveAnnouncement(), "Cancelled reordering Gamma.");

  // onPressDown starts drag through props
  const b = reorder.getItemProps("c");
  assert.equal(b.onPressDown(), true);
  assert.equal(reorder.getDraggingId(), "c");
  reorder.setPointerOver(0);
  reorder.endPointerDrag();
  assert.deepEqual(reorder.getItems().map((i) => i.id), ["c", "b", "a"]);
  reorder.destroy();
});

test("focus-recovery: capture/restore, fallback resolution and removal recovery order", () => {
  function target(enabled = true): ToneFocusTarget & { focused: number; enabled: boolean } {
    return {
      focused: 0,
      enabled,
      focus() {
        this.focused += 1;
      },
      isEnabled() {
        return this.enabled;
      },
    };
  }

  const fallback = target();
  const active = target();
  const recovery = createFocusRecovery({
    getActiveTarget: () => active,
    fallbackTarget: fallback,
  });

  // explicit target wins over getActiveTarget
  const explicit = target();
  assert.equal(recovery.capture(explicit), explicit);
  assert.equal(recovery.getPreviousTarget(), explicit);
  assert.equal(recovery.restore(), explicit);
  assert.equal(explicit.focused, 1);
  assert.equal(recovery.getPreviousTarget(), null);

  // restore after capture cleared falls to configured fallback
  assert.equal(recovery.restore(), fallback);
  assert.equal(fallback.focused, 1);

  // getActiveTarget used when no explicit target
  assert.equal(recovery.capture(), active);
  assert.equal(recovery.getPreviousTarget(), active);

  // captured target disabled after capture -> restore uses override fallback
  active.enabled = false;
  const override = target();
  assert.equal(recovery.restore({ fallback: override }), override);
  assert.equal(override.focused, 1);
  assert.equal(active.focused, 0);

  // no usable captured target and no fallback -> null
  const emptyRecovery = createFocusRecovery({ getActiveTarget: () => null });
  assert.equal(emptyRecovery.capture(), null);
  assert.equal(emptyRecovery.restore(), null);

  // recoverFromRemoval: next enabled sibling first
  const a = target();
  const b = target();
  const c = target();
  const d = target();
  assert.equal(emptyRecovery.recoverFromRemoval({ items: [a, b, c, d], removedIndex: 1 }), b);
  assert.equal(b.focused, 1);

  // skips disabled/unusable next items, then checks previous sibling
  const a2 = target();
  const disabledB = target(false);
  const disabledC = target(false);
  const d2 = target();
  assert.equal(
    emptyRecovery.recoverFromRemoval({ items: [a2, disabledB, disabledC, d2], removedIndex: 1 }),
    d2
  );
  const e1 = target();
  const e2 = target();
  const f = target(false);
  // removedIndex at end (index 2): forward sees disabled f, backward finds e2
  assert.equal(
    emptyRecovery.recoverFromRemoval({ items: [e1, e2, f], removedIndex: 2 }),
    e2
  );
  // all items unusable -> container
  const container = target();
  assert.equal(
    emptyRecovery.recoverFromRemoval({ items: [disabledB, disabledC], removedIndex: 0, container }),
    container
  );
  // container unusable/null -> configured fallback (or captured previous target)
  const g = target(false);
  const withFallback = createFocusRecovery({ fallbackTarget: () => fallback });
  assert.equal(withFallback.recoverFromRemoval({ items: [g], removedIndex: 0 }), fallback);
  assert.equal(
    emptyRecovery.recoverFromRemoval({ items: [], removedIndex: 0, container: null }),
    null
  );
  // previousTarget used as fallback when configured fallback unusable
  const captured = target();
  const recoveryWithPrev = createFocusRecovery({ fallbackTarget: () => target(false) });
  recoveryWithPrev.capture(captured);
  assert.equal(
    recoveryWithPrev.recoverFromRemoval({ items: [target(false)], removedIndex: 0 }),
    captured
  );
  assert.equal(captured.focused, 1);

  // destroy clears captured target
  const toClear = target();
  withFallback.capture(toClear);
  assert.equal(withFallback.getPreviousTarget(), toClear);
  withFallback.destroy();
  assert.equal(withFallback.getPreviousTarget(), null);
  recovery.destroy();
  emptyRecovery.destroy();
});
