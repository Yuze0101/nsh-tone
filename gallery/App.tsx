import { mount, signal, Text, View, token, colorScheme, setColorScheme, type TextStyle } from "nsh";
import { Window } from "nsh/desktop";
import {
  Button,
  Input,
  Checkbox,
  Switch,
  Tabs,
  Tab,
  Progress,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionPanel,
} from "nsh/base";
import "nsh-tone/fonts/misans";
import {
  ToneApp,
  ToneThemeController,
  ToneThemeScope,
  TONE_CANVAS_IDS,
  TONE_ACCENT_IDS,
  TONE_DENSITIES,
  TONE_FONT_SIZES,
  TONE_RADII,
  TONE_FONT_WEIGHTS,
  TONE_MOTION_MODES,
  buttonLook,
  buttonLabel,
  inputLook,
  fieldLook,
  fieldText,
  fieldLabelStyle,
  checkboxLook,
  checkboxMarkStyle,
  choiceLabelStyle,
  switchLook,
  tabsListStyle,
  tabsIndicatorStyle,
  tabLook,
  tabLabelStyle,
  progressLook,
  disclosureTriggerLook,
  disclosureLabelStyle,
  disclosurePanelStyle,
  disclosureChevronStyle,
  cardStyle,
  insetSurfaceStyle,
  rowLook,
  dividerStyle,
  sectionTitleStyle,
  bodyTextStyle,
  mutedTextStyle,
  popoverLook,
  tooltipLook,
  tooltipText,
  dialogCard,
  dialogTitleStyle,
  dialogTextStyle,
  toastLook,
  toastTitle,
  toastText,
  menuItemLook,
  menuItemLabel,
  menuSeparator,
  menuLabelStyle,
  listboxPopupLook,
  listboxOptionLook,
  listboxOptionLabel,
  toneFinishes,
  toneFontFamily,
  ToneIcon,
  ToneIconSunMoon,
  ToneIconSearch,
  ToneIconLayers,
  ToneIconCheck,
  ToneIconBell,
  type ToneMotionMode,
} from "nsh-tone";
import { TONE_MISANS_FONT_READY } from "nsh-tone/fonts/misans";

const ready = signal("font-pending");
TONE_MISANS_FONT_READY.then(() => ready.set("gallery-ready")).catch((e: unknown) => ready.set(`font-error:${String(e)}`));

const ground = () => String(token("tone-bg"));
const ink = () => String(token("tone-ink"));
const inkSecondary = () => String(token("tone-ink-secondary"));
const inkMuted = () => String(token("tone-ink-muted"));
const inkFaint = () => String(token("tone-ink-faint"));
const num = (name: string) => Number(token(name as never));

function fontSans(sizeToken = "tone-text-sm", weight = 400): TextStyle {
  return {
    fontFamily: toneFontFamily("misans", "sans"),
    fontSize: num(sizeToken),
    fontWeight: weight,
    color: inkSecondary(),
    lineHeight: num(sizeToken) * 1.5,
  };
}

function fontDisplay(sizeToken = "tone-text-xl", weight = 600): TextStyle {
  return {
    fontFamily: toneFontFamily("misans", "display"),
    fontSize: num(sizeToken),
    fontWeight: weight,
    color: ink(),
    letterSpacing: -0.024 * num(sizeToken),
  };
}

function sectionTitle(label: string, hint?: string) {
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
      <Text style={sectionTitleStyle()}>{label}</Text>
      {hint ? <Text style={fontSans("tone-text-xs", 400)}>{hint}</Text> : null}
    </View>
  );
}

function cycle<T>(list: readonly T[], current: T): T {
  const i = list.indexOf(current);
  return list[(i + 1) % list.length]!;
}

function GalleryCard(props: { title: string; hint?: string; children?: any; width?: number }) {
  return (
    <View style={{ ...cardStyle({ padding: 16 }), width: props.width ?? 512, gap: 12 }}>
      {sectionTitle(props.title, props.hint)}
      {props.children}
    </View>
  );
}

