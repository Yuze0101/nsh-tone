/**
 * Shared liquid droplet capsule for Tone's pill switchers (Tone
 * `useToneLiquidPill`): a solid-paper pill that flies between slots with a
 * dual-spring solver (`solveLiquidPillFlight` — leading/trailing edges spring
 * independently, height puffs with volume conservation) and can be scrubbed
 * by dragging across slots (preview selects live, release lands on the
 * nearest slot). Slots are measured from each item's `onLayout` relative to
 * the row element; the capsule is one absolute View whose placement is bound
 * to three `AnimatedValue`s (`translate` + `scale`), so no layout runs per
 * frame. Reduced/instant motion snaps the capsule in place with no flight and
 * disables scrubbing.
 *
 * Used by `ToneSegmentedControl`, `ToneTabs`, `ToneBottomTabBar` and
 * `ToneFloatingDock`.
 */
import {
  createAnimatedValue,
  Easing,
  effect,
  PanResponder,
  signal,
  untracked,
  View,
  type AnimatedValue,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { liquidPillKeyframes, solveLiquidPillFlight, type LiquidPillEdge } from "../looks";

export interface LiquidPillSlot {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LiquidPillItem<T extends string> {
  value: T;
  disabled?: boolean;
}

export interface LiquidPillOptions<T extends string> {
  /** Currently selected value (reactive). */
  active: () => T | undefined;
  /** Selectable items in order (reactive). */
  items: () => ReadonlyArray<LiquidPillItem<T>>;
  /** False while the group is disabled (reactive). */
  enabled: () => boolean;
  /** True while full motion is on (reactive); false snaps the pill for reduced/instant motion. */
  motion: () => boolean;
  /** Called while scrubbing when the nearest selectable slot changes. */
  onScrub: (value: T) => void;
  /** Look style of the capsule surface (absolute fill; the helper overrides its placement). */
  pillStyle: () => ViewStyle;
  /** Capsule test id. */
  testID?: () => string | undefined;
}

export interface LiquidPillApi<T extends string> {
  /** Attach to the row element the items are laid out in (`View`); the capsule is rendered inside it, first. */
  rowRef: (node: unknown) => void;
  /** Attach to the row element (`panHandlers` + `panActivation`). */
  panHandlers: ReturnType<typeof PanResponder.create>["panHandlers"];
  panActivation: { activeOffsetX: number; failOffsetY: number };
  /** Attach to each selectable item's `onLayout` (bounds relative to the row). */
  onItemLayout: (value: T, bounds: { origin: { x: number; y: number }; size: { width: number; height: number } }) => void;
  /** The capsule element, or null before the first slot measures. Render it inside the row, before the items. */
  pill: () => JSX.Element | null;
}

export function useLiquidPill<T extends string>(options: LiquidPillOptions<T>): LiquidPillApi<T> {
  const slots = signal<Record<string, LiquidPillSlot>>({});
  const dragRect = signal<LiquidPillSlot | null>(null);
  const tx: AnimatedValue = untracked(() => createAnimatedValue(0));
  const sx: AnimatedValue = untracked(() => createAnimatedValue(1));
  const sy: AnimatedValue = untracked(() => createAnimatedValue(1));
  let rowNode: ViewRef | undefined;
  let rowOriginX = 0;
  let dragging = false;
  let lastActive: T | undefined = untracked(() => options.active());
  let restSlot: LiquidPillSlot | undefined;
  let dragState: { lastEmitted: T | undefined } | null = null;

  const measureRow = () => {
    const node = rowNode;
    if (!node) return;
    void node
      .measure()
      .then((m) => {
        if (m) rowOriginX = m.pagePosition.x;
      })
      .catch(() => {});
  };

  const launchFlight = (from: LiquidPillEdge, to: LiquidPillSlot) => {
    if (!options.motion()) {
      tx.set(0);
      sx.set(1);
      sy.set(1);
      return;
    }
    const flight = solveLiquidPillFlight(from, { l: to.x, r: to.x + to.width, h: to.height }, false);
    const anim = { duration: flight.duration, easing: Easing.linear };
    const txFrames = liquidPillKeyframes(flight, "l").map((k) => ({ offset: k.offset, value: k.value - to.x }));
    const sxFrames = flight.samples.map((sample, index, list) => ({
      offset: index / (list.length - 1),
      value: Math.max(0.85, sample.r - sample.l) / to.width,
    }));
    const syFrames = liquidPillKeyframes(flight, "h").map((k) => ({ offset: k.offset, value: k.value / to.height }));
    void tx.keyframes(txFrames, anim);
    void sx.keyframes(sxFrames, anim);
    void sy.keyframes(syFrames, anim);
  };

  const enabledValues = (): Array<{ value: T; slot: LiquidPillSlot }> => {
    if (!options.enabled()) return [];
    const measured = slots();
    const out: Array<{ value: T; slot: LiquidPillSlot }> = [];
    for (const item of options.items()) {
      if (item.disabled) continue;
      const slot = measured[item.value];
      if (slot) out.push({ value: item.value, slot });
    }
    return out;
  };

  const nearestValueAt = (localX: number): { value: T; slot: LiquidPillSlot } | null => {
    let best: { value: T; slot: LiquidPillSlot } | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const entry of enabledValues()) {
      const dist = Math.abs(localX - (entry.slot.x + entry.slot.width * 0.5));
      if (dist < bestDist) {
        bestDist = dist;
        best = entry;
      }
    }
    return best;
  };

  const scrubTarget = (localX: number, width: number, height: number, y: number): LiquidPillSlot => {
    const list = enabledValues();
    if (list.length === 0) return { x: localX - width * 0.5, y, width, height };
    const first = list[0]!.slot;
    const last = list[list.length - 1]!.slot;
    const minCenter = first.x + width * 0.5;
    const maxCenter = last.x + last.width - width * 0.5;
    const center = Math.max(minCenter, Math.min(maxCenter, localX));
    return { x: center - width * 0.5, y, width, height };
  };

  const settleDrag = () => {
    if (!dragging) return;
    dragging = false;
    const rect = dragRect();
    const target = options.active();
    const to = target !== undefined ? slots()[target] : undefined;
    dragRect.set(null);
    dragState = null;
    if (!rect || !to) return;
    restSlot = to;
    launchFlight({ l: rect.x, r: rect.x + rect.width, h: rect.height }, to);
  };

  const panHandlers = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_e, g) =>
      options.motion() && options.enabled() && Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (_e, g) => {
      if (!options.motion() || !options.enabled()) return;
      measureRow();
      const current = options.active();
      const activeSlot = current !== undefined ? slots()[current] : undefined;
      const nearest = nearestValueAt(g.x0 - rowOriginX);
      const baseSlot = activeSlot ?? nearest?.slot;
      if (!baseSlot) return;
      dragging = true;
      dragState = { lastEmitted: current };
      void tx.stop();
      void sx.stop();
      void sy.stop();
      dragRect.set({ ...baseSlot });
    },
    onPanResponderMove: (_e, g) => {
      if (!dragging || !dragState) return;
      const localX = g.moveX - rowOriginX;
      const nearest = nearestValueAt(localX);
      if (!nearest) return;
      const speed = Math.abs(Number.isFinite(g.vx) ? g.vx : 0);
      const stretch = Math.min(16, speed * 0.008);
      const width = nearest.slot.width + stretch;
      const height = nearest.slot.height + (stretch > 1 ? 4 : 0);
      dragRect.set(scrubTarget(localX, width, height, nearest.slot.y));
      if (nearest.value !== dragState.lastEmitted) {
        dragState.lastEmitted = nearest.value;
        options.onScrub(nearest.value);
      }
    },
    onPanResponderRelease: settleDrag,
    onPanResponderTerminate: settleDrag,
  }).panHandlers;

  const onItemLayout = (
    value: T,
    bounds: { origin: { x: number; y: number }; size: { width: number; height: number } }
  ) => {
    const slot: LiquidPillSlot = {
      x: bounds.origin.x,
      y: bounds.origin.y,
      width: bounds.size.width,
      height: bounds.size.height,
    };
    const current = slots()[value];
    if (
      current &&
      Math.abs(current.x - slot.x) < 0.01 &&
      Math.abs(current.y - slot.y) < 0.01 &&
      Math.abs(current.width - slot.width) < 0.01 &&
      Math.abs(current.height - slot.height) < 0.01
    ) {
      return;
    }
    slots.set({ ...slots(), [value]: slot });
    const active = options.active();
    if (active === value && !restSlot) restSlot = slot;
  };

  // Active value changes (press, keyboard, controlled prop): fly the capsule from its resting slot to the new slot.
  effect(() => {
    const value = options.active();
    if (value === lastActive) return;
    lastActive = value;
    untracked(() => {
      if (dragging || value === undefined) return;
      const to = slots()[value];
      if (!to) return;
      const from: LiquidPillEdge | null = restSlot
        ? { l: restSlot.x, r: restSlot.x + restSlot.width, h: restSlot.height }
        : null;
      restSlot = to;
      if (from) launchFlight(from, to);
    });
  });

  const rowRef = (node: unknown) => {
    rowNode = node ? (node as ViewRef) : undefined;
    if (rowNode) measureRow();
  };

  const pill = (): JSX.Element | null => {
    const drag = dragRect();
    let pos: ViewStyle | null = null;
    if (drag) {
      pos = {
        position: "absolute",
        left: drag.x,
        top: drag.y,
        width: drag.width,
        height: drag.height,
        transformOrigin: "left center",
        translate: [0, 0],
        scale: [1, 1],
      };
    } else {
      const active = options.active();
      const slot = active !== undefined ? slots()[active] : undefined;
      if (slot) {
        pos = {
          position: "absolute",
          left: slot.x,
          top: slot.y,
          width: slot.width,
          height: slot.height,
          transformOrigin: "left center",
          translate: [tx, 0],
          scale: [sx, sy],
        };
      }
    }
    if (!pos) return null;
    const { right: _right, bottom: _bottom, ...base } = options.pillStyle();
    return (
      <View
        testID={options.testID?.()}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ ...base, ...pos }}
      />
    );
  };

  return {
    rowRef,
    panHandlers,
    panActivation: { activeOffsetX: 6, failOffsetY: 16 },
    onItemLayout,
    pill,
  };
}
