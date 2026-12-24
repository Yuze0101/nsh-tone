/**
 * ToneLocaleSwitcher — Tone UI's language and locale switcher on NSH, wired
 * to NSH's `nsh/i18n` (`locale()`, `setLocale()`).
 *
 * Six trigger forms: `outline` (default; raised paper button with native
 * endonym), `ghost` (quiet short code), `icon` (square globe button), `glyph`
 * (square monochrome script-glyph keycap button), `segmented` (inline radio
 * trough with a raised active pill and an overflow popover) and `inline`
 * (embedded tile grid). Three overlay presentations for the button forms:
 * `dialog` (default; centered ToneDialog, or a bottom ToneSheet under 768pt
 * when `mobileSheet`), `popover` (anchored non-modal TonePopover card) and
 * `menu` (compact single-column base `Menu` with `menuitemradio` rows and
 * typeahead). Tiles show a 30pt / 24pt script-glyph keycap, the native
 * endonym, an optional subtitle and a selected dot (or check when
 * `showGlyph={false}`); grids have 1–3 columns and arrow/Home/End focus
 * movement that wraps past disabled options.
 *
 * Selection updates the internal value (uncontrolled), calls `onValueChange`,
 * and — unless `syncLocale={false}` — calls NSH's `setLocale(next)` so the
 * app's `locale()`, `t()`, `Intl` defaults and layout direction follow.
 * Without `value`/`defaultValue`, an uncontrolled switcher starts from the
 * NSH locale matched against the options (exact value/htmlLang, then base
 * language) and follows external `setLocale` calls until the user picks one.
 * Search (`searchable`) filters by value, label, glyph, subtitle, short
 * label, htmlLang and keywords. English/Chinese chrome copy follows the
 * `locale` prop, falling back to NSH `locale()`.
 */