function ButtonsSection() {
  return (
    <GalleryCard title="Buttons 按钮" hint="Tone G² · 6 variants × sizes">
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Button {...buttonLook("primary")}><Text style={buttonLabel("primary")}>Primary</Text></Button>
        <Button {...buttonLook("accent")}><Text style={buttonLabel("accent")}>Accent</Text></Button>
        <Button {...buttonLook("secondary")}><Text style={buttonLabel("secondary")}>Secondary</Text></Button>
        <Button {...buttonLook("ghost")}><Text style={buttonLabel("ghost")}>Ghost</Text></Button>
        <Button {...buttonLook("destructive")}><Text style={buttonLabel("destructive")}>Delete</Text></Button>
        <Button {...buttonLook("secondary", { selected: true })}><Text style={buttonLabel("secondary", { selected: true })}>Selected</Text></Button>
        <Button {...buttonLook("primary", { disabled: true })}><Text style={buttonLabel("primary", { disabled: true })}>Disabled</Text></Button>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Button {...buttonLook("primary", { size: "sm" })}><Text style={buttonLabel("primary", { size: "sm" })}>Small</Text></Button>
        <Button {...buttonLook("secondary", { size: "lg" })}><Text style={buttonLabel("secondary", { size: "lg" })}>Large</Text></Button>
        <Button {...buttonLook("secondary", { size: "icon" })}><ToneIconSearch size={15} tint={String(token("tone-ink"))} /></Button>
        <Button {...buttonLook("ghost", { size: "icon" })}><ToneIconSunMoon size={16} tint={String(token("tone-ink-secondary"))} /></Button>
        <View style={{ ...insetSurfaceStyle(), flexDirection: "row", gap: 6, padding: 6, paddingHorizontal: 10 }}>
          <ToneIconBell size={14} tint={String(token("tone-ink-muted"))} />
          <Text style={fontSans("tone-text-xs")}>icon + label</Text>
        </View>
      </View>
    </GalleryCard>
  );
}

function FieldsSection() {
  const value = signal("Tone UI 排版");
  const invalid = signal("bad@email");
  return (
    <GalleryCard title="Fields 表单" hint="recessed well · accent focus">
      <View {...fieldLook()}>
        <Text style={fieldLabelStyle()}>Display name</Text>
        <Input style={fieldText()} value={value()} onChange={(e) => value.set(e.value)} />
      </View>
      <Input testID="gallery-input" {...inputLook()} value={value()} onChange={(e) => value.set(e.value)} />
      <Input {...inputLook({ invalid: true })} value={invalid()} onChange={(e) => invalid.set(e.value)} />
      <Input {...inputLook({ disabled: true, size: "sm" })} value="Disabled field" />
    </GalleryCard>
  );
}

function SelectionSection() {
  const checked = signal(true);
  const on = signal(true);
  return (
    <GalleryCard title="Selection 选择" hint="checkbox · switch">
      <View style={{ flexDirection: "row", gap: 20, flexWrap: "wrap" }}>
        <Checkbox
          checked={checked()}
          onChange={(e) => checked.set(e.checked)}
          {...checkboxLook({ checked: () => checked() })}
          indicator={<View style={checkboxMarkStyle({ indeterminate: false })} />}
        >
          <Text style={choiceLabelStyle()}>Notifications</Text>
        </Checkbox>
        <Checkbox checked={false} {...checkboxLook({ checked: () => false })} indicator={<View style={checkboxMarkStyle({ indeterminate: true })} />}>
          <Text style={choiceLabelStyle()}>Mixed state</Text>
        </Checkbox>
        <Checkbox checked disabled {...checkboxLook({ checked: () => true, disabled: () => true })} indicator={<View style={checkboxMarkStyle()} />}>
          <Text style={choiceLabelStyle({ disabled: () => true })}>Disabled</Text>
        </Checkbox>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "center" }}>
        <Switch testID="gallery-switch" checked={on()} onChange={(e) => on.set(e.checked)} {...switchLook(() => on())} />
        <Switch checked={false} onChange={() => {}} {...switchLook(() => false)} />
        <Switch checked disabled onChange={() => {}} {...switchLook(() => true, { disabled: () => true })} />
        <Text style={fontSans("tone-text-xs")}>{on() ? "On · 开" : "Off · 关"}</Text>
      </View>
    </GalleryCard>
  );
}

