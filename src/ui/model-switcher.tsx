/**
 * ToneModelSwitcher — Tone UI's searchable, grouped AI model selector on NSH
 * Views, `nsh/base` Button/Input/Popover, ToneBadge, ToneIcon, ToneSlider,
 * ToneSwitch and ToneSheet (bucket B: Menu/Select).
 *
 * The trigger is a secondary Tone button showing the active model label,
 * optional neutral badge and a 13pt chevron rotating while open. On desktop
 * (or when `mobileSheet` is off) a floating popover holds an optional sm
 * search field (enabled by `searchable` or more than five models), a 240pt
 * scrollable listbox of provider/group sections (10pt rounded option rows
 * with label, badge, description, mono context window and selected check),
 * and an optional parameter block (0–2 temperature slider + extended
 * reasoning switch) separated by a subtle top rule. With `mobileSheet` on a
 * viewport under 768pt the same panel opens in a bottom ToneSheet.
 *
 * Keyboard: opening focuses the search field (or the selected/first enabled
 * option); Down/Up on search enters the list and moves through enabled
 * options, Enter in search picks the active/first matching option, options
 * handle Down/Up/Home/End, Enter/Space presses and Escape closes.
 *
 * NSH deviations are documented in `docs-site/src/content/api/model-switcher.*.md`:
 * the search field is a labelled textbox rather than a combobox with
 * `aria-activedescendant` (NSH Input owns its role and exposes no aria
 * props), listbox navigation is focus-based instead of virtual active-index,
 * and Home/End stay with the search caret while the field is focused.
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
  windowSize,
  type InputRef,
  type JSX,
  type KeyEvent,
  type ViewStyle,
} from "nsh";
import { Button, Input, Popover } from "nsh/base";
import {
  buttonLook,
  filterModelOptions,
  flattenModelGroups,
  groupModelOptions,
  isModelSwitcherSearchable,
  modelSwitcherLook,
  read,
  resolveModelEmptyMessage,
  shouldShowModelParams,
  toneColor,
  withModelReasoning,
  withModelTemperature,
  type Live,
  type ToneModelGroup,
  type ToneModelOption,
  type ToneModelParams,
  type ToneModelSwitcherSize,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneSheet } from "./sheet";
import { ToneSlider } from "./slider";
import { ToneSwitch } from "./switch";

export type {
  ToneModelGroup,
  ToneModelOption,
  ToneModelParams,
  ToneModelSwitcherSize,
};

export interface ToneModelSwitcherProps {
  /** Models to choose from, in display order. */
  models: ReadonlyArray<ToneModelOption>;
  /** Controlled active model value. */
  value: string;
  /** Called with the chosen model value when an enabled option is pressed. */
  onValueChange: (value: string) => void;
  /** Current tuning parameters (temperature/reasoning) for the parameter block. */
  params?: ToneModelParams;
  /** Called with the next params object from the slider/switch; shows the block by default. */
  onParamsChange?: (next: ToneModelParams) => void;
  /** Force showing/hiding the parameter block (default: shown when `onParamsChange` is given). */
  showParams?: boolean;
  /** Show the search field (default: more than five models). */
  searchable?: boolean;
  /** Controlled popup visibility; without it the switcher owns it from `defaultOpen`. */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Called whenever the popup opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Disable the trigger; also forces the panel closed and dims the button. */
  disabled?: boolean;
  /** Open the panel in a bottom sheet instead of a popover under 768pt (default false). */
  mobileSheet?: boolean;
  /** Shown when no model matches `value` (falls back to `value`). */
  placeholder?: string;
  /** Override the empty/no-match message. */
  emptyMessage?: string;
  /** Trigger size: `md` (default, 32pt) or `sm` (28pt), mirroring Tone buttons. */
  size?: ToneModelSwitcherSize;
  /** Preferred popover side (default `bottom`; the base popover flips when out of room). */
  side?: "top" | "bottom";
  /** Reader name of the trigger and listbox (default "Select model / 选择模型"). */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra trigger classes. */
  className?: string;
  /** Extra trigger classes (alias of `className`). */
  class?: string;
  /** Extra panel classes (popover popup or sheet panel). */
  contentClassName?: string;
  /** Root trigger testID; parts are `${testID}-trigger`, `-trigger-label`, `-panel`, `-search`, `-clear`, `-listbox`, `-group-N`, `-option-VALUE`, `-empty`, `-params`, `-temperature`, `-reasoning`, `-sheet`. */
  testID?: string;
  /** Extra trigger style merged over the secondary button layout. */
  style?: Live<ViewStyle | undefined>;
}

