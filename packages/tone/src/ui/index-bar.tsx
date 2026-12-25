/**
 * ToneIndexBar — Tone UI's A–Z / city / contacts indexed list on NSH Views,
 * `Scroll` and keymap-free focus handling (bucket B: View/Text + Scroll).
 *
 * Renders a clipped `.tone-card` (default height 360pt, or `"100%"`/custom
 * number) holding a vertical `Scroll` of grouped sections with sticky
 * headers (unless `stickyHeaders={false}`), default 46pt rows (label + meta,
 * hover fill, focus ring) or a custom `renderItem`, an end-side floating
 * index rail of letter keys, and a centered floating glass indicator bubble
 * shown while jumping or scrubbing.
 *
 * Behavior: pressing or dragging across rail keys (and ArrowDown/ArrowUp/
 * Home/End on a focused key, clamped) scrolls the list to the section's top
 * offset (instant, animated off), moves the current highlight, fires
 * `onActiveChange` on change and shows the bubble (auto-hides after 550ms
 * for a click/key, 320ms after a scrub ends). Scrolling the list selects the
 * last section whose top is within the viewport top + 4pt, and the last
 * section when scrolled to the bottom; programmatic jumps keep the chosen
 * key even when the scroll offset clamps short near the end. Rail keys use
 * roving focus (`focusable` only on the current key).
 *
 * NSH deviations are documented in `docs-site/src/content/api/index-bar.*.md`:
 * no Motion spring scale/fade on the bubble (it mounts/unmounts statically),
 * no haptic engine, the rail sits on the right (no logical end inset), no
 * pointer capture while scrubbing (leaving the rail ends the scrub), and
 * items without `onItemClick` render as plain non-interactive rows.
 */
import {
  cleanup,
  effect,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type KeyEvent,
  type MouseEvent,
  type ScrollEvent,
  type ScrollRef,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  indexBarLook,
  read,
  resolveIndexBarActiveIndex,
  resolveIndexBarAtBottom,
  resolveIndexBarKeyTarget,
  resolveIndexBarRailLabel,
  type Live,
} from "../looks";

export interface ToneIndexItem {
  id: string;
  label: string;
  /** Optional trailing meta text (e.g. count, phone number, city code). */
  meta?: string;
}

export interface ToneIndexSection<T extends ToneIndexItem = ToneIndexItem> {
  /** Index key shown on the rail (e.g. "A", "B", "#"). */
  index: string;
  /** Section heading; falls back to `index`. */
  title?: string;
  items: ReadonlyArray<T>;
}