function TabsMeterSection() {
  const tab = signal("overview");
  const amount = signal(68);
  return (
    <GalleryCard title="Tabs & Progress 标签与进度" hint="sunk track · traveling thumb">
      <Tabs testID="gallery-tabs" style={tabsListStyle()} indicatorStyle={tabsIndicatorStyle()}>
        <Tab selected={tab() === "overview"} onPress={() => tab.set("overview")} {...tabLook({ selected: () => tab() === "overview" })}>
          <Text style={tabLabelStyle({ selected: () => tab() === "overview" })}>Overview 概览</Text>
        </Tab>
        <Tab selected={tab() === "tokens"} onPress={() => tab.set("tokens")} {...tabLook({ selected: () => tab() === "tokens" })}>
          <Text style={tabLabelStyle({ selected: () => tab() === "tokens" })}>Tokens</Text>
        </Tab>
        <Tab selected={tab() === "audit"} onPress={() => tab.set("audit")} {...tabLook({ selected: () => tab() === "audit" })}>
          <Text style={tabLabelStyle({ selected: () => tab() === "audit" })}>Audit</Text>
        </Tab>
      </Tabs>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={fontSans("tone-text-xs")}>Import budget 导入预算</Text>
          <Text style={{ ...fontSans("tone-text-xs", 500), color: ink() }}>{`${amount()}%`}</Text>
        </View>
        <Progress value={amount()} {...progressLook({ tone: "primary", height: 6 })} />
        <Progress value={42} {...progressLook({ tone: "success", height: 6 })} />
        <Progress indeterminate value={30} {...progressLook({ tone: "accent", height: 6, indeterminate: true })} />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View testID="gallery-progress-actions" onPress={() => amount.update((n) => (n + 10 > 100 ? 20 : n + 10))}>
          <Text style={fontSans("tone-text-xs")}>+10%</Text>
        </View>
        <Text style={mutedTextStyle()}>Tap +10% to test meter</Text>
      </View>
    </GalleryCard>
  );
}

function DisclosureSection() {
  const open = signal<string[]>(["tokens"]);
  return (
    <GalleryCard title="Disclosure 披露" hint="accordion * collapsible">
      <Accordion value={open()} onChange={({ value }) => open.set(value)}>
        <AccordionItem value="tokens">
          <AccordionTrigger testID="gallery-accordion-trigger" {...disclosureTriggerLook()}>
            <Text style={disclosureLabelStyle()}>Design tokens · 设计令牌</Text>
            <View style={disclosureChevronStyle(() => open().includes("tokens"))}>
              <ToneIcon name="chevron-down" size={16} tint={inkMuted()} />
            </View>
          </AccordionTrigger>
          <AccordionPanel>
            <View style={disclosurePanelStyle()}>
              <Text style={bodyTextStyle()}>4 canvases × 6 accents × light/dark, WCAG/APCA 52/52 passed.</Text>
              <Text style={mutedTextStyle()}>362 Tone tokens classified in theme/schema → package theme.</Text>
            </View>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="motion">
          <AccordionTrigger {...disclosureTriggerLook()}>
            <Text style={disclosureLabelStyle()}>Motion physics · 动效物理</Text>
            <View style={disclosureChevronStyle(() => open().includes("motion"))}>
              <ToneIcon name="chevron-down" size={16} tint={inkMuted()} />
            </View>
          </AccordionTrigger>
          <AccordionPanel>
            <View style={disclosurePanelStyle()}>
              <Text style={bodyTextStyle()}>4 springs: snappy 520/38/0.9 · tactile 500/30/0.8 · fluid 420/34/0.85 · gentle 320/34/1.0.</Text>
            </View>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="off" disabled>
          <AccordionTrigger {...disclosureTriggerLook({ disabled: () => true })}>
            <Text style={disclosureLabelStyle()}>Disabled section</Text>
            <View style={disclosureChevronStyle(() => false)}>
              <ToneIcon name="chevron-down" size={16} tint={inkFaint()} />
            </View>
          </AccordionTrigger>
          <AccordionPanel><Text style={bodyTextStyle()}>hidden</Text></AccordionPanel>
        </AccordionItem>
      </Accordion>
    </GalleryCard>
  );
}

