/**
 * ToneAnimatedList / ToneAnimatedItem — Tone UI's popLayout spring list and
 * keyed item on NSH (bucket C: layout animation + presence).
 *
 * NSH has no React keyed children or AnimatePresence, so a data-driven list
 * (`items`, `keyOf`, row callback or `renderItem`) owns row lifecycles by
 * key: new rows enter from opacity 0, 6pt below and scale 0.98 on the gentle
 * spring (320/34/1; bounded 40ms-per-row stagger up to 160ms when `stagger`
 * is on), removed rows are pinned as absolute overlays at their last
 * measured offset and exit in 110ms (opacity 0, 4pt up, scale 0.98) before
 * unmounting, and the remaining rows glide to their new places through NSH
 * layout animation (`animateLayout`, gentle spring) while the exiting row
 * keeps pointer input off and is hidden from assistive technology. The
 * first render is settled (`initial={false}`). Reduced motion keeps a 120ms
 * opacity-only fade with no layout animation; instant cuts with 0ms.
 *
 * Static children mode (omitting `items`: `<ToneAnimatedList>{...<ToneAnimatedItem/>}</ToneAnimatedList>`)
 * keeps the upstream composition for static content: the first wave is
 * settled, later mounted items play their entrance, and `ToneAnimatedItem`
 * accepts `staggerIndex` and `layoutId` (mapped to `sharedElement`). NSH
 * cannot defer an unmount requested by a parent, so exits require the
 * data-driven list; inside a data list, `ToneAnimatedItem` renders its plain
 * styled wrapper and the list animates the row instead. Row content is built
 * lazily in the row's render binding, so bindings and theme tokens inside the
 * callback follow updates like ordinary NSH JSX. Freeze the list styles
 * around `props.style` like every other Tone look.
 */
import {
  cleanup,
  context,
  createAnimatedValue,
  effect,
  signal,
  untracked,
  View,
  type Accessor,
  type AnimatedValue,
  type JSX,
  type Signal,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  animatedListLook,
  ANIMATED_LIST_GENTLE_SPRING,
  read,
  resolveAnimatedListItemKey,
  resolveAnimatedListItemLabel,
  resolveAnimatedListMotion,
  type AnimatedListMotionSpec,
  type Live,
  type ToneAnimatedListKeyOf,
} from "../looks";

export type { AnimatedListMotionSpec, ToneAnimatedListKeyOf };

/** Row callback receiving reactive accessors of the item and its index (like NSH `Each`). */
export type ToneAnimatedListRow<T = unknown> = (
  item: Accessor<T>,
  index: Accessor<number>,
) => JSX.Element;

export interface ToneAnimatedListProps<T = unknown> {
  /**
   * Rows in display order (reactive). Present (even an empty array) selects
   * the data-driven lifecycle; omit it to use static children mode.
   */
  items?: Live<ReadonlyArray<T> | undefined>;
  /** Stable key per row (default: primitive value or object identity, as NSH `Each`). */
  keyOf?: ToneAnimatedListKeyOf<T>;
  /**
   * Data mode row content: a callback receiving accessors of the item and
   * index, so bindings inside the returned JSX follow row updates. (Or pass
   * static JSX children for static children mode.)
   */
  children?:
    | JSX.Element
    | JSX.Element[]
    | ToneAnimatedListRow<T>;
  /** Data mode convenience renderer invoked per row; read the item in the returned JSX. */
  renderItem?: (item: T, index: number) => JSX.Element;
  /** Stagger entering rows by their list index (40ms step, capped at 160ms; default false). */
  stagger?: Live<boolean | undefined>;
  className?: string;
  class?: string;
  /** Extra style merged over the relative list root (set `gap` here for row spacing). */
  style?: Live<ViewStyle | undefined>;
  /** Root id; data rows are `${testID}-item-${key}`. */
  testID?: string;
}

export interface ToneAnimatedItemProps {
  children?: JSX.Element | JSX.Element[];
  className?: string;
  class?: string;
  /** Extra style merged under the animated channels on the wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Shared layout identity; maps to NSH `sharedElement` on the wrapper. */
  layoutId?: string;
  /** Bounded entrance stagger index (capped at 160ms), honored on standalone/static items. */
  staggerIndex?: number;
  testID?: string;
}

interface AnimatedListContextValue {
  /** True inside a data-driven list: the list owns the row animation. */
  managed: boolean;
  /** True during the static list's first render wave: initial items appear settled. */
  initialWave: () => boolean;
}

const AnimatedListContext = context<AnimatedListContextValue>({
  managed: false,
  initialWave: () => false,
});
const MANAGED_CONTEXT: AnimatedListContextValue = { managed: true, initialWave: () => false };

interface RowMetrics {
  y: number;
  height: number;
}