import {
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type KeyEvent,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { setLocale } from "nsh/i18n";
import { Menu, MenuItem } from "nsh/base";
import {
  localeSwitcherLook,
  read,
  toneColor,
  type Live,
  type LocaleTileState,
  type ToneLocaleSwitcherPresentation,
  type ToneLocaleSwitcherVariant,
  type ToneLocaleTriggerDisplay,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneDialog } from "./dialog";
import { ToneInput } from "./input";
import { TonePopover } from "./popover";
import { ToneSheet } from "./sheet";

export type { ToneLocaleSwitcherPresentation, ToneLocaleSwitcherVariant, ToneLocaleTriggerDisplay };

export interface ToneLocaleOption {
  /** Canonical locale code (e.g. `"en"`, `"zh"`, `"ja"`, `"ar"`). */
  value: string;
  /** Native endonym displayed in its own script (e.g. `"English"`, `"简体中文"`, `"日本語"`). */
  label: string;
  /** Native script glyph anchor shown in the leading keycap tile (e.g. `"简"`, `"Aa"`, `"あ"`, `"한"`, `"ع"`). */
  glyph?: string;
  /** Optional subtle secondary label (shown only when `showSubtitle` is enabled). */
  subtitle?: string;
  /** Compact code for ghost/segmented triggers (e.g. `"EN"`, `"中"`). Defaults to uppercased `value`. */
  shortLabel?: string;
  /** BCP-47 language tag for the option (defaults to `value`). */
  htmlLang?: string;
  /** Text direction for the endonym (inferred from `value` when omitted). */
  dir?: "ltr" | "rtl";
  /** Extra search terms matched when `searchable` is enabled. */
  keywords?: readonly string[];
  /** Disable selection of an unavailable locale. */
  disabled?: boolean;
}

/** Tone's ten common locales with script glyphs and compact codes. */
export const TONE_COMMON_LOCALES: readonly ToneLocaleOption[] = [
  { value: "en", label: "English", glyph: "Aa", subtitle: "English", shortLabel: "EN", htmlLang: "en", dir: "ltr" },
  { value: "zh", label: "简体中文", glyph: "简", subtitle: "Chinese", shortLabel: "中", htmlLang: "zh-CN", dir: "ltr" },
  { value: "zh-tw", label: "繁體中文", glyph: "繁", subtitle: "Traditional", shortLabel: "繁", htmlLang: "zh-Hant", dir: "ltr" },
  { value: "ja", label: "日本語", glyph: "あ", subtitle: "Japanese", shortLabel: "JA", htmlLang: "ja", dir: "ltr" },
  { value: "ko", label: "한국어", glyph: "한", subtitle: "Korean", shortLabel: "KO", htmlLang: "ko", dir: "ltr" },
  { value: "fr", label: "Français", glyph: "É", subtitle: "French", shortLabel: "FR", htmlLang: "fr", dir: "ltr" },
  { value: "de", label: "Deutsch", glyph: "ß", subtitle: "German", shortLabel: "DE", htmlLang: "de", dir: "ltr" },
  { value: "es", label: "Español", glyph: "Ñ", subtitle: "Spanish", shortLabel: "ES", htmlLang: "es", dir: "ltr" },
  { value: "pt", label: "Português", glyph: "Ã", subtitle: "Portuguese", shortLabel: "PT", htmlLang: "pt", dir: "ltr" },
  { value: "ar", label: "العربية", glyph: "ع", subtitle: "Arabic", shortLabel: "AR", htmlLang: "ar", dir: "rtl" },
];

export interface ToneLocaleSwitcherProps {
  /** Locale options to display (default `TONE_COMMON_LOCALES`). */
  locales?: ReadonlyArray<ToneLocaleOption>;
  /** Controlled active locale value. */
  value?: string;
  /** Initial uncontrolled locale value. */
  defaultValue?: string;
  /** Called with the chosen locale value. */
  onValueChange?: (value: string) => void;
  /** Trigger / surface form (default `"outline"`). */
  variant?: ToneLocaleSwitcherVariant;
  /** Overlay surface for the button forms: `"dialog"` (default), `"popover"` or `"menu"`. */
  presentation?: ToneLocaleSwitcherPresentation;
  /** Grid column count for dialog/popover/inline surfaces (`"auto"`). */
  columns?: "auto" | 1 | 2 | 3;
  /** Trigger label display (`"auto"` adapts to `variant`). */
  triggerDisplay?: ToneLocaleTriggerDisplay;
  /** Show leading monochrome script-glyph keycaps in tiles and menu rows (default true). */
  showGlyph?: boolean;
  /** Show `ToneLocaleOption.subtitle` under the endonym (default false). */
  showSubtitle?: boolean;
  /** Trigger size: `"sm"` (32pt, default) or `"md"` (36pt). */
  size?: "sm" | "md";
  /** Show a trailing chevron on trigger (default true for outline in popover/menu). */
  showChevron?: boolean;
  /** Leading trigger icon: bundled icon name, custom JSX, or `false` to hide (default globe). */
  icon?: ToneIconName | JSX.Element | false;
  /** Dialog heading when `presentation="dialog"` (default Language / 语言). */
  dialogTitle?: string;
  /** Preferred anchored side for popover/menu/segmented overflow (default `"bottom"`). */
  side?: "top" | "bottom";
  /** Preferred alignment for popover/menu/segmented overflow (default `"end"`). */
  align?: "start" | "center" | "end";
  /** Gap in points between trigger and anchored overlay (default 6). */
  sideOffset?: number;
  /** Show a search field in dialog/popover/menu/inline surfaces (default false). */
  searchable?: boolean;
  /** Search placeholder override (default Filter... / 筛选语言...). */
  searchPlaceholder?: string;
  /** Empty-search message override (default No matching language / 无匹配语言). */
  emptyMessage?: string;
  /** Morph the dialog into a bottom ToneSheet below 768pt (default false). */
  mobileSheet?: boolean;
  /** Visible pills before overflowing into a popover when `variant="segmented"` (default 2). */
  segmentedVisibleCount?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Open-state change callback. */
  onOpenChange?: (open: boolean) => void;
  /** Disable interaction; dims to 45%. */
  disabled?: boolean;
  /** Reader-name override for trigger and radiogroup. */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** UI chrome locale for default copy (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** NSH extension: call `setLocale(next)` on selection (default true; set false to opt out). */
  syncLocale?: boolean;
  /** Extra classes for the trigger (or root when `variant` is `inline`/`segmented`). */
  className?: string;
  /** NSH alias of `className`. */
  class?: string;
  /** Extra classes for overlay surfaces (appended to the card). */
  contentClassName?: string;
  /** Accepted for Tone API parity; NSH uses `testID` (falls back as trigger test ID). */
  triggerDataId?: string;
  /** Accepted for Tone API parity; NSH uses `testID` (falls back as panel/option prefix). */
  panelDataId?: string;
  /** Root or trigger test ID: trigger `${testID}-trigger`, panel `${testID}-panel`, options `${testID}-option-${value}`, search `-search`, segmented overflow `-more`, dialog `-dialog`, sheet `-sheet`, grid `-grid`. */
  testID?: string;
  /** Extra style for the trigger (or root in inline/segmented). */
  style?: Live<ViewStyle | undefined>;
}

const RTL_BASES = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);
const KNOWN_GLYPHS: ReadonlyMap<string, string> = new Map(
  TONE_COMMON_LOCALES.map((item) => [item.value.toLowerCase(), item.glyph ?? item.shortLabel ?? ""])
);

/** Text direction of a locale value or option (Tone's RTL base languages). */
export function resolveLocaleDirection(localeValue: string | undefined): "ltr" | "rtl" {
  if (!localeValue) return "ltr";
  const base = localeValue.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return RTL_BASES.has(base) ? "rtl" : "ltr";
}

function resolveOptionDir(opt: ToneLocaleOption): "ltr" | "rtl" {
  return opt.dir ?? resolveLocaleDirection(opt.value);
}

function resolveShortLabel(opt: ToneLocaleOption): string {
  return opt.shortLabel ?? opt.value.toUpperCase();
}

function resolveScriptGlyph(opt: ToneLocaleOption): string {
  if (opt.glyph) return opt.glyph;
  const known = KNOWN_GLYPHS.get(opt.value.toLowerCase());
  if (known) return known;
  if (opt.shortLabel) return opt.shortLabel;
  return opt.value.slice(0, 2).toUpperCase();
}

function matchesOption(opt: ToneLocaleOption, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const fields = [opt.value, opt.label, opt.glyph, opt.subtitle, opt.shortLabel, opt.htmlLang];
  if (fields.some((f) => typeof f === "string" && f.toLowerCase().includes(q))) return true;
  return Boolean(opt.keywords?.some((kw) => kw.toLowerCase().includes(q)));
}

function matchLocaleTag(tag: string | undefined, list: ReadonlyArray<ToneLocaleOption>): string | undefined {
  if (!tag) return undefined;
  const lower = tag.trim().toLowerCase();
  if (!lower) return undefined;
  const exact = list.find(
    (opt) => opt.value.toLowerCase() === lower || (opt.htmlLang ?? "").toLowerCase() === lower
  );
  if (exact) return exact.value;
  const base = lower.split(/[-_]/)[0] ?? lower;
  const baseMatch = list.find(
    (opt) =>
      opt.value.toLowerCase().split(/[-_]/)[0] === base ||
      (opt.htmlLang ?? "").toLowerCase().split(/[-_]/)[0] === base
  );
  return baseMatch?.value;
}

let localeInstanceSeq = 0;

function GlobeGlyph(props: {
  size: number;
  tint: string;
  look: ReturnType<typeof localeSwitcherLook>;
}) {
  return (
    <View accessible={false} accessibilityElementsHidden style={props.look.globeStyle(props.size)}>
      <View style={props.look.globeRingStyle(props.size, props.tint)} />
      <View style={props.look.globeEquatorStyle(props.size, props.tint)} />
      <View style={props.look.globeMeridianStyle(props.size, props.tint)} />
    </View>
  );
}

export function ToneLocaleSwitcher(props: ToneLocaleSwitcherProps) {
  const instance = ++localeInstanceSeq;
  const internalValue = signal<string | undefined>(undefined);
  const internalOpen = signal(false);
  const query = signal("");
  const hoveredTrigger = signal(false);
  const hoveredSeg = signal<string | null>(null);
  const tileRefs = new Map<string, ViewRef>();
  const segRefs = new Map<string, ViewRef>();

  const localesList = (): ReadonlyArray<ToneLocaleOption> => props.locales ?? TONE_COMMON_LOCALES;
  const disabled = () => !!props.disabled;
  const isOpen = () => (props.open !== undefined ? !!props.open : internalOpen());
  const setOpen = (next: boolean) => {
    if (next === isOpen()) {
      if (!next) query.set("");
      return;
    }
    if (props.open === undefined) internalOpen.set(next);
    if (!next) query.set("");
    props.onOpenChange?.(next);
  };
  const controlled = () => props.value !== undefined;
  const systemMatched = (): string | undefined => matchLocaleTag(nshLocale(), localesList());
  const currentValue = (): string => {
    if (props.value !== undefined) return props.value;
    const internal = internalValue();
    if (internal !== undefined) return internal;
    if (props.defaultValue !== undefined) return props.defaultValue;
    return systemMatched() ?? localesList()[0]?.value ?? "en";
  };
  const activeOption = (): ToneLocaleOption | undefined => {
    const current = currentValue();
    return localesList().find((opt) => opt.value === current) ?? localesList()[0];
  };
  const uiLocale = (): string => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().trim().toLowerCase().startsWith("zh");
  const resolvedAriaLabel = (): string => {
    const explicit = props.accessibilityLabel ?? props.ariaLabel;
    if (explicit) return explicit;
    const active = activeOption();
    if (active) return isZh() ? `语言：${active.label}` : `Language: ${active.label}`;
    return isZh() ? "选择语言" : "Select language";
  };
  const dialogTitle = (): string => props.dialogTitle ?? (isZh() ? "语言" : "Language");
  const searchPlaceholder = (): string => props.searchPlaceholder ?? (isZh() ? "筛选语言..." : "Filter...");
  const emptyMessage = (): string => props.emptyMessage ?? (isZh() ? "无匹配语言" : "No matching language");
  const moreLabel = (): string => (isZh() ? "更多语言" : "More languages");
  const closeLabel = (): string => (isZh() ? "关闭" : "Close");
  const syncLocale = () => props.syncLocale !== false;
  const showGlyph = () => props.showGlyph !== false;
  const showSubtitle = () => props.showSubtitle === true;
  const presentation = (): ToneLocaleSwitcherPresentation => props.presentation ?? "dialog";
  const variant = (): ToneLocaleSwitcherVariant => props.variant ?? "outline";
  const side = (): "top" | "bottom" => props.side ?? "bottom";
  const align = (): "start" | "center" | "end" => props.align ?? "end";
  const sideOffset = () => props.sideOffset ?? 6;
  const showChevron = (): boolean =>
    props.showChevron ?? (variant() === "outline" && presentation() !== "dialog");

  const resolvedDisplay = (): Exclude<ToneLocaleTriggerDisplay, "auto"> => {
    const display = props.triggerDisplay ?? "auto";
    if (display !== "auto") return display;
    if (variant() === "icon") return "icon";
    if (variant() === "glyph") return "glyph";
    if (variant() === "ghost") return "short";
    return "name";
  };

  const look = localeSwitcherLook({
    variant: () => variant(),
    size: () => props.size,
    open: () => isOpen(),
    hovered: () => hoveredTrigger(),
    disabled,
    style: () =>
      variant() === "inline" || variant() === "segmented" ? undefined : read(props.style),
  });

  const rootClass = (): string | undefined =>
    [props.className, props.class].filter(Boolean).join(" ") || undefined;

  const baseTestId = (): string | undefined => props.testID ?? props.panelDataId;
  const triggerTestId = (): string | undefined =>
    props.testID
      ? `${props.testID}-trigger`
      : props.triggerDataId ?? (props.panelDataId ? `${props.panelDataId}-trigger` : undefined);
  const panelTestId = (kind: string): string | undefined =>
    props.testID ? `${props.testID}-${kind}` : props.panelDataId;
  const optionTestId = (opt: ToneLocaleOption): string | undefined => {
    const base = baseTestId();
    return base ? `${base}-option-${opt.value}` : undefined;
  };
  const optionLabelTestId = (opt: ToneLocaleOption): string | undefined => {
    const base = optionTestId(opt);
    return base ? `${base}-label` : undefined;
  };
  const optionMarkTestId = (opt: ToneLocaleOption): string | undefined => {
    const base = optionTestId(opt);
    return base ? `${base}-mark` : undefined;
  };
  const searchTestId = (): string | undefined => {
    const base = baseTestId();
    return base ? `${base}-search` : undefined;
  };
  const moreTestId = (): string | undefined => (props.testID ? `${props.testID}-more` : undefined);

  const tileDisabled = (opt: ToneLocaleOption) => disabled() || !!opt.disabled;
  const isSelected = (opt: ToneLocaleOption) => currentValue() === opt.value;
  const tileState = (opt: ToneLocaleOption, compact: boolean): LocaleTileState => ({
    selected: isSelected(opt),
    disabled: tileDisabled(opt),
    compact,
  });
  const subtitleFor = (opt: ToneLocaleOption): string | undefined =>
    showSubtitle() && opt.subtitle && opt.subtitle !== opt.label ? opt.subtitle : undefined;

  const filteredLocales = (): ReadonlyArray<ToneLocaleOption> => {
    const list = localesList();
    if (!props.searchable) return list;
    const q = query().trim();
    if (!q) return list;
    return list.filter((opt) => matchesOption(opt, q));
  };

  const columnsFor = (surface: ToneLocaleSwitcherPresentation, count: number): 1 | 2 | 3 => {
    if (props.columns !== undefined && props.columns !== "auto") return props.columns;
    if (count <= 1) return 1;
    if (count > 10 && surface === "dialog") return 3;
    if (count <= 3 && surface === "popover") return 1;
    return 2;
  };

  const gridColumns = (source: "dialog" | "popover" | "inline" | "overflow" | "menu"): number => {
    if (source === "menu") return 1;
    if (source === "overflow") return overflowList().length > 4 ? 2 : 1;
    if (source === "inline") return columnsFor(presentation(), filteredLocales().length);
    return columnsFor(source, filteredLocales().length);
  };

  const popoverWidth = (): number => {
    const cols = columnsFor("popover", filteredLocales().length);
    const base = cols === 3 ? 460 : cols === 1 ? 208 : 328;
    return Math.min(base, Math.max(180, windowSize().width - 24));
  };

  const overflowList = (): ReadonlyArray<ToneLocaleOption> => {
    const cap = Math.max(2, props.segmentedVisibleCount ?? 2);
    const list = localesList();
    const visible = list.slice(0, cap);
    const active = activeOption();
    if (active && !visible.some((item) => item.value === active.value)) {
      visible[visible.length - 1] = active;
    }
    return list.filter((item) => !visible.some((v) => v.value === item.value));
  };

  const handleSelect = (next: string) => {
    if (disabled()) return;
    const opt = localesList().find((item) => item.value === next);
    if (opt?.disabled) return;
    if (!controlled()) internalValue.set(next);
    props.onValueChange?.(next);
    if (syncLocale()) {
      try {
        setLocale(next);
      } catch {
        // A custom option value that is not a BCP-47 tag leaves the app locale as is.
      }
    }
    setOpen(false);
  };

  const focusTile = (value: string) => {
    tileRefs.get(value)?.focus();
    setTimeout(() => tileRefs.get(value)?.focus(), 0);
  };

  const handleGridKeyDown = (
    e: KeyEvent,
    opt: ToneLocaleOption,
    source: "dialog" | "popover" | "inline" | "overflow" | "menu"
  ) => {
    if (e.isComposing || disabled()) return;
    const list = source === "overflow" ? overflowList() : filteredLocales();
    const enabled = list.filter((item) => !tileDisabled(item));
    if (enabled.length <= 1) return;
    const pos = enabled.findIndex((item) => item.value === opt.value);
    if (pos < 0) return;
    const cols = Math.max(1, gridColumns(source));
    const total = enabled.length;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (pos + 1) % total;
    else if (e.key === "ArrowLeft") nextIdx = (pos - 1 + total) % total;
    else if (e.key === "ArrowDown") nextIdx = (pos + cols) % total;
    else if (e.key === "ArrowUp") nextIdx = (((pos - cols) % total) + total) % total;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = total - 1;
    if (nextIdx === null) return;
    const target = enabled[nextIdx];
    if (target) focusTile(target.value);
  };

  const renderTile = (opt: ToneLocaleOption, compact: boolean, source: "dialog" | "popover" | "inline" | "overflow") => {
    const dir = resolveOptionDir(opt);
    const subtitle = subtitleFor(opt);
    return (
      <View
        testID={optionTestId(opt)}
        ref={(node: unknown) => {
          if (node) tileRefs.set(opt.value, node as ViewRef);
          else tileRefs.delete(opt.value);
        }}
        focusable={!tileDisabled(opt)}
        disabled={tileDisabled(opt)}
        role="radio"
        accessibilityLabel={opt.label}
        accessibilityState={{ checked: isSelected(opt), disabled: tileDisabled(opt) }}
        hitSlop={look.tileHitSlop(compact)}
        onPress={() => {
          handleSelect(opt.value);
          if (variant() === "inline") focusTile(opt.value);
        }}
        onKeyDown={(e: KeyEvent) => handleGridKeyDown(e, opt, source)}
        style={look.tileStyle(tileState(opt, compact))}
        hoverStyle={look.tileHoverStyle(tileState(opt, compact))}
        focusVisibleStyle={look.tileFocusVisibleStyle}
      >
        {showGlyph() ? (
          <View
            accessible={false}
            accessibilityElementsHidden
            style={look.keycapStyle({ selected: isSelected(opt), compact })}
          >
            <Text accessible={false} style={look.keycapTextStyle({ selected: isSelected(opt) })}>
              {resolveScriptGlyph(opt)}
            </Text>
          </View>
        ) : null}
        <View style={look.tileTextWrapStyle}>
          <Text
            testID={optionLabelTestId(opt)}
            style={look.tileLabelStyle({ selected: isSelected(opt), dir })}
          >
            {opt.label}
          </Text>
          {subtitle !== undefined ? <Text style={look.tileSubtitleStyle(dir)}>{subtitle}</Text> : null}
        </View>
        {isSelected(opt) ? (
          showGlyph() ? (
            <View
              testID={optionMarkTestId(opt)}
              accessible={false}
              accessibilityElementsHidden
              style={look.tileDotStyle}
            />
          ) : (
            <ToneIcon name="check" size={14} tint={toneColor("tone-ink")} />
          )
        ) : null}
      </View>
    );
  };

  const renderGrid = (source: "dialog" | "popover" | "inline" | "overflow", compact: boolean) => {
    const list = source === "overflow" ? overflowList() : filteredLocales();
    const cols = Math.max(1, gridColumns(source));
    return (
      <View
        testID={panelTestId("grid")}
        role="radiogroup"
        accessibilityLabel={resolvedAriaLabel()}
        style={look.tileGridStyle(cols, compact)}
      >
        {list.length === 0 ? (
          <View style={look.tileEmptyStyle}>
            <Text style={look.tileEmptyTextStyle()}>{emptyMessage()}</Text>
          </View>
        ) : (
          list.map((opt) => renderTile(opt, compact, source))
        )}
      </View>
    );
  };

  const renderSearch = () => {
    if (!props.searchable) return null;
    return (
      <View style={{ width: "100%" }}>
        <ToneInput
          testID={searchTestId()}
          size="sm"
          value={query()}
          onChange={(e) => query.set(e.value)}
          leadingIcon="search"
          placeholder={searchPlaceholder()}
          clearable
          onClear={() => query.set("")}
          accessibilityLabel={searchPlaceholder()}
          style={{ width: "100%" }}
        />
      </View>
    );
  };

  const renderGlobe = (display: Exclude<ToneLocaleTriggerDisplay, "auto">): JSX.Element => {
    if (display === "glyph" || props.icon === false) return null;
    if (typeof props.icon === "string") {
      return <ToneIcon name={props.icon as ToneIconName} size={look.iconSize(display)} tint={look.iconTint(display)} />;
    }
    if (props.icon !== undefined) {
      return (
        <View style={{ alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {props.icon}
        </View>
      );
    }
    return <GlobeGlyph size={look.iconSize(display)} tint={look.iconTint(display)} look={look} />;
  };

  /** `interactive` is false when a base Popover/Menu owns the trigger press. */
  const renderTrigger = (interactive: boolean) => {
    const display = resolvedDisplay();
    return (
      <View
        testID={triggerTestId()}
        role="button"
        accessibilityLabel={resolvedAriaLabel()}
        accessibilityState={{ expanded: isOpen(), disabled: disabled() }}
        focusable={!disabled()}
        disabled={disabled()}
        hitSlop={look.hitSlop}
        onPress={
          interactive
            ? () => {
                if (!disabled()) setOpen(!isOpen());
              }
            : undefined
        }
        onMouseEnter={() => hoveredTrigger.set(true)}
        onMouseLeave={() => {
          if (hoveredTrigger()) hoveredTrigger.set(false);
        }}
        style={look.triggerStyle(display)}
        hoverStyle={look.triggerHoverStyle(display)}
        focusVisibleStyle={look.triggerFocusVisibleStyle}
        disabledStyle={look.triggerDisabledStyle}
      >
        {renderGlobe(display)}
        {display === "name" && activeOption() ? (
          <Text
            testID={props.testID ? `${props.testID}-trigger-label` : undefined}
            style={{ ...look.triggerLabelStyle("name"), writingDirection: resolveOptionDir(activeOption()!) }}
          >
            {activeOption()!.label}
          </Text>
        ) : null}
        {display === "short" && activeOption() ? (
          <Text
            testID={props.testID ? `${props.testID}-trigger-label` : undefined}
            style={look.triggerLabelStyle("short")}
          >
            {resolveShortLabel(activeOption()!)}
          </Text>
        ) : null}
        {display === "glyph" && activeOption() ? (
          <Text
            testID={props.testID ? `${props.testID}-trigger-label` : undefined}
            style={{ ...look.triggerLabelStyle("glyph"), writingDirection: resolveOptionDir(activeOption()!) }}
          >
            {resolveScriptGlyph(activeOption()!)}
          </Text>
        ) : null}
        {display !== "icon" && showChevron() ? (
          <ToneIcon
            name="chevron-down"
            size={14}
            tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
            style={look.chevronStyle(side())}
          />
        ) : null}
      </View>
    );
  };

  const renderDialogBody = () => (
    <View testID={panelTestId("panel")} style={look.dialogBodyStyle}>
      {renderSearch()}
      {renderGrid("dialog", false)}
    </View>
  );

  const renderDialogSurface = () => {
    if (props.disabled) {
      return null;
    }
    const mobileSheet = props.mobileSheet === true && windowSize().width < 768;
    if (mobileSheet) {
      return (
        <ToneSheet
          testID={panelTestId("sheet")}
          open={isOpen()}
          onOpenChange={(e) => setOpen(e.open)}
          title={dialogTitle()}
          closeLabel={closeLabel()}
          side="bottom"
        >
          {renderDialogBody()}
        </ToneSheet>
      );
    }
    const dialogSize: "md" | "lg" = (() => {
      if (props.columns === 3) return "lg";
      if (props.columns !== undefined && props.columns !== "auto") return "md";
      return localesList().length > 10 ? "lg" : "md";
    })();
    return (
      <ToneDialog
        testID={panelTestId("dialog")}
        open={isOpen()}
        onOpenChange={(e) => setOpen(e.open)}
        title={dialogTitle()}
        size={dialogSize}
        closeLabel={closeLabel()}
      >
        {renderDialogBody()}
      </ToneDialog>
    );
  };

  const renderPopoverSurface = () => {
    if (props.disabled) {
      return renderTrigger(false);
    }
    return (
      <TonePopover
        testID={panelTestId("panel")}
        trigger={renderTrigger(false)}
        open={isOpen()}
        onOpenChange={(e) => setOpen(e.open)}
        placement={side()}
        align={align()}
        offset={sideOffset()}
        margin={8}
        closeOnEscape
        closeOnPressOutside
        style={look.panelStyle("popover", popoverWidth())}
        class={props.contentClassName}
      >
        <Scroll scrollbar={false} style={look.scrollStyle(400)}>
          <View style={look.panelBodyStyle}>
            {renderSearch()}
            {renderGrid("popover", true)}
          </View>
        </Scroll>
      </TonePopover>
    );
  };

  const renderMenuList = () => {
    const list = filteredLocales();
    return list.length === 0 ? (
      <View style={look.tileEmptyStyle}>
        <Text style={look.tileEmptyTextStyle()}>{emptyMessage()}</Text>
      </View>
    ) : (
      list.map((opt) => {
            const dir = resolveOptionDir(opt);
            const state = { selected: isSelected(opt), disabled: tileDisabled(opt) };
            return (
              <MenuItem
                testID={optionTestId(opt)}
                checked={isSelected(opt)}
                role="menuitemradio"
                disabled={tileDisabled(opt)}
                onSelect={() => handleSelect(opt.value)}
                style={look.menuItemStyle(state)}
                hoverStyle={look.menuItemHoverStyle}
                focusStyle={look.menuItemHoverStyle}
                activeStyle={look.menuItemActiveStyle}
                disabledStyle={look.menuItemDisabledStyle}
              >
                {showGlyph() ? (
                  <View
                    accessible={false}
                    accessibilityElementsHidden
                    style={look.keycapStyle({ selected: isSelected(opt), compact: true })}
                  >
                    <Text accessible={false} style={look.keycapTextStyle({ selected: isSelected(opt) })}>
                      {resolveScriptGlyph(opt)}
                    </Text>
                  </View>
                ) : null}
                <Text
                  testID={optionLabelTestId(opt)}
                  style={look.menuLabelStyle({ selected: isSelected(opt), dir })}
                >
                  {opt.label}
                </Text>
                {isSelected(opt) ? (
                  showGlyph() ? (
                    <View
                      testID={optionMarkTestId(opt)}
                      accessible={false}
                      accessibilityElementsHidden
                      style={look.menuDotStyle}
                    />
                  ) : (
                    <ToneIcon name="check" size={14} tint={toneColor("tone-ink")} />
                  )
                ) : null}
              </MenuItem>
            );
      })
    );
  };

  const renderMenuItems = () => (
    <>
      {props.searchable ? (
        <View testID={searchTestId()} style={{ padding: 2 }}>
          <ToneInput
            size="sm"
            value={query()}
            onChange={(e) => query.set(e.value)}
            leadingIcon="search"
            placeholder={searchPlaceholder()}
            clearable
            onClear={() => query.set("")}
            accessibilityLabel={searchPlaceholder()}
            style={{ width: "100%" }}
          />
        </View>
      ) : null}
      {renderMenuList()}
    </>
  );

  const renderMenuSurface = () => {
    if (props.disabled) {
      return renderTrigger(false);
    }
    return (
      <Menu
        testID={props.testID}
        trigger={renderTrigger(false)}
        open={isOpen()}
        onOpenChange={(e) => setOpen(e.open)}
        presentation="popover"
        placement={side()}
        align={align()}
        offset={sideOffset()}
        margin={8}
        popupStyle={{
          ...look.panelStyle("menu"),
          transitionProperty: "opacity, transform",
          transitionDuration: 160,
          transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
        }}
        popupClass={props.contentClassName}
        popupStartingStyle={{ opacity: 0, transform: "scale(0.96)" }}
        popupEndingStyle={{ opacity: 0, transform: "scale(0.96)" }}
      >
        {() => renderMenuItems()}
      </Menu>
    );
  };

  const renderInline = () => (
    <View
      testID={props.testID}
      class={rootClass()}
      style={{ flexDirection: "column", width: "100%", gap: 8, padding: 4, ...(read(props.style) ?? {}) }}
    >
      {renderSearch()}
      {renderGrid("inline", true)}
    </View>
  );

  const visibleSegments = (): ReadonlyArray<ToneLocaleOption> => {
    const cap = Math.max(2, props.segmentedVisibleCount ?? 2);
    const list = localesList();
    const visible = list.slice(0, cap);
    const active = activeOption();
    if (active && !visible.some((item) => item.value === active.value)) {
      visible[visible.length - 1] = active;
    }
    return visible;
  };

  const focusSeg = (value: string) => {
    segRefs.get(value)?.focus();
    setTimeout(() => segRefs.get(value)?.focus(), 0);
  };

  const handleSegKeyDown = (e: KeyEvent, opt: ToneLocaleOption) => {
    if (e.isComposing || disabled()) return;
    const enabled = visibleSegments().filter((item) => !tileDisabled(item));
    if (enabled.length <= 1) return;
    const pos = enabled.findIndex((item) => item.value === opt.value);
    if (pos < 0) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (pos + 1) % enabled.length;
    else if (e.key === "ArrowLeft") nextIdx = (pos - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = enabled.length - 1;
    if (nextIdx === null) return;
    const target = enabled[nextIdx];
    if (!target) return;
    handleSelect(target.value);
    focusSeg(target.value);
  };

  const renderSegmentedItems = () => {
    const list = visibleSegments();
    const display = resolvedDisplay();
    const longLabels = localesList().length <= 3 && display === "name";
    const active = currentValue();
    const hasActive = list.some((item) => item.value === active && !tileDisabled(item));
    const firstEnabled = list.find((item) => !tileDisabled(item))?.value;
    return list.map((opt) => {
      const dir = resolveOptionDir(opt);
      const selected = opt.value === active;
      const itemDisabled = tileDisabled(opt);
      const focusable = !itemDisabled && (selected || (!hasActive && opt.value === firstEnabled));
      return (
        <View
          testID={optionTestId(opt)}
          ref={(node: unknown) => {
            if (node) segRefs.set(opt.value, node as ViewRef);
            else segRefs.delete(opt.value);
          }}
          focusable={focusable}
          disabled={itemDisabled}
          role="radio"
          accessibilityLabel={opt.label}
          accessibilityState={{ checked: selected, disabled: itemDisabled }}
          onPress={() => {
            handleSelect(opt.value);
            focusSeg(opt.value);
          }}
          onKeyDown={(e: KeyEvent) => handleSegKeyDown(e, opt)}
          onMouseEnter={() => {
            if (!itemDisabled) hoveredSeg.set(opt.value);
          }}
          onMouseLeave={() => {
            if (hoveredSeg() === opt.value) hoveredSeg.set(null);
          }}
          style={look.segmentedItemStyle({ selected, disabled: itemDisabled })}
          focusVisibleStyle={look.segmentedFocusVisibleStyle}
        >
          {selected ? (
            <View accessible={false} accessibilityElementsHidden style={look.segmentedPillStyle} />
          ) : null}
          <View style={look.segmentedContentStyle}>
            <Text
              testID={optionLabelTestId(opt)}
              style={look.segmentedLabelStyle({
                selected,
                hot: hoveredSeg() === opt.value,
                dir,
              })}
            >
              {longLabels ? opt.label : resolveShortLabel(opt)}
            </Text>
          </View>
        </View>
      );
    });
  };

  const renderSegmentedOverflow = () => {
    const list = overflowList();
    if (list.length === 0) return null;
    const trigger = (
      <View
        testID={moreTestId()}
        role="button"
        accessibilityLabel={moreLabel()}
        accessibilityState={{ expanded: isOpen(), disabled: disabled() }}
        focusable={!disabled()}
        disabled={disabled()}
        onMouseEnter={() => hoveredTrigger.set(true)}
        onMouseLeave={() => {
          if (hoveredTrigger()) hoveredTrigger.set(false);
        }}
        style={look.segmentedMoreStyle({ open: isOpen() })}
        hoverStyle={look.segmentedMoreHoverStyle}
        focusVisibleStyle={look.segmentedFocusVisibleStyle}
        disabledStyle={look.triggerDisabledStyle}
      >
        <ToneIcon
          name="chevron-down"
          size={14}
          tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
          style={look.moreChevronStyle(isOpen())}
        />
      </View>
    );
    if (props.disabled) {
      return trigger;
    }
    const width = Math.min(list.length > 4 ? 316 : 200, Math.max(180, windowSize().width - 24));
    return (
      <TonePopover
        testID={panelTestId("panel")}
        trigger={trigger}
        open={isOpen()}
        onOpenChange={(e) => setOpen(e.open)}
        placement={side()}
        align={align()}
        offset={sideOffset()}
        margin={8}
        closeOnEscape
        closeOnPressOutside
        style={look.panelStyle("overflow", width)}
        class={props.contentClassName}
      >
        <Scroll scrollbar={false} style={look.scrollStyle(360)}>
          <View style={look.panelBodyStyle}>{renderGrid("overflow", true)}</View>
        </Scroll>
      </TonePopover>
    );
  };

  const renderSegmented = () => (
    <View
      testID={props.testID}
      class={rootClass()}
      role="radiogroup"
      accessibilityLabel={resolvedAriaLabel()}
      accessibilityState={{ disabled: disabled() }}
      style={{ ...look.segmentedRootStyle, ...(read(props.style) ?? {}) }}
    >
      {renderSegmentedItems()}
      {renderSegmentedOverflow()}
    </View>
  );

  if (variant() === "inline") return renderInline();
  if (variant() === "segmented") return renderSegmented();

  if (presentation() === "popover") return renderPopoverSurface();
  if (presentation() === "menu") return renderMenuSurface();
  return (
    <>
      {renderTrigger(true)}
      {renderDialogSurface()}
    </>
  );
}

export type LocaleSwitcherProps = ToneLocaleSwitcherProps;
export type LocaleOption = ToneLocaleOption;
export const LocaleSwitcher = ToneLocaleSwitcher;
export default ToneLocaleSwitcher;