function OverlaySection() {
  return (
    <GalleryCard title="Overlays & Menus 浮层与菜单" hint="solid-first · hairline + matte shadow">
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ ...popoverLook({ compact: true }), flex: 1, minWidth: 220 }}>
          <Text style={fontDisplay("tone-text-sm")}>Popover</Text>
          <Text style={fontSans("tone-text-xs")}>Tone is solid-first: paper, 1px edge, shadow.</Text>
          <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
          <View {...menuItemLook()}>
            <ToneIconCheck size={14} tint={ink()} />
            <Text style={menuItemLabel()}>Confirm 确认</Text>
          </View>
          <View {...menuItemLook({ destructive: true })}>
            <Text style={menuItemLabel({ destructive: true })}>Delete</Text>
          </View>
        </View>
        <View style={{ flex: 1, gap: 8, minWidth: 220 }}>
          <View style={tooltipLook()}>
            <Text style={tooltipText()}>Tooltip · ⌘K</Text>
          </View>
          <View style={toastLook()}>
            <ToneIconCheck size={16} tint={String(token("tone-success-ink"))} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={toastTitle()}>Saved 已保存</Text>
              <Text style={toastText()}>Theme changes applied live</Text>
            </View>
          </View>
          <View style={listboxPopupLook()}>
            <Text style={{ ...menuLabelStyle(), paddingHorizontal: 8 }}>Canvas</Text>
            <View {...listboxOptionLook({ selected: true })}>
              <Text style={listboxOptionLabel({ selected: true })}>Neutral · 纯白</Text>
              <ToneIconCheck size={14} tint={ink()} />
            </View>
            <View {...listboxOptionLook()}>
              <Text style={listboxOptionLabel()}>Sand · 暖沙</Text>
            </View>
            <View style={menuSeparator()} />
            <Text style={{ ...bodyTextStyle(), fontSize: 12, color: inkMuted() }}>Dialog preview ↓</Text>
          </View>
        </View>
      </View>
      <View style={{ ...dialogCard({ width: undefined }), padding: 14, gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={dialogTitleStyle()}>Dialog 对话框</Text>
          <Text style={fontSans("tone-text-xs")}>sheetPanel · toast · alert</Text>
        </View>
        <Text style={dialogTextStyle()}>Card paper, 16pt corners, matte popover shadow; actions aligned to the trailing edge.</Text>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
          <Button {...buttonLook("ghost", { size: "sm" })}><Text style={buttonLabel("ghost", { size: "sm" })}>Cancel</Text></Button>
          <Button {...buttonLook("primary", { size: "sm" })}><Text style={buttonLabel("primary", { size: "sm" })}>OK</Text></Button>
        </View>
      </View>
    </GalleryCard>
  );
}

function SurfaceScopeSection() {
  return (
    <GalleryCard title="Surfaces & Scope 表面与作用域" hint="ToneThemeScope local axis overrides">
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ ...insetSurfaceStyle(), flex: 1 }}>
          <Text style={fontSans("tone-text-sm", 500)}>Inset surface</Text>
          <View {...rowLook({ selected: true })}>
            <Text style={fontSans("tone-text-sm")}>Selected row</Text>
          </View>
          <View {...rowLook()} style={{ ...rowLook().style, backgroundColor: String(token("tone-bg-hover")) }}>
            <Text style={fontSans("tone-text-sm")}>Hovered row</Text>
          </View>
          <View style={dividerStyle()} />
          <Text style={mutedTextStyle()}>Muted caption · 11 / 13 / 15 ladder</Text>
        </View>
        <ToneThemeScope density="compact" fontSize="13" radius="sm">
          <View style={{ ...cardStyle({ padding: 12 }), flex: 1, gap: 8 }}>
            <Text style={fontSans("tone-text-xs", 500)}>Compact scope · 紧凑作用域</Text>
            <Button {...buttonLook("secondary", { size: "sm" })}><Text style={buttonLabel("secondary", { size: "sm" })}>28pt control</Text></Button>
            <Input {...inputLook({ size: "sm" })} value="13px text" />
            <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
              <ToneIconLayers size={14} tint={inkMuted()} />
              <Text style={fontSans("tone-text-xs")}>Scope inherits via context</Text>
            </View>
          </View>
        </ToneThemeScope>
      </View>
    </GalleryCard>
  );
}

