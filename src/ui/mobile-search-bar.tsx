/**
 * ToneMobileSearchBar — Tone UI's native-grade mobile search bar on NSH
 * Views, `nsh/base` Input and Scroll, ToneIcon and keymap (bucket B:
 * Input + Button).
 *
 * Renders a `role="search"` root with a 40pt pill field (subtle fill that
 * becomes a surface with accent edge and 3pt focus halo when focused), a
 * 15pt search glyph, a 16px-under-640pt / 14pt-above input, a 20pt circular
 * clear button and an optional trailing Cancel button (`showCancel`:
 * `"focus"` default, `"always"`, `"never"`). While focused, a floating panel
 * 10pt below the field shows either suggestion rows (`role="listbox"` /
 * `role="option"`, active highlight, 44pt rows) while typing, or recent and
 * trending pill groups (header with optional clear-recent button) while the
 * query is empty. Keyboard: Down/Up cycle suggestions through keymap while
 * the input is focused, Enter picks the active suggestion or submits the
 * trimmed query through IME-safe `onSubmit`, Escape cancels through
 * `onKeyPress`. Picking a term updates the value, calls
 * `onSelectSuggestion`/`onSubmit`, blurs and reports focus false.
 *
 * NSH deviations are documented in `docs-site/src/content/api/mobile-search-bar.*.md`:
 * cancel and clear appear/disappear without the Motion spring/slide/fade
 * transitions, the search input is a labelled textbox (no combobox role,
 * `aria-controls` or `aria-activedescendant`), active-suggestion navigation is
 * driven by focus-scoped keymap bindings, recent/hot/hot glyphs use bundled
 * icons, and there is no forwarded DOM ref (an internal `InputRef` is used
 * for blur/refocus).
 */
import {
  cleanup,
  effect,
  keymap,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type InputRef,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Input } from "nsh/base";
import {
  isChineseLocale,
  mobileSearchBarLook,
  nextMobileSearchSuggestionIndex,
  read,
  resolveMobileSearchCancelLabel,
  resolveMobileSearchPanelMode,
  resolveMobileSearchPlaceholder,
  shouldShowMobileSearchCancel,
  toneColor,
  type Live,
  type MobileSearchCancelMode,
  type MobileSearchPanelMode,
} from "../looks";
import { ToneIcon } from "../icons";

export type { MobileSearchCancelMode, MobileSearchPanelMode };