interface AnimatedListRow<T> {
  id: number;
  key: string;
  label: string;
  itemSignal: Signal<T>;
  indexSignal: Signal<number>;
  content: JSX.Element | null;
  contentBuilt: boolean;
  build: () => JSX.Element | null;
  exiting: boolean;
  opacity: AnimatedValue;
  translateY: AnimatedValue;
  scale: AnimatedValue;
  metrics: RowMetrics;
}

interface ListEntry<T> {
  item: T;
  index: number;
  key: string;
  label: string;
}

const EMPTY_ITEMS: ReadonlyArray<never> = [];

function sameItems<T>(a: ReadonlyArray<T>, b: ReadonlyArray<T>): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * ToneAnimatedList: popLayout spring list. Data-driven lists (`items`) keep
 * exiting rows as absolute overlays and glide siblings with NSH layout
 * animation; static children keep the upstream composition.
 */
export function ToneAnimatedList<T = unknown>(props: ToneAnimatedListProps<T>) {
  const staticMode = untracked(() => props.items === undefined);
  const look = animatedListLook({ style: () => read(props.style) });
  const classes = () => [props.className, props.class].filter(Boolean).join(" ") || undefined;
  let rootRef: ViewRef | null = null;
  let alive = true;

  const contentCallback: ToneAnimatedListRow<T> | undefined =
    typeof props.children === "function" ? props.children : undefined;
  const entriesFor = (list: ReadonlyArray<T>): ListEntry<T>[] => {
    const keyOf = untracked(() => props.keyOf);
    const counts = new Map<string, number>();
    const entries: ListEntry<T>[] = [];
    for (let index = 0; index < list.length; index += 1) {
      const item = list[index]!;
      const base = resolveAnimatedListItemKey(item, index, keyOf);
      const baseLabel = resolveAnimatedListItemLabel(item, index, keyOf);
      const occurrence = counts.get(base) ?? 0;
      counts.set(base, occurrence + 1);
      entries.push({
        item,
        index,
        key: occurrence === 0 ? base : `${base}#${occurrence}`,
        label: occurrence === 0 ? baseLabel : `${baseLabel}-${occurrence}`,
      });
    }
    return entries;
  };

  const ensureContent = (row: AnimatedListRow<T>): JSX.Element | null => {
    if (!row.contentBuilt) {
      row.contentBuilt = true;
      row.content = row.build();
    }
    return row.content;
  };

  let nextRowId = 1;
  const makeRow = (
    entry: ListEntry<T>,
    channels: { opacity: number; translateY: number; scale: number },
    existing?: AnimatedListRow<T>,
  ): AnimatedListRow<T> => {
    const itemSignal = existing ? existing.itemSignal : untracked(() => signal<T>(entry.item));
    const indexSignal = existing ? existing.indexSignal : untracked(() => signal<number>(entry.index));
    return {
      id: existing ? existing.id : nextRowId++,
      key: entry.key,
      label: entry.label,
      itemSignal,
      indexSignal,
      content: null,
      contentBuilt: false,
      build: () => {
        const renderItem = untracked(() => props.renderItem);
        if (renderItem) return renderItem(entry.item, entry.index);
        if (contentCallback) return contentCallback(itemSignal, indexSignal);
        return null;
      },
      exiting: existing ? existing.exiting : false,
      opacity: existing ? existing.opacity : untracked(() => createAnimatedValue(channels.opacity)),
      translateY: existing ? existing.translateY : untracked(() => createAnimatedValue(channels.translateY)),
      scale: existing ? existing.scale : untracked(() => createAnimatedValue(channels.scale)),
      metrics: existing ? existing.metrics : { y: 0, height: 0 },
    };
  };

  // Initial rows appear settled (AnimatePresence initial={false}).
  const initialItems = untracked(() =>
    staticMode ? EMPTY_ITEMS : ((read(props.items) ?? EMPTY_ITEMS) as ReadonlyArray<T>),
  );
  const initialEntries = untracked(() => (staticMode ? [] : entriesFor(initialItems)));
  const rest = { opacity: 1, translateY: 0, scale: 1 };
  const initialRows = untracked(() => initialEntries.map((entry) => makeRow(entry, rest)));
  const rows = signal<AnimatedListRow<T>[]>(initialRows);

  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const cancelTimer = (id: number) => {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
  };

  const removeRow = (id: number) => {
    if (!alive) return;
    const current = untracked(() => rows());
    if (!current.some((row) => row.id === id)) return;
    rows.set(current.filter((row) => row.id !== id));
  };

  const runEnter = (row: AnimatedListRow<T>, spec: AnimatedListMotionSpec) => {
    if (!alive) return;
    if (spec.reduced) {
      void row.opacity.timing(spec.enterTo.opacity, {
        duration: spec.enterMs,
        easing: spec.enterEasing,
      });
      return;
    }
    const spring = spec.spring ?? ANIMATED_LIST_GENTLE_SPRING;
    void row.opacity.spring(spec.enterTo.opacity, spring);
    void row.translateY.spring(spec.enterTo.translateY, spring);
    void row.scale.spring(spec.enterTo.scale, spring);
  };

  const startEnter = (row: AnimatedListRow<T>, spec: AnimatedListMotionSpec) => {
    if (spec.instant) return;
    if (spec.enterDelayMs > 0) {
      const timer = setTimeout(() => {
        timers.delete(row.id);
        runEnter(row, spec);
      }, spec.enterDelayMs);
      timers.set(row.id, timer);
      return;
    }
    runEnter(row, spec);
  };

  const startExit = (row: AnimatedListRow<T>, spec: AnimatedListMotionSpec) => {
    cancelTimer(row.id);
    if (spec.instant) {
      removeRow(row.id);
      return;
    }
    const options = { duration: spec.exitMs, easing: spec.exitEasing };
    Promise.all([
      row.opacity.timing(spec.exitTo.opacity, options),
      row.translateY.timing(spec.exitTo.translateY, options),
      row.scale.timing(spec.exitTo.scale, options),
    ]).then(() => removeRow(row.id));
  };

  const reconcile = (list: ReadonlyArray<T>) => {
    const current = rows();
    const active = current.filter((row) => !row.exiting);
    const byKey = new Map<string, AnimatedListRow<T>>();
    for (const row of active) byKey.set(row.key, row);
    const entries = entriesFor(list);
    const motionState = untracked(() => look.state());
    const baseSpec = resolveAnimatedListMotion(motionState);
    const instant = baseSpec.instant;
    const staggerOn =
      !baseSpec.reduced && !instant && !!untracked(() => read(props.stagger));
    const renderItem = untracked(() => props.renderItem);

    const nextActive: AnimatedListRow<T>[] = [];
    const entering: Array<{ row: AnimatedListRow<T>; spec: AnimatedListMotionSpec }> = [];
    const keptUpdates: Array<{ row: AnimatedListRow<T>; item: T; index: number }> = [];
    const keptIds = new Set<number>();
    let contentChanged = false;

    for (const entry of entries) {
      const existing = byKey.get(entry.key);
      if (existing) {
        keptIds.add(existing.id);
        const itemChanged = existing.itemSignal() !== entry.item;
        const indexChanged = existing.indexSignal() !== entry.index;
        let row = existing;
        if ((itemChanged || indexChanged) && renderItem) {
          row = makeRow(entry, rest, existing);
          contentChanged = true;
        }
        if (itemChanged || indexChanged) keptUpdates.push({ row, item: entry.item, index: entry.index });
        nextActive.push(row);
        continue;
      }
      const spec = staggerOn ? resolveAnimatedListMotion(motionState, entry.index) : baseSpec;
      const row = makeRow(entry, spec.enterFrom);
      nextActive.push(row);
      entering.push({ row, spec });
    }

    const removed = active.filter((row) => !keptIds.has(row.id));
    const continuingExiting = current.filter((row) => row.exiting);
    const newlyExiting: AnimatedListRow<T>[] = [];
    for (const row of removed) {
      cancelTimer(row.id);
      if (instant) {
        row.opacity.stop();
        row.translateY.stop();
        row.scale.stop();
      } else {
        newlyExiting.push({ ...row, exiting: true });
      }
    }

    const orderChanged =
      active.length !== nextActive.length ||
      active.some((row, index) => row.id !== nextActive[index]!.id);
    const rowsChanged = orderChanged || contentChanged;
    const nextRows = [...nextActive, ...continuingExiting, ...newlyExiting];

    if (!instant && !baseSpec.reduced && (orderChanged || contentChanged) && rootRef) {
      rootRef.animateLayout({ type: "spring", ...ANIMATED_LIST_GENTLE_SPRING });
    }

    for (const update of keptUpdates) {
      if (update.row.itemSignal() !== update.item) update.row.itemSignal.set(update.item);
      if (update.row.indexSignal() !== update.index) update.row.indexSignal.set(update.index);
    }
    if (rowsChanged) rows.set(nextRows);
    for (const item of entering) startEnter(item.row, item.spec);
    for (const row of newlyExiting) startExit(row, baseSpec);
  };

  const lastItems = { current: initialItems };
  effect(() => {
    if (staticMode) return;
    const list = (read(props.items) ?? EMPTY_ITEMS) as ReadonlyArray<T>;
    if (sameItems(lastItems.current, list)) {
      lastItems.current = list;
      return;
    }
    lastItems.current = list;
    untracked(() => reconcile(list));
  });

  // Static children mode: the first wave appears settled; later mounts enter.
  const firstWave = signal(true);
  const staticContext: AnimatedListContextValue = { managed: false, initialWave: firstWave };
  if (staticMode) {
    effect(() => {
      if (!firstWave()) return;
      firstWave.set(false);
    });
  }

  cleanup(() => {
    alive = false;
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    for (const row of untracked(() => rows())) {
      row.opacity.stop();
      row.translateY.stop();
      row.scale.stop();
    }
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  return (
    <If
      when={staticMode}
      else={
        <AnimatedListContext.Provider value={MANAGED_CONTEXT}>
          <View
            testID={props.testID}
            ref={(node: ViewRef) => {
              rootRef = node;
            }}
            class={classes()}
            style={look.rootStyle}
          >
            <Each of={rows()} key={(row) => row.id}>
              {(row) => (
                <View
                  testID={base(`item-${row().label}`)}
                  onLayout={(event) => {
                    const current = row();
                    const originY = event.bounds.origin.y;
                    const height = event.bounds.size.height;
                    if (Number.isFinite(originY)) current.metrics.y = originY;
                    if (Number.isFinite(height)) current.metrics.height = height;
                  }}
                  style={{
                    ...look.rowStyle(row().exiting, row().metrics.y),
                    opacity: row().opacity,
                    translate: [0, row().translateY],
                    scale: row().scale,
                  }}
                  accessibilityElementsHidden={row().exiting}
                  importantForAccessibility={row().exiting ? "no-hide-descendants" : undefined}
                >
                  {ensureContent(row())}
                </View>
              )}
            </Each>
          </View>
        </AnimatedListContext.Provider>
      }
    >
      {() => (
        <AnimatedListContext.Provider value={staticContext}>
          <View
            testID={props.testID}
            ref={(node: ViewRef) => {
              rootRef = node;
            }}
            class={classes()}
            style={look.rootStyle}
          >
            {props.children as JSX.Element | JSX.Element[] | undefined}
          </View>
        </AnimatedListContext.Provider>
      )}
    </If>
  );
}

/**
 * ToneAnimatedItem: wrapper for rows. Inside a data-driven list it renders
 * only the plain styled wrapper (the list animates the row); standalone or
 * inside a static list it plays the spring entrance from 6pt/0.98/0 unless
 * it belongs to the static list's first wave or motion is instant.
 */
export function ToneAnimatedItem(props: ToneAnimatedItemProps) {
  const look = animatedListLook();
  const listContext = AnimatedListContext();
  const classes = () => [props.className, props.class].filter(Boolean).join(" ") || undefined;

  if (listContext.managed) {
    return (
      <View
        testID={props.testID}
        class={classes()}
        style={read(props.style)}
        sharedElement={props.layoutId}
      >
        {props.children}
      </View>
    );
  }

  const settled = untracked(() => listContext.initialWave());
  const spec = untracked(() => resolveAnimatedListMotion(look.state(), props.staggerIndex ?? 0));
  const start = settled ? spec.enterTo : spec.enterFrom;
  const opacity = untracked(() => createAnimatedValue(start.opacity));
  const translateY = untracked(() => createAnimatedValue(start.translateY));
  const scale = untracked(() => createAnimatedValue(start.scale));
  let alive = true;
  let timer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    alive = false;
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    opacity.stop();
    translateY.stop();
    scale.stop();
  });

  if (!settled && !spec.instant) {
    const run = () => {
      if (!alive) return;
      if (spec.reduced) {
        void opacity.timing(spec.enterTo.opacity, {
          duration: spec.enterMs,
          easing: spec.enterEasing,
        });
        return;
      }
      const spring = spec.spring ?? ANIMATED_LIST_GENTLE_SPRING;
      void opacity.spring(spec.enterTo.opacity, spring);
      void translateY.spring(spec.enterTo.translateY, spring);
      void scale.spring(spec.enterTo.scale, spring);
    };
    if (spec.enterDelayMs > 0) {
      timer = setTimeout(() => {
        timer = undefined;
        run();
      }, spec.enterDelayMs);
    } else {
      run();
    }
  }

  return (
    <View
      testID={props.testID}
      class={classes()}
      sharedElement={props.layoutId}
      style={{
        ...(read(props.style) ?? {}),
        opacity,
        translate: [0, translateY],
        scale,
      }}
    >
      {props.children}
    </View>
  );
}

export type AnimatedListProps<T = unknown> = ToneAnimatedListProps<T>;
export type AnimatedItemProps = ToneAnimatedItemProps;
export { ToneAnimatedList as AnimatedList, ToneAnimatedItem as AnimatedItem };

export default ToneAnimatedList;