function safeOptionId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

/**
 * ToneModelSwitcher: a searchable, grouped model selector with parameter
 * tuning (temperature + reasoning) and an optional bottom sheet on narrow
 * viewports.
 */
export function ToneModelSwitcher(props: ToneModelSwitcherProps) {
  const internalOpen = signal(!!props.defaultOpen);
  const query = signal("");
  const activeValue = signal<string | null>(null);
  const composing = signal(false);
  const optionRefs = new Map<string, { focus(): void }>();
  let searchRef: InputRef | undefined;
  let unbindDown: (() => void) | undefined;
  let unbindUp: (() => void) | undefined;

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => resolvedLocale().trim().toLowerCase().startsWith("zh");
  const disabled = () => !!props.disabled;
  const size = (): ToneModelSwitcherSize => props.size ?? "md";
  const side = (): "top" | "bottom" => props.side ?? "bottom";
  const models = (): ReadonlyArray<ToneModelOption> => read(props.models) ?? [];
  const params = (): ToneModelParams => read(props.params) ?? {};
  const currentValue = () => read(props.value) ?? "";
  const useSheet = () => !!props.mobileSheet && windowSize().width < 768;
  const isOpen = () =>
    !disabled() && (props.open !== undefined ? !!props.open : internalOpen());
  const enableSearch = () =>
    isModelSwitcherSearchable(models(), read(props.searchable));
  const showParams = () =>
    shouldShowModelParams(read(props.showParams), props.onParamsChange);
  const emptyMessage = () =>
    resolveModelEmptyMessage(models().length, isZh(), read(props.emptyMessage));
  const activeModel = (): ToneModelOption | undefined =>
    models().find((item) => item.value === currentValue()) ?? models()[0];

  const look = modelSwitcherLook({
    size,
    open: isOpen,
    disabled,
    hasQuery: () => query().length > 0,
    style: () => read(props.style),
  });

  const triggerLook = buttonLook("secondary", {
    size: () => (size() === "sm" ? "sm" : "md"),
    disabled,
    style: () => look.triggerStyle,
  });
  const clearLook = buttonLook("ghost", {
    size: "icon-xs",
    style: { width: 24, height: 24, minWidth: 24, paddingHorizontal: 0 },
  });

  const filtered = (): ToneModelOption[] => filterModelOptions(models(), query());
  const grouped = (): ToneModelGroup[] => groupModelOptions(filtered());
  const flatOptions = (): ToneModelOption[] => flattenModelGroups(grouped());

  const activeOptionIndex = (): number => {
    const opts = flatOptions();
    const av = activeValue();
    const ai = opts.findIndex((item) => item.value === av && !item.disabled);
    if (ai >= 0) return ai;
    const sel = currentValue();
    const si = opts.findIndex((item) => item.value === sel && !item.disabled);
    if (si >= 0) return si;
    return opts.findIndex((item) => !item.disabled);
  };

  const unbindSearchNav = () => {
    if (unbindDown) {
      unbindDown();
      unbindDown = undefined;
    }
    if (unbindUp) {
      unbindUp();
      unbindUp = undefined;
    }
  };
  cleanup(unbindSearchNav);

  const focusOption = (value: string | null | undefined) => {
    if (!value) return;
    activeValue.set(value);
    optionRefs.get(value)?.focus();
    setTimeout(() => {
      if (isOpen()) optionRefs.get(value)?.focus();
    }, 0);
  };

  const initialOptionValue = (): string | null => {
    const opts = flatOptions();
    const sel = opts.find((item) => item.value === currentValue() && !item.disabled);
    if (sel) return sel.value;
    return opts.find((item) => !item.disabled)?.value ?? null;
  };

  const moveActive = (delta: 1 | -1) => {
    const opts = flatOptions();
    const len = opts.length;
    if (len === 0) return;
    const cur = activeOptionIndex();
    let next = cur < 0 ? (delta > 0 ? -1 : 0) : cur;
    for (let step = 0; step < len; step += 1) {
      next = (next + delta + len) % len;
      const candidate = opts[next];
      if (candidate && !candidate.disabled) {
        focusOption(candidate.value);
        return;
      }
    }
  };

  const focusBoundary = (first: boolean) => {
    const opts = flatOptions();
    if (first) {
      const item = opts.find((option) => !option.disabled);
      if (item) focusOption(item.value);
      return;
    }
    for (let i = opts.length - 1; i >= 0; i -= 1) {
      if (!opts[i]!.disabled) {
        focusOption(opts[i]!.value);
        return;
      }
    }
  };

  const bindSearchNav = () => {
    if (unbindDown) return;
    unbindDown = keymap.bind(
      "down",
      () => {
        if (!isOpen() || composing()) return;
        moveActive(1);
      },
      { when: "always", forFocus: true },
    );
    unbindUp = keymap.bind(
      "up",
      () => {
        if (!isOpen() || composing()) return;
        moveActive(-1);
      },
      { when: "always", forFocus: true },
    );
  };

  const setOpen = (next: boolean) => {
    if (disabled() && next) return;
    if (props.open === undefined) internalOpen.set(next);
    if (!next) {
      query.set("");
      unbindSearchNav();
    }
    props.onOpenChange?.(next);
  };

  const choose = (item: ToneModelOption) => {
    if (disabled() || item.disabled) return;
    props.onValueChange(item.value);
    setOpen(false);
  };

  const selectActiveFromSearch = () => {
    if (composing() || !isOpen()) return;
    const opts = flatOptions();
    const idx = activeOptionIndex();
    const chosen = idx >= 0 ? opts[idx] : undefined;
    if (chosen && !chosen.disabled) choose(chosen);
  };

  const handleOpen = () => {
    setTimeout(() => {
      if (!isOpen()) return;
      if (enableSearch()) {
        searchRef?.focus();
      } else {
        focusOption(initialOptionValue());
      }
    }, 0);
  };

  // Reset the active option whenever the open state, filter or model list
  // changes; keyboard focus then moves from this value.
  effect(() => {
    const openNow = isOpen();
    const opts = flatOptions();
    if (!openNow) {
      if (query() !== "") query.set("");
      activeValue.set(null);
      unbindSearchNav();
      return;
    }
    const sel = opts.find((item) => item.value === currentValue() && !item.disabled);
    if (sel) {
      activeValue.set(sel.value);
    } else {
      const first = opts.find((item) => !item.disabled);
      activeValue.set(first ? first.value : null);
    }
  });

  const resolvedLabel = (): string =>
    props.accessibilityLabel ?? props.ariaLabel ?? (isZh() ? "选择模型" : "Select model");
  const listboxLabel = (): string =>
    props.ariaLabel ?? (isZh() ? "模型列表" : "Model list");
  const searchPlaceholder = (): string => (isZh() ? "搜索模型..." : "Search models...");
  const clearLabel = (): string => (isZh() ? "清空搜索" : "Clear search");
  const sheetTitle = (): string =>
    props.ariaLabel ?? (isZh() ? "选择模型" : "Select model");

  const triggerTestId = () => base("trigger");
  const trigger = () => (
    <Button
      testID={triggerTestId()}
      disabled={disabled()}
      expanded={isOpen()}
      hasPopup
      accessibilityLabel={resolvedLabel()}
      onPress={
        useSheet()
          ? () => {
              if (!disabled()) setOpen(!isOpen());
            }
          : undefined
      }
      class={
        [props.className, props.class, triggerLook.class].filter(Boolean).join(" ") ||
        undefined
      }
      style={triggerLook.style}
      hoverStyle={triggerLook.hoverStyle}
      activeStyle={triggerLook.activeStyle}
      selectedStyle={triggerLook.selectedStyle}
      focusStyle={triggerLook.focusStyle}
      focusVisibleStyle={triggerLook.focusVisibleStyle}
      disabledStyle={triggerLook.disabledStyle}
      hitSlop={triggerLook.hitSlop}
    >
      <View style={look.triggerInnerStyle}>
        <View style={look.triggerContentStyle}>
          <Text testID={base("trigger-label")} style={look.triggerLabelStyle(size())}>
            {activeModel()?.label ?? props.placeholder ?? currentValue()}
          </Text>
          {activeModel()?.badge !== undefined ? (
            <ToneBadge
              testID={base("trigger-badge")}
              tone="neutral"
              label={activeModel()!.badge}
              style={look.triggerBadgeStyle}
            />
          ) : null}
        </View>
        <View testID={base("trigger-chevron")} style={look.chevronStyle(isOpen())}>
          <ToneIcon
            name="chevron-down"
            size={13}
            tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-faint")}
          />
        </View>
      </View>
    </Button>
  );

  const clearQuery = () => {
    query.set("");
    setTimeout(() => {
      if (isOpen()) searchRef?.focus();
    }, 0);
  };

  const renderSearch = () => (
    <View style={look.searchWrapStyle}>
      <View style={look.searchIconWrapStyle}>
        <ToneIcon name="search" size={12} tint={toneColor("tone-ink-faint")} />
      </View>
      <Input
        ref={(node: InputRef) => {
          searchRef = node;
        }}
        testID={base("search")}
        style={look.searchInputStyle}
        hoverStyle={look.searchHoverStyle}
        focusStyle={look.searchFocusStyle}
        disabledStyle={look.searchDisabledStyle}
        value={query()}
        placeholder={searchPlaceholder()}
        accessibilityLabel={searchPlaceholder()}
        onChange={(e) => query.set(e.value)}
        onSubmit={() => selectActiveFromSearch()}
        onCompositionChange={(e) => composing.set(e.composing)}
        onFocus={bindSearchNav}
        onBlur={unbindSearchNav}
      />
      {query().length > 0 ? (
        <View style={look.searchClearWrapStyle}>
          <Button
            testID={base("clear")}
            accessibilityLabel={clearLabel()}
            onPress={clearQuery}
            class={clearLook.class}
            style={clearLook.style}
            hoverStyle={clearLook.hoverStyle}
            activeStyle={clearLook.activeStyle}
            focusStyle={clearLook.focusStyle}
            focusVisibleStyle={clearLook.focusVisibleStyle}
            disabledStyle={clearLook.disabledStyle}
          >
            <ToneIcon name="x" size={14} tint={toneColor("tone-ink-faint")} />
          </Button>
        </View>
      ) : null}
    </View>
  );

  const onOptionKeyDown = (e: KeyEvent) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown") moveActive(1);
    else if (e.key === "ArrowUp") moveActive(-1);
    else if (e.key === "Home") focusBoundary(true);
    else if (e.key === "End") focusBoundary(false);
    else if (e.key === "Escape") setOpen(false);
  };

  const renderOption = (item: ToneModelOption) => {
    const selected = item.value === currentValue();
    const active = activeValue() === item.value;
    const disabledRow = !!item.disabled;
    const touch = look.touch;
    return (
      <View
        testID={base(`option-${safeOptionId(item.value)}`)}
        role="option"
        accessibilityState={{ selected, disabled: disabledRow }}
        focusable={!disabledRow}
        disabled={disabledRow}
        ref={(node: unknown) => {
          if (node) optionRefs.set(item.value, node as { focus(): void });
          else optionRefs.delete(item.value);
        }}
        onFocus={() => {
          if (!disabledRow && activeValue() !== item.value) activeValue.set(item.value);
        }}
        onPress={() => choose(item)}
        onMouseEnter={() => {
          if (!disabledRow && activeValue() !== item.value) activeValue.set(item.value);
        }}
        onKeyDown={onOptionKeyDown}
        style={look.optionStyle({ selected, active, disabled: disabledRow, touch })}
        hoverStyle={look.optionHoverStyle(selected, disabledRow)}
        focusVisibleStyle={look.optionFocusVisibleStyle}
      >
        <View style={look.optionContentStyle}>
          <View style={look.optionLabelRowStyle}>
            <Text
              testID={base(`option-${safeOptionId(item.value)}-label`)}
              style={look.optionLabelStyle}
            >
              {item.label}
            </Text>
            {item.badge !== undefined ? (
              <ToneBadge
                tone="neutral"
                label={item.badge}
                style={look.optionBadgeStyle}
              />
            ) : null}
          </View>
          {item.description !== undefined ? (
            <Text style={look.optionDescriptionStyle}>{item.description}</Text>
          ) : null}
        </View>
        <View style={look.optionTrailingStyle}>
          {item.contextWindow !== undefined ? (
            <Text style={look.optionContextStyle}>{item.contextWindow}</Text>
          ) : null}
          {selected ? (
            <ToneIcon
              testID={base(`option-${safeOptionId(item.value)}-check`)}
              name="check"
              size={13}
              tint={toneColor("tone-ink")}
            />
          ) : null}
        </View>
      </View>
    );
  };

  const renderGroup = (group: ToneModelGroup, groupIndex: number) => (
    <View
      testID={base(`group-${groupIndex}`)}
      role={group.name ? "group" : undefined}
      accessibilityLabel={group.name || undefined}
      style={look.groupStyle}
    >
      {group.name ? (
        <Text testID={base(`group-${groupIndex}-heading`)} style={look.groupHeadingStyle}>
          {group.name}
        </Text>
      ) : null}
      {group.items.map((item) => renderOption(item))}
    </View>
  );

  const renderListbox = () => {
    const groups = grouped();
    return (
      <View
        testID={base("listbox")}
        role="listbox"
        accessibilityLabel={listboxLabel()}
        style={look.listboxStyle}
      >
        <Scroll
          testID={base("listbox-scroll")}
          style={look.listScrollStyle(240)}
          contentStyle={look.listContentStyle}
        >
          {groups.length === 0 ? (
            <View testID={base("empty")} style={look.emptyStyle}>
              <Text style={look.emptyTextStyle}>{emptyMessage()}</Text>
            </View>
          ) : (
            groups.map((group, index) => renderGroup(group, index))
          )}
        </Scroll>
      </View>
    );
  };

  const renderParams = (): JSX.Element | null => {
    if (!showParams()) return null;
    return (
      <View testID={base("params")} style={look.paramsStyle}>
        <ToneSlider
          testID={base("temperature")}
          label={isZh() ? "温度" : "Temperature"}
          min={0}
          max={2}
          step={0.1}
          value={params().temperature ?? 0.7}
          onValueChange={(next) => {
            const value = typeof next === "number" ? next : next[0];
            props.onParamsChange?.(withModelTemperature(params(), value));
          }}
        />
        <ToneSwitch
          testID={base("reasoning")}
          label={isZh() ? "深度思考" : "Extended reasoning"}
          checked={Boolean(params().reasoning)}
          onCheckedChange={(checked) => {
            props.onParamsChange?.(withModelReasoning(params(), checked));
          }}
        />
      </View>
    );
  };

  const panelContent = () => (
    <View testID={base("panel")} style={look.panelStyle}>
      {enableSearch() ? renderSearch() : null}
      {renderListbox()}
      {renderParams()}
    </View>
  );

  if (disabled()) return trigger();

  if (useSheet()) {
    return (
      <>
        {trigger()}
        <ToneSheet
          testID={base("sheet")}
          side="bottom"
          open={isOpen()}
          title={sheetTitle()}
          onOpenChange={(e) => setOpen(e.open)}
          onOpen={handleOpen}
          class={props.contentClassName}
        >
          {panelContent()}
        </ToneSheet>
      </>
    );
  }

  return (
    <Popover
      open={isOpen()}
      trigger={trigger()}
      placement={side()}
      align="start"
      offset={6}
      margin={8}
      popupStyle={look.popupStyle()}
      popupClass={props.contentClassName}
      popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      onOpenChange={(e) => setOpen(e.open)}
      onOpen={handleOpen}
    >
      {panelContent()}
    </Popover>
  );
}

export type ModelSwitcherOption = ToneModelOption;
export type ModelSwitcherParams = ToneModelParams;
export type ModelSwitcherProps = ToneModelSwitcherProps;
export const ModelSwitcher = ToneModelSwitcher;
export default ToneModelSwitcher;