export interface ToneIndexBarProps<T extends ToneIndexItem = ToneIndexItem> {
  /** Grouped sections to render (reactive). */
  sections: ReadonlyArray<ToneIndexSection<T>>;
  /** List height (default `360`); a number or CSS size such as `"100%"`. */
  height?: Live<number | string | undefined>;
  /** Keep section headings sticky at the top while scrolling (default `true`). */
  stickyHeaders?: Live<boolean | undefined>;
  /** Item click handler (makes default rows interactive). */
  onItemClick?: (item: T, sectionIndex: string) => void;
  /** Custom row renderer replacing the default label/meta row. */
  renderItem?: (item: T, sectionIndex: string) => JSX.Element;
  /** Fired whenever the active index letter changes via scroll or rail. */
  onActiveChange?: (index: string) => void;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Reader name override for the index rail (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root style merged over the card surface (NSH addition). */
  style?: Live<ViewStyle | undefined>;
  /** Root testID; parts `${testID}-scroll`, `-content`, `-section-${index}`, `-header-${index}`, `-heading-${index}`, `-item-${id}`, `-item-${id}-label`, `-item-${id}-meta`, `-rail`, `-key-${index}`, `-key-${index}-text`, `-bubble-wrap`, `-bubble`, `-bubble-text`. */
  testID?: string;
}

const BUBBLE_CLICK_MS = 550;
const BUBBLE_SCRUB_END_MS = 320;
const JUMP_GUARD_MS = 120;

/**
 * ToneIndexBar: an indexed grouped list with sticky headers, an interactive
 * index rail and a floating indicator bubble.
 */
export function ToneIndexBar<T extends ToneIndexItem = ToneIndexItem>(
  props: ToneIndexBarProps<T>,
) {
  const initialSections = read(props.sections) ?? [];
  const activeIndex = signal(initialSections[0]?.index ?? "");
  const bubbleLetter = signal<string | null>(null);
  const scrubbing = signal(false);
  const hoveredKey = signal<string | null>(null);
  const offsets = new Map<string, number>();
  const keyRefs = new Map<string, ViewRef>();
  let scrollRef: ScrollRef | undefined;
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
  let guardTimer: ReturnType<typeof setTimeout> | undefined;
  let programmaticTarget: string | null = null;

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const sections = (): ReadonlyArray<ToneIndexSection<T>> => read(props.sections) ?? [];
  const locale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const railLabel = () => resolveIndexBarRailLabel(locale(), props.accessibilityLabel);

  const look = indexBarLook({
    height: () => read(props.height),
    stickyHeaders: () => read(props.stickyHeaders),
    style: () => read(props.style),
  });

  const clearBubbleTimer = () => {
    if (bubbleTimer !== undefined) {
      clearTimeout(bubbleTimer);
      bubbleTimer = undefined;
    }
  };
  const clearGuardTimer = () => {
    if (guardTimer !== undefined) {
      clearTimeout(guardTimer);
      guardTimer = undefined;
    }
  };
  cleanup(() => {
    clearBubbleTimer();
    clearGuardTimer();
  });

  // Keep the active key valid when sections are replaced or emptied.
  effect(() => {
    const list = sections();
    const current = activeIndex();
    if (list.length === 0) {
      if (current !== "") activeIndex.set("");
      return;
    }
    if (!list.some((sec) => sec.index === current)) {
      activeIndex.set(list[0]!.index);
    }
  });

  const setActive = (key: string, notify: boolean) => {
    if (key === activeIndex()) return;
    activeIndex.set(key);
    if (notify) props.onActiveChange?.(key);
  };

  const focusKey = (key: string) => {
    const run = () => keyRefs.get(key)?.focus();
    run();
    setTimeout(run, 0);
  };

  const jumpToIndex = (key: string, showBubble: boolean) => {
    const y = offsets.get(key);
    if (typeof y === "number" && Number.isFinite(y) && scrollRef) {
      programmaticTarget = key;
      clearGuardTimer();
      guardTimer = setTimeout(() => {
        guardTimer = undefined;
        programmaticTarget = null;
      }, JUMP_GUARD_MS);
      scrollRef.scrollTo({ y: Math.max(0, y), animated: false });
    }
    setActive(key, true);
    if (showBubble) {
      bubbleLetter.set(key);
      clearBubbleTimer();
      if (!scrubbing()) {
        bubbleTimer = setTimeout(() => {
          bubbleTimer = undefined;
          bubbleLetter.set(null);
        }, BUBBLE_CLICK_MS);
      }
    }
  };

  const startScrub = (key: string) => {
    scrubbing.set(true);
    clearBubbleTimer();
    jumpToIndex(key, true);
  };

  const endScrub = () => {
    if (!scrubbing()) return;
    scrubbing.set(false);
    clearBubbleTimer();
    bubbleTimer = setTimeout(() => {
      bubbleTimer = undefined;
      bubbleLetter.set(null);
    }, BUBBLE_SCRUB_END_MS);
  };

  const handleScroll = (e: ScrollEvent) => {
    if (scrubbing()) return;
    if (programmaticTarget !== null) {
      const target = programmaticTarget;
      programmaticTarget = null;
      clearGuardTimer();
      setActive(target, true);
      return;
    }
    const list = sections();
    const indices = list.map((sec) => sec.index);
    const values = list.map((sec) => offsets.get(sec.index));
    const atBottom = resolveIndexBarAtBottom(e.offset.y, e.size.height, e.contentSize.height);
    const next = resolveIndexBarActiveIndex(indices, values, e.offset.y, atBottom);
    if (next) setActive(next, true);
  };

  const handleKeySelect = (key: string) => {
    jumpToIndex(key, true);
    focusKey(key);
  };

  const handleKeyEnter = (key: string, e: MouseEvent) => {
    hoveredKey.set(key);
    if (e && e.pressedButton != null) {
      // Dragging across keys (or entering the rail with the button held).
      if (!scrubbing()) scrubbing.set(true);
      clearBubbleTimer();
      jumpToIndex(key, true);
    } else if (scrubbing()) {
      // The pointer is moving with no button held: the scrub has ended.
      endScrub();
    }
  };

  const handleKeyMove = (key: string, e: MouseEvent) => {
    if (e && e.pressedButton != null) {
      if (!scrubbing()) scrubbing.set(true);
      clearBubbleTimer();
      jumpToIndex(key, true);
    } else if (scrubbing()) {
      endScrub();
    }
  };

  const handleRailKeyDown = (e: KeyEvent, key: string) => {
    const list = sections();
    if (list.length === 0) return;
    const current = list.findIndex((sec) => sec.index === key);
    const target = resolveIndexBarKeyTarget(current < 0 ? 0 : current, list.length, e.key);
    if (target === null) return;
    const sec = list[target];
    if (!sec) return;
    jumpToIndex(sec.index, true);
    focusKey(sec.index);
  };

  const renderSection = (sec: () => ToneIndexSection<T>): JSX.Element => (
    <View
      testID={base(`section-${sec().index}`)}
      role="group"
      accessibilityLabel={sec().title ?? sec().index}
      style={look.sectionStyle}
      onLayout={(e) => {
        offsets.set(sec().index, e.bounds.origin.y);
      }}
    >
      <View testID={base(`header-${sec().index}`)} role="header" style={look.headerStyle()}>
        <Text testID={base(`heading-${sec().index}`)} style={look.headerTextStyle}>
          {sec().title ?? sec().index}
        </Text>
      </View>
      <Each of={sec().items} key={(it) => it.id}>
        {(item, index) => renderItemRow(item, () => sec().index, index)}
      </Each>
    </View>
  );

  const renderItemRow = (
    item: () => T,
    sectionIndex: () => string,
    index: () => number,
  ): JSX.Element => (
    <If when={props.renderItem} else={renderDefaultRow(item, sectionIndex, index)}>
      {(render) => (
        <View testID={base(`item-${item().id}`)} style={look.itemWrapStyle(index())}>
          {render()(item(), sectionIndex())}
        </View>
      )}
    </If>
  );

  const renderDefaultRow = (
    item: () => T,
    sectionIndex: () => string,
    index: () => number,
  ): JSX.Element => (
    <View
      testID={base(`item-${item().id}`)}
      role={props.onItemClick ? "button" : undefined}
      focusable={!!props.onItemClick}
      accessibilityLabel={item().meta ? `${item().label}, ${item().meta}` : item().label}
      onPress={props.onItemClick ? () => props.onItemClick?.(item(), sectionIndex()) : undefined}
      style={look.itemStyle(index())}
      hoverStyle={look.itemHoverStyle}
      focusVisibleStyle={look.itemFocusVisibleStyle}
    >
      <Text testID={base(`item-${item().id}-label`)} style={look.itemLabelStyle}>
        {item().label}
      </Text>
      <If when={!!item().meta}>
        <Text testID={base(`item-${item().id}-meta`)} style={look.itemMetaStyle}>
          {item().meta}
        </Text>
      </If>
    </View>
  );

  const renderRailKey = (sec: () => ToneIndexSection<T>): JSX.Element => {
    const current = () => activeIndex() === sec().index;
    return (
      <View
        testID={base(`key-${sec().index}`)}
        ref={(nodeRef: unknown) => {
          const key = sec().index;
          if (nodeRef) keyRefs.set(key, nodeRef as ViewRef);
          else keyRefs.delete(key);
        }}
        role="button"
        focusable={current()}
        accessibilityLabel={sec().title ?? sec().index}
        accessibilityState={{ current: current() }}
        onPressDown={() => startScrub(sec().index)}
        onPressUp={() => endScrub()}
        onMouseUp={() => endScrub()}
        onPress={() => handleKeySelect(sec().index)}
        onMouseEnter={(e: MouseEvent) => handleKeyEnter(sec().index, e)}
        onMouseMove={(e: MouseEvent) => handleKeyMove(sec().index, e)}
        onMouseLeave={() => {
          if (hoveredKey() === sec().index) hoveredKey.set(null);
        }}
        onKeyDown={(e: KeyEvent) => handleRailKeyDown(e, sec().index)}
        style={look.railKeyStyle(current())}
        focusVisibleStyle={look.railKeyFocusVisibleStyle}
      >
        <Text
          testID={base(`key-${sec().index}-text`)}
          style={look.railKeyTextStyle(current(), hoveredKey() === sec().index)}
        >
          {sec().index}
        </Text>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <Scroll
        ref={(node: ScrollRef) => {
          scrollRef = node;
        }}
        testID={base("scroll")}
        style={look.scrollStyle}
        onScroll={handleScroll}
      >
        <View testID={base("content")} style={look.contentStyle}>
          <Each of={sections()} key={(sec) => sec.index}>
            {(sec) => renderSection(sec)}
          </Each>
        </View>
      </Scroll>
      <View
        testID={base("rail")}
        role="navigation"
        accessibilityLabel={railLabel()}
        style={look.railStyle}
        onMouseUp={() => endScrub()}
        onMouseLeave={() => {
          if (scrubbing()) endScrub();
        }}
      >
        <Each of={sections()} key={(sec) => sec.index}>
          {(sec) => renderRailKey(sec)}
        </Each>
      </View>
      <If when={bubbleLetter()}>
        {(letter) => (
          <View testID={base("bubble-wrap")} style={look.bubbleWrapStyle}>
            <View testID={base("bubble")} accessibilityLiveRegion="polite" style={look.bubbleStyle}>
              <Text testID={base("bubble-text")} style={look.bubbleTextStyle}>
                {letter()}
              </Text>
            </View>
          </View>
        )}
      </If>
    </View>
  );
}

export type IndexBarProps<T extends ToneIndexItem = ToneIndexItem> = ToneIndexBarProps<T>;
export type IndexItem = ToneIndexItem;
export type IndexSection<T extends ToneIndexItem = ToneIndexItem> = ToneIndexSection<T>;
export const IndexBar = ToneIndexBar;
export default ToneIndexBar;