export interface ToneMobileSearchBarProps {
  /** Controlled query text. */
  value?: string;
  /** Initial uncontrolled query text (default `""`). */
  defaultValue?: string;
  /** Query changed (typing, clear, cancel, suggestion/term pick). */
  onChange?: (value: string) => void;
  /** Enter without an active suggestion, or a picked term (trimmed for plain submit). */
  onSubmit?: (value: string) => void;
  /** Cancel pressed (button or Escape); also clears the value and blurs. */
  onCancel?: () => void;
  /** Focus entered or left the search bar. */
  onFocusChange?: (focused: boolean) => void;
  /** Field placeholder and input accessible label override. */
  placeholder?: string;
  /** Trailing Cancel label override. */
  cancelLabel?: string;
  /** When Cancel shows: `"focus"` (default; focused or non-empty), `"always"`, `"never"`. */
  showCancel?: MobileSearchCancelMode;
  /** Recent queries shown as pills when focused with an empty query. */
  recentSearches?: ReadonlyArray<string>;
  /** Clear-recent button handler; shows the trash button when given. */
  onClearRecent?: () => void;
  /** Trending queries shown as pills when focused with an empty query. */
  hotSearches?: ReadonlyArray<string>;
  /** Live suggestions shown as listbox rows while the query is non-empty. */
  suggestions?: ReadonlyArray<string>;
  /** Called when a suggestion, recent or hot term is picked. */
  onSelectSuggestion?: (query: string) => void;
  /** Disable the field (dimmed 45%). */
  disabled?: boolean;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Reader label for the root search region (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root style merged over the relative root (NSH addition). */
  style?: Live<ViewStyle | undefined>;
  /** Root testID; parts `${testID}-field`, `-input`, `-clear`, `-cancel`, `-panel`, `-panel-scroll`, `-listbox`, `-suggestion-${index}`, `-recent`/`-recent-heading`/`-recent-clear`/`-recent-${index}`, `-hot`/`-hot-heading`/`-hot-${index}`. */
  testID?: string;
}

/**
 * ToneMobileSearchBar: a pill search field with clear, optional Cancel,
 * suggestion listbox and recent/trending discovery panels.
 */
export function ToneMobileSearchBar(props: ToneMobileSearchBarProps) {
  const internalValue = signal(props.defaultValue ?? "");
  const focused = signal(false);
  const composing = signal(false);
  const activeSuggestion = signal(-1);
  const hoveredControl = signal<string | null>(null);
  let inputRef: InputRef | undefined;
  let unbindDown: (() => void) | undefined;
  let unbindUp: (() => void) | undefined;

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const current = (): string =>
    props.value !== undefined ? String(read(props.value) ?? "") : internalValue();
  const disabled = () => !!read(props.disabled);
  const locale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const zh = () => isChineseLocale(locale());
  const recent = (): ReadonlyArray<string> => read(props.recentSearches) ?? [];
  const hot = (): ReadonlyArray<string> => read(props.hotSearches) ?? [];
  const suggestions = (): ReadonlyArray<string> => read(props.suggestions) ?? [];

  const placeholder = () => resolveMobileSearchPlaceholder(locale(), read(props.placeholder));
  const cancelLabel = () => resolveMobileSearchCancelLabel(locale(), read(props.cancelLabel));
  const clearLabel = () => (zh() ? "清空搜索" : "Clear search");
  const clearRecentLabel = () => (zh() ? "清空最近搜索" : "Clear recent searches");
  const recentTitle = () => (zh() ? "最近搜索" : "Recent");
  const hotTitle = () => (zh() ? "热门搜索" : "Trending");
  const suggestionsLabel = () => (zh() ? "搜索建议" : "Search suggestions");

  const panelMode = (): MobileSearchPanelMode =>
    resolveMobileSearchPanelMode(current(), recent().length, hot().length, suggestions().length);
  const showPanel = (): boolean => focused() && panelMode() !== "none";
  const showCancel = () =>
    shouldShowMobileSearchCancel(
      read(props.showCancel),
      focused(),
      current().length > 0,
    );

  const look = mobileSearchBarLook({
    focused,
    disabled,
    hasQuery: () => current().length > 0,
    style: () => read(props.style),
  });

  const unbindNav = () => {
    if (unbindDown) {
      unbindDown();
      unbindDown = undefined;
    }
    if (unbindUp) {
      unbindUp();
      unbindUp = undefined;
    }
  };
  cleanup(unbindNav);

  const moveSuggestion = (delta: 1 | -1) => {
    if (composing() || panelMode() !== "suggestions") return;
    const len = suggestions().length;
    if (len <= 0) return;
    activeSuggestion.set(
      nextMobileSearchSuggestionIndex(activeSuggestion(), len, delta),
    );
  };

  const bindNav = () => {
    if (unbindDown) return;
    unbindDown = keymap.bind(
      "down",
      () => {
        moveSuggestion(1);
      },
      { when: "always", forFocus: true },
    );
    unbindUp = keymap.bind(
      "up",
      () => {
        moveSuggestion(-1);
      },
      { when: "always", forFocus: true },
    );
  };

  const setFocusState = (next: boolean) => {
    if (focused() === next) return;
    focused.set(next);
    props.onFocusChange?.(next);
  };

  const endFocus = () => {
    const wasFocused = focused();
    if (wasFocused) focused.set(false);
    props.onFocusChange?.(false);
  };

  const updateValue = (next: string) => {
    if (props.value === undefined) internalValue.set(next);
    props.onChange?.(next);
  };

  const handleCancel = () => {
    updateValue("");
    endFocus();
    inputRef?.blur();
    props.onCancel?.();
  };

  const handlePickTerm = (term: string) => {
    updateValue(term);
    props.onSelectSuggestion?.(term);
    props.onSubmit?.(term);
    endFocus();
    inputRef?.blur();
  };

  const handleSubmit = () => {
    if (composing()) return;
    if (panelMode() === "suggestions") {
      const idx = activeSuggestion();
      const picked = idx >= 0 ? suggestions()[idx] : undefined;
      if (picked !== undefined) {
        handlePickTerm(picked);
        return;
      }
    }
    props.onSubmit?.(current().trim());
    endFocus();
    inputRef?.blur();
  };

  const handleKeyPress = (e: { key: string }) => {
    if (e.key !== "Escape" || composing()) return;
    handleCancel();
  };

  const handleClear = () => {
    updateValue("");
    setTimeout(() => {
      inputRef?.focus();
    }, 0);
  };

  // Reset the active suggestion whenever the query or suggestions change.
  effect(() => {
    current();
    suggestions();
    activeSuggestion.set(-1);
  });

  const renderClear = (): JSX.Element | null => {
    if (current().length === 0 || disabled()) return null;
    return (
      <View
        testID={base("clear")}
        role="button"
        accessibilityLabel={clearLabel()}
        onPress={handleClear}
        onMouseEnter={() => hoveredControl.set("clear")}
        onMouseLeave={() => {
          if (hoveredControl() === "clear") hoveredControl.set(null);
        }}
        hitSlop={look.clearHitSlop}
        style={look.clearButtonStyle}
        hoverStyle={look.clearHoverStyle}
        focusVisibleStyle={look.clearFocusVisibleStyle}
      >
        <ToneIcon
          name="x"
          size={11}
          tint={toneColor(hoveredControl() === "clear" ? "tone-ink" : "tone-ink-muted")}
        />
      </View>
    );
  };

  const renderCancel = (): JSX.Element | null => {
    if (!showCancel()) return null;
    return (
      <View
        testID={base("cancel")}
        role="button"
        accessibilityLabel={cancelLabel()}
        onPress={handleCancel}
        onMouseEnter={() => hoveredControl.set("cancel")}
        onMouseLeave={() => {
          if (hoveredControl() === "cancel") hoveredControl.set(null);
        }}
        style={look.cancelStyle()}
        focusVisibleStyle={look.cancelFocusVisibleStyle}
      >
        <Text style={look.cancelTextStyle(hoveredControl() === "cancel")}>
          {cancelLabel()}
        </Text>
      </View>
    );
  };

  const chip = (
    section: "recent" | "hot",
    term: string,
    index: number,
  ): JSX.Element => {
    const key = `${section}:${index}`;
    return (
      <View
        testID={base(`${section}-${index}`)}
        role="button"
        accessibilityLabel={term}
        onPress={() => handlePickTerm(term)}
        onMouseEnter={() => hoveredControl.set(key)}
        onMouseLeave={() => {
          if (hoveredControl() === key) hoveredControl.set(null);
        }}
        style={look.chipStyle()}
        hoverStyle={look.chipHoverStyle}
        focusVisibleStyle={look.chipFocusVisibleStyle}
      >
        <Text style={look.chipTextStyle(hoveredControl() === key)}>{term}</Text>
      </View>
    );
  };

  const renderSectionHeader = (
    section: "recent" | "hot",
    icon: "clock" | "arrow-up-right",
    title: string,
    trailing?: JSX.Element,
  ) => (
    <View style={look.sectionHeaderStyle}>
      <View style={look.sectionTitleRowStyle}>
        <View style={look.suggestionIconWrapStyle}>
          <ToneIcon name={icon} size={12} tint={toneColor("tone-ink-muted")} />
        </View>
        <Text
          testID={base(`${section}-heading`)}
          style={look.sectionTitleStyle}
        >
          {title}
        </Text>
      </View>
      {trailing ?? null}
    </View>
  );

  const renderSuggestions = (): JSX.Element => {
    const list = suggestions();
    return (
      <View
        testID={base("listbox")}
        role="listbox"
        accessibilityLabel={suggestionsLabel()}
        style={look.suggestionsListStyle}
      >
        {list.map((item, index) => {
          const active = activeSuggestion() === index;
          return (
            <View style={look.suggestionWrapStyle(index)}>
              <View
                testID={base(`suggestion-${index}`)}
                role="option"
                accessibilityLabel={item}
                accessibilityState={{ selected: active }}
                onPress={() => handlePickTerm(item)}
                onMouseEnter={() => activeSuggestion.set(index)}
                style={look.suggestionStyle(active)}
                focusVisibleStyle={look.suggestionFocusVisibleStyle}
              >
                <View style={look.suggestionIconWrapStyle}>
                  <ToneIcon name="search" size={13} tint={toneColor("tone-ink-faint")} />
                </View>
                <Text style={look.suggestionTextStyle}>{item}</Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderDiscovery = (): JSX.Element => {
    const recentList = recent();
    const hotList = hot();
    return (
      <>
        {recentList.length > 0 ? (
          <View testID={base("recent")} style={look.sectionStyle}>
            {renderSectionHeader(
              "recent",
              "clock",
              recentTitle(),
              props.onClearRecent ? (
                <View
                  testID={base("recent-clear")}
                  role="button"
                  accessibilityLabel={clearRecentLabel()}
                  focusable={false}
                  onPress={() => props.onClearRecent?.()}
                  onMouseEnter={() => hoveredControl.set("recent-clear")}
                  onMouseLeave={() => {
                    if (hoveredControl() === "recent-clear") hoveredControl.set(null);
                  }}
                  hitSlop={look.clearRecentHitSlop}
                  style={look.clearRecentStyle}
                  hoverStyle={look.clearRecentHoverStyle}
                  focusVisibleStyle={look.clearRecentFocusVisibleStyle}
                >
                  <ToneIcon
                    name="trash"
                    size={12}
                    tint={toneColor(
                      hoveredControl() === "recent-clear"
                        ? "tone-ink"
                        : "tone-ink-faint",
                    )}
                  />
                </View>
              ) : undefined,
            )}
            <View style={look.chipsWrapStyle}>
              {recentList.map((term, index) => chip("recent", term, index))}
            </View>
          </View>
        ) : null}
        {hotList.length > 0 ? (
          <View testID={base("hot")} style={look.sectionStyle}>
            {renderSectionHeader("hot", "arrow-up-right", hotTitle())}
            <View style={look.chipsWrapStyle}>
              {hotList.map((term, index) => chip("hot", term, index))}
            </View>
          </View>
        ) : null}
      </>
    );
  };

  const renderPanel = (): JSX.Element | null => {
    if (!showPanel()) return null;
    return (
      <View testID={base("panel")} style={look.panelStyle}>
        <Scroll
          testID={base("panel-scroll")}
          style={look.panelScrollStyle(240)}
          contentStyle={look.panelContentStyle}
        >
          {panelMode() === "suggestions" ? renderSuggestions() : renderDiscovery()}
        </Scroll>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      role="search"
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      style={look.rootStyle}
      onFocusIn={() => setFocusState(true)}
      onFocusOut={() => setFocusState(false)}
    >
      <View style={look.rowStyle}>
        <View testID={base("field")} style={look.fieldStyle}>
          <View style={look.searchIconWrapStyle}>
            <ToneIcon name="search" size={15} tint={toneColor("tone-ink-faint")} />
          </View>
          <Input
            ref={(node: InputRef) => {
              inputRef = node;
            }}
            testID={base("input")}
            value={current()}
            placeholder={placeholder()}
            accessibilityLabel={placeholder()}
            disabled={disabled()}
            returnKeyType="search"
            style={look.inputStyle}
            focusStyle={{}}
            disabledStyle={{ opacity: 1 }}
            onChange={(e) => updateValue(e.value)}
            onSubmit={handleSubmit}
            onKeyPress={handleKeyPress}
            onCompositionChange={(e) => composing.set(e.composing)}
            onFocus={() => {
              setFocusState(true);
              bindNav();
            }}
            onBlur={() => {
              unbindNav();
            }}
          />
          {renderClear()}
        </View>
        {renderCancel()}
      </View>
      {renderPanel()}
    </View>
  );
}

export type MobileSearchBarProps = ToneMobileSearchBarProps;
export const MobileSearchBar = ToneMobileSearchBar;
export default ToneMobileSearchBar;