function ThemeToolbar() {
  const cfg = () => ToneThemeController.get();
  const set = ToneThemeController.set;
  const chip = (testID: string, label: () => string, onPress: () => void) => (
    <View testID={testID} onPress={onPress} style={{ ...buttonLook("secondary", { size: "sm" }).style, height: 28 }}>
      <Text style={buttonLabel("secondary", { size: "sm" })}>{label()}</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      {chip("gallery-scheme", () => `Scheme: ${colorScheme()}`, () => setColorScheme(colorScheme() === "dark" ? "light" : "dark"))}
      {chip("gallery-canvas", () => `Canvas: ${cfg().canvas}`, () => set({ canvas: cycle(TONE_CANVAS_IDS, cfg().canvas) }))}
      {chip("gallery-accent", () => `Accent: ${cfg().accent}`, () => set({ accent: cycle(TONE_ACCENT_IDS, cfg().accent) }))}
      {chip("gallery-density", () => `Density: ${cfg().density}`, () => set({ density: cycle(TONE_DENSITIES, cfg().density) }))}
      {chip("gallery-font-size", () => `Size: ${cfg().fontSize}`, () => set({ fontSize: cycle(TONE_FONT_SIZES, cfg().fontSize) }))}
      {chip("gallery-radius", () => `Radius: ${cfg().radius}`, () => set({ radius: cycle(TONE_RADII, cfg().radius) }))}
      {chip("gallery-weight", () => `Weight: ${cfg().fontWeight}`, () => set({ fontWeight: cycle(TONE_FONT_WEIGHTS, cfg().fontWeight) }))}
      {chip("gallery-motion", () => `Motion: ${cfg().motion}`, () => set({ motion: cycle(TONE_MOTION_MODES, cfg().motion) as ToneMotionMode }))}
      {chip("gallery-reset", () => "Reset", () => ToneThemeController.reset())}
    </View>
  );
}

function App() {
  return (
    <ToneApp>
      <View testID="gallery-root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: ground() }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: String(token("tone-primary")), alignItems: "center", justifyContent: "center" }}>
              <ToneIconLayers size={20} tint={String(token("tone-ink-on-primary"))} />
            </View>
            <View style={{ gap: 2 }}>
              <Text style={fontDisplay("tone-text-xl", 700)}>NSH Tone Gallery</Text>
              <Text style={fontSans("tone-text-xs")}>Tone UI v1.3 design system · NSH native components</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
            <ToneIcon name="sun-moon" size={16} tint={inkSecondary()} />
            <Text style={fontSans("tone-text-xs", 500)}>{`${colorScheme()} · ${ToneThemeController.get().accent}`}</Text>
            <Text testID="gallery-ready" style={{ ...fontSans("tone-text-xs"), color: inkFaint() }}>{ready()}</Text>
          </View>
        </View>
        <ThemeToolbar />
        <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          <ButtonsSection />
          <FieldsSection />
          <SelectionSection />
          <TabsMeterSection />
          <DisclosureSection />
          <OverlaySection />
          <SurfaceScopeSection />
          <GalleryCard title="Status & Icons 图标集" hint="41 Lucide icons · tone-ink reactive">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <ToneIcon name="search" size={16} tint={ink()} />
              <ToneIcon name="bell" size={16} tint={ink()} />
              <ToneIcon name="trash" size={16} tint={String(token("tone-danger"))} />
              <ToneIcon name="check" size={16} tint={String(token("tone-success-ink"))} />
              <ToneIcon name="triangle-alert" size={16} tint={String(token("tone-warning"))} />
              <ToneIcon name="info" size={16} tint={String(token("tone-info-ink"))} />
              <ToneIcon name="cpu" size={16} tint={String(token("tone-ai-ink"))} />
              <ToneIcon name="settings" size={16} tint={inkSecondary()} />
              <ToneIcon name="folder" size={16} tint={inkSecondary()} />
              <ToneIcon name="layers" size={16} tint={inkSecondary()} />
              <ToneIcon name="lock" size={16} tint={inkMuted()} />
              <ToneIcon name="eye" size={16} tint={inkMuted()} />
              <ToneIcon name="heart" size={16} tint={String(token("tone-danger"))} />
              <ToneIcon name="bookmark" size={16} tint={inkSecondary()} />
              <ToneIcon name="terminal" size={16} tint={inkSecondary()} />
              <ToneIcon name="arrow-right" size={16} tint={ink()} />
            </View>
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <View style={{ ...toastLook(), paddingVertical: 8, paddingHorizontal: 10 }}><Text style={toastText()}>Shadow card: {toneFinishes().elevation.shadowCard.slice(0, 26)}…</Text></View>
            </View>
          </GalleryCard>
        </View>
        <Text style={{ ...fontSans("tone-text-xs"), color: inkFaint() }}>NSH Tone · W-09 gallery skeleton · light/dark · canvas × accent × axes</Text>
      </View>
    </ToneApp>
  );
}

mount(() => <Window id="main">{App}</Window>);
