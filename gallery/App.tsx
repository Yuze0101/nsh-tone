import { mount, signal, Text, View, token, colorScheme, setColorScheme, type TextStyle } from "nsh";
import { Window } from "nsh/desktop";
import {
  Button,
} from "nsh/base";
import "nsh-tone/fonts/misans";
import { ButtonDemo } from "./src/demos/button";
import { CopyButtonDemo } from "./src/demos/copy-button";
import { StatefulButtonDemo } from "./src/demos/stateful-button";
import { ToggleDemo } from "./src/demos/toggle";
import { ToggleGroupDemo } from "./src/demos/toggle-group";
import { ToolbarDemo } from "./src/demos/toolbar";
import { ScrollAreaDemo } from "./src/demos/scroll-area";
import { SplitButtonDemo } from "./src/demos/split-button";
import { CarouselDemo } from "./src/demos/carousel";
import { SoundDemo } from "./src/demos/sound";
import { InputDemo } from "./src/demos/input";
import { NumberFieldDemo } from "./src/demos/number-field";
import { OtpInputDemo } from "./src/demos/otp-input";
import { CalendarDemo } from "./src/demos/calendar";
import { DatePickerDemo } from "./src/demos/date-picker";
import { TimePickerDemo } from "./src/demos/time-picker";
import { ColorPickerDemo } from "./src/demos/color-picker";
import { RichTextEditorDemo } from "./src/demos/rich-text-editor";
import { TextareaDemo } from "./src/demos/textarea";
import { CheckboxDemo } from "./src/demos/checkbox";
import { RadioGroupDemo } from "./src/demos/radio-group";
import { SwitchDemo } from "./src/demos/switch";
import { SliderDemo } from "./src/demos/slider";
import { SelectDemo } from "./src/demos/select";
import { ComboboxDemo } from "./src/demos/combobox";
import { DialogDemo } from "./src/demos/dialog";
import { ConfirmDialogDemo } from "./src/demos/confirm-dialog";
import { SheetDemo } from "./src/demos/sheet";
import { DrawerDemo } from "./src/demos/drawer";
import { PopoverDemo } from "./src/demos/popover";
import { HoverCardDemo } from "./src/demos/hover-card";
import { TooltipDemo } from "./src/demos/tooltip";
import { TabsDemo } from "./src/demos/tabs";
import { AccordionDemo } from "./src/demos/accordion";
import { ToasterDemo } from "./src/demos/toaster";
import { ProgressDemo } from "./src/demos/progress";
import { BadgeDemo } from "./src/demos/badge";
import { CardDemo } from "./src/demos/card";
import { SeparatorDemo } from "./src/demos/separator";
import { KbdDemo } from "./src/demos/kbd";
import { LabelDemo } from "./src/demos/label";
import { FieldDemo } from "./src/demos/field";
import { SpinnerDemo } from "./src/demos/spinner";
import { SkeletonDemo } from "./src/demos/skeleton";
import { DropdownDemo } from "./src/demos/dropdown-menu";
import { ContextMenuDemo } from "./src/demos/context-menu";
import { CommandDialogDemo } from "./src/demos/command-dialog";
import { MenubarDemo } from "./src/demos/menubar";
import { PaginationDemo } from "./src/demos/pagination";
import { CollapsibleDemo } from "./src/demos/collapsible";
import { TreeViewDemo } from "./src/demos/tree-view";
import { MeterDemo } from "./src/demos/meter";
import { TableDemo } from "./src/demos/table";
import { DataTableDemo } from "./src/demos/data-table";
import { CodeBlockDemo } from "./src/demos/code-block";
import { ProseDemo } from "./src/demos/prose";
import { MobileNavStackDemo } from "./src/demos/mobile-nav-stack";
import { ButtonGroupDemo } from "./src/demos/button-group";
import { AspectRatioDemo } from "./src/demos/aspect-ratio";
import { InlineEditDemo } from "./src/demos/inline-edit";
import { RatingDemo } from "./src/demos/rating";
import { MarkDemo } from "./src/demos/mark";
import { MotionRootDemo } from "./src/demos/motion-root";
import { DensityToggleDemo } from "./src/demos/density-toggle";
import { FontSizeControlDemo } from "./src/demos/font-size-control";
import { InputGroupDemo } from "./src/demos/input-group";
import { CheckboxGroupDemo } from "./src/demos/checkbox-group";
import { PresetTileDemo } from "./src/demos/preset-tile";
import { TagInputDemo } from "./src/demos/tag-input";
import { FileDropzoneDemo } from "./src/demos/file-dropzone";
import { FormDemo } from "./src/demos/form";
import { TreeSelectDemo } from "./src/demos/tree-select";
import { TransferDemo } from "./src/demos/transfer";
import { LightboxDemo } from "./src/demos/lightbox";
import { SegmentedControlDemo } from "./src/demos/segmented-control";
import { LocaleSwitcherDemo } from "./src/demos/locale-switcher";
import { FloatingBarDemo } from "./src/demos/floating-bar";
import { BreadcrumbDemo } from "./src/demos/breadcrumb";
import { StepperDemo } from "./src/demos/stepper";
import { SidebarNavDemo } from "./src/demos/sidebar-nav";
import { TocDemo } from "./src/demos/toc";
import { AlertDemo } from "./src/demos/alert";
import { BannerDemo } from "./src/demos/banner";
import { StatusViewDemo } from "./src/demos/status-view";
import { CalloutDemo } from "./src/demos/callout";
import { DescriptionsDemo } from "./src/demos/descriptions";
import { KpiCardDemo } from "./src/demos/kpi-card";
import { TimelineDemo } from "./src/demos/timeline";
import { PromptComposerDemo } from "./src/demos/prompt-composer";
import { ChatMessageDemo } from "./src/demos/chat-message";
import { ToolTraceDemo } from "./src/demos/tool-trace";
import { ApprovalCardDemo } from "./src/demos/approval-card";
import { ModelSwitcherDemo } from "./src/demos/model-switcher";
import { ThinkingShimmerDemo } from "./src/demos/thinking-shimmer";
import { MobileSearchBarDemo } from "./src/demos/mobile-search-bar";
import { IndexBarDemo } from "./src/demos/index-bar";
import { InfiniteScrollDemo } from "./src/demos/infinite-scroll";
import { NumberKeyboardDemo } from "./src/demos/number-keyboard";
import { ListCellDemo } from "./src/demos/list-cell";
import { StickyActionBarDemo } from "./src/demos/sticky-action-bar";
import { AudioPlayerDemo } from "./src/demos/audio-player";
import { HoverHighlightDemo } from "./src/demos/hover-highlight";
import { MorphCardDemo } from "./src/demos/morph-card";
import { PresenceDemo } from "./src/demos/presence";
import { ArcSliderDemo } from "./src/demos/arc-slider";
import { MentionInputDemo } from "./src/demos/mention-input";
import { SignaturePadDemo } from "./src/demos/signature-pad";
import { TourDemo } from "./src/demos/tour";
import { NavigationMenuDemo } from "./src/demos/navigation-menu";
import { ProgressRingDemo } from "./src/demos/progress-ring";
import { RollingNumberDemo } from "./src/demos/rolling-number";
import { QrCodeDemo } from "./src/demos/qr-code";
import { TransitionPanelDemo } from "./src/demos/transition-panel";
import { PageTransitionDemo } from "./src/demos/page-transition";
import { AnimatedListDemo } from "./src/demos/animated-list";
import { WheelPickerDemo } from "./src/demos/wheel-picker";
import { AvatarDemo } from "./src/demos/avatar";
import { VirtualDataGridDemo } from "./src/demos/virtual-data-grid";
import { LineAreaChartDemo } from "./src/demos/line-area-chart";
import { BarChartDemo } from "./src/demos/bar-chart";
import { DonutChartDemo } from "./src/demos/donut-chart";
import { SparklineDemo } from "./src/demos/sparkline";
import { HeatmapGridDemo } from "./src/demos/heatmap-grid";
import { BreakdownBarDemo } from "./src/demos/breakdown-bar";
import { ComboChartDemo } from "./src/demos/combo-chart";
import { MatrixHeatmapDemo } from "./src/demos/matrix-heatmap";
import { FunnelChartDemo } from "./src/demos/funnel-chart";
import { RadialGaugeDemo } from "./src/demos/radial-gauge";
import { ChartCardDemo } from "./src/demos/chart-card";
import { ChartSyncProviderDemo } from "./src/demos/chart-sync-provider";
import { StreamMarkdownDemo } from "./src/demos/stream-markdown";
import { ReasoningPanelDemo } from "./src/demos/reasoning-panel";
import { InlineReviewDemo } from "./src/demos/inline-review";
import { DiffViewerDemo } from "./src/demos/diff-viewer";
import { AgentTreeDemo } from "./src/demos/agent-tree";
import { TokenMeterDemo } from "./src/demos/token-meter";
import { SourcesBarDemo } from "./src/demos/sources-bar";
import { AgentPlanCardDemo } from "./src/demos/agent-plan-card";
import { ArtifactCanvasDemo } from "./src/demos/artifact-canvas";
import { ChatThreadDemo } from "./src/demos/chat-thread";
import { ToolCallCardDemo } from "./src/demos/tool-call-card";
import { ContextTrayDemo } from "./src/demos/context-tray";
import { AgentGraphDemo } from "./src/demos/agent-graph";
import { GlassDemo } from "./src/demos/glass";
import { GlassPillDemo } from "./src/demos/glass-pill";
import { ProgressiveBlurDemo } from "./src/demos/progressive-blur";
import { ScrollHeaderDemo } from "./src/demos/scroll-header";
import { FluidTrayDemo } from "./src/demos/fluid-tray";
import { DynamicPillDemo } from "./src/demos/dynamic-pill";
import { SelectionToolbarDemo } from "./src/demos/selection-toolbar";
import { SpatialStageDemo } from "./src/demos/spatial-stage";
import { SlideToConfirmDemo } from "./src/demos/slide-to-confirm";
import { MobileHeaderDemo } from "./src/demos/mobile-header";
import { BottomTabBarDemo } from "./src/demos/bottom-tab-bar";
import { FloatingDockDemo } from "./src/demos/floating-dock";
import { ActionSheetDemo } from "./src/demos/action-sheet";
import { SwipeRowDemo } from "./src/demos/swipe-row";
import { PullRefreshDemo } from "./src/demos/pull-refresh";
import { DesktopTitlebarDemo } from "./src/demos/desktop-titlebar";
import { DateRangePickerDemo } from "./src/demos/date-range-picker";
import { FieldGroupDemo } from "./src/demos/field-group";
import { FilterBarDemo } from "./src/demos/filter-bar";
import { DateTimePickerDemo } from "./src/demos/date-time-picker";
import { CascaderDemo } from "./src/demos/cascader";
import { ShortcutSheetDemo } from "./src/demos/shortcut-sheet";
import { ImageCompareDemo } from "./src/demos/image-compare";
import { EmptyStateDemo } from "./src/demos/empty-state";
import { SplitPaneDemo } from "./src/demos/split-pane";
import { PageHeaderDemo } from "./src/demos/page-header";
import { SettingsSectionDemo } from "./src/demos/settings-section";
import { AppShellDemo } from "./src/demos/app-shell";
import {
  ToneApp,
  ToneScrollArea,
  ToneInput,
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
  cardStyle,
  insetSurfaceStyle,
  rowLook,
  dividerStyle,
  sectionTitleStyle,
  bodyTextStyle,
  mutedTextStyle,
  popoverLook,
  toastLook,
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
    <GalleryCard title="Buttons 按钮" hint="Toggle · Toolbar · Scroll · Split">
      <ButtonDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <CopyButtonDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <StatefulButtonDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ToggleDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ToggleGroupDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ToolbarDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ScrollAreaDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <SplitButtonDemo />
    </GalleryCard>
  );
}

function FieldsSection() {
  return (
    <GalleryCard title="Fields 表单" hint="DatePicker · TimePicker · ColorPicker · Calendar · OTP · NumberField · ToneField · ToneInput · ToneSelect · ToneCombobox · error">
      <FieldDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <InputDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <NumberFieldDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <OtpInputDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <CalendarDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <DatePickerDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <TimePickerDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ColorPickerDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <SelectDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <ComboboxDemo />
    </GalleryCard>
  );
}

function TextareaSection() {
  return (
    <GalleryCard title="Textarea 多行输入" hint="counter · error · ghost · auto-grow · rich text">
      <TextareaDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <RichTextEditorDemo />
    </GalleryCard>
  );
}

function SelectionSection() {
  return (
    <GalleryCard title="Selection 选择" hint="checkbox · switch">
      <CheckboxDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <SwitchDemo />
    </GalleryCard>
  );
}

function RadioSection() {
  return (
    <GalleryCard title="Radio 单选组" hint="ToneRadioGroup · list · cards · horizontal">
      <RadioGroupDemo />
    </GalleryCard>
  );
}

function TabsMeterSection() {
  return (
    <GalleryCard title="Tabs · Progress · Slider 标签、进度与滑块" hint="sunk track · thumb · drag">
      <TabsDemo />
      <ProgressDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <SliderDemo />
    </GalleryCard>
  );
}

function MeterSection() {
  return (
    <GalleryCard title="Meter 用量仪表条" hint="usage · completion · segments · thresholds">
      <MeterDemo />
    </GalleryCard>
  );
}

function TableSection() {
  return (
    <GalleryCard title="Table 数据表格" hint="density · sorting · sticky header · footer">
      <TableDemo />
    </GalleryCard>
  );
}

function DataTableSection() {
  return (
    <GalleryCard title="Data Table 数据表格" hint="search · facets · sort · select · columns · pagination">
      <DataTableDemo />
    </GalleryCard>
  );
}

function CodeBlockSection() {
  return (
    <GalleryCard title="Code Block 代码块" hint="tabs · syntax tokens · diff lines · wrap · copy · collapse">
      <CodeBlockDemo />
    </GalleryCard>
  );
}

function DisclosureSection() {
  return (
    <GalleryCard title="Disclosure 披露" hint="accordion * collapsible">
      <AccordionDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <CollapsibleDemo />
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
          <TooltipDemo />
          <ToasterDemo />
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
            <Text style={{ ...bodyTextStyle(), fontSize: 12, color: inkMuted() }}>ToneDialog demo ↓</Text>
          </View>
        </View>
      </View>
      <DialogDemo />
      <ConfirmDialogDemo />
      <SheetDemo />
      <DrawerDemo />
      <PopoverDemo />
      <HoverCardDemo />
      <DropdownDemo />
      <ContextMenuDemo />
      <CommandDialogDemo />
      <MenubarDemo />
    </GalleryCard>
  );
}

function NavigationSection() {
  return (
    <GalleryCard title="Navigation 导航" hint="pagination · tree view">
      <PaginationDemo />
      <View style={{ height: 1, backgroundColor: String(token("tone-rail")) }} />
      <TreeViewDemo />
    </GalleryCard>
  );
}

function SurfaceScopeSection() {
  return (
    <GalleryCard title="Surfaces & Scope 表面与作用域" hint="ToneThemeScope local axis overrides">
      <CardDemo />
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
            <ToneInput size="sm" value="13px text" />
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
      <ToneScrollArea
        testID="gallery-scroll"
        accessibilityLabel="Gallery"
        variant="plain"
        mode="always"
        padding={20}
        style={{ flex: 1, backgroundColor: ground() }}
      >
        <View testID="gallery-root" style={{ gap: 14, backgroundColor: ground() }}>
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
          <TextareaSection />
          <RadioSection />
          <SelectionSection />
          <TabsMeterSection />
          <MeterSection />
          <TableSection />
          <DataTableSection />
          <CodeBlockSection />
          <DisclosureSection />
          <NavigationSection />
          <OverlaySection />
          <SurfaceScopeSection />
          <GalleryCard title="Status & Icons 图标集" hint="70 Lucide icons · tone-ink reactive">
            <BadgeDemo />
            <SeparatorDemo />
            <KbdDemo />
            <LabelDemo />
            <SpinnerDemo />
            <SkeletonDemo />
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
          <GalleryCard title="Carousel 轮播画廊" hint="ToneCarousel · framed slides · looping · swipe + keys">
            <CarouselDemo />
          </GalleryCard>
          <GalleryCard title="Sound 微声效" hint="ToneSoundProvider · synthesized palette · mute + volume">
            <SoundDemo />
          </GalleryCard>
          <GalleryCard title="Prose 排版正文" hint="markdown · headings · quotes · lists · code · tables · CJK scale">
            <ProseDemo />
          </GalleryCard>
          <GalleryCard title="Mobile Nav Stack 移动端导航栈" hint="stack · push · pop · back · elevated page · bounded preview">
            <MobileNavStackDemo />
          </GalleryCard>
          <GalleryCard title="Button Group 按钮组" hint="attached paper host · hairlines · variants · sizes · vertical · detached · disabled">
            <ButtonGroupDemo />
          </GalleryCard>
          <GalleryCard title="Aspect Ratio 宽高比容器" hint="native aspectRatio · ratio picker · radius ladder · relative clipping">
            <AspectRatioDemo />
          </GalleryCard>
          <GalleryCard title="Inline Edit 行内编辑" hint="click-to-edit · validation · controls · multiline auto-grow · sizes">
            <InlineEditDemo />
          </GalleryCard>
          <GalleryCard title="Rating 评分" hint="star / circle glyphs · half steps · clearable · tones · sizes · readOnly · disabled · error">
            <RatingDemo />
          </GalleryCard>
          <GalleryCard title="Brand Mark 品牌标识" hint="Monolith T · surface/mono · seal dots · tones · sizes · pulse · ring · status label">
            <MarkDemo />
          </GalleryCard>
          <GalleryCard title="Motion Root 动效根容器" hint="full / reduced / instant · transparent layout · resolved tier · transition styles">
            <MotionRootDemo />
          </GalleryCard>
          <GalleryCard title="Density Toggle 密度切换" hint="compact / default / spacious · ToggleGroup · local theme scope · legacy comfortable · zh/en">
            <DensityToggleDemo />
          </GalleryCard>
          <GalleryCard title="Font Size Control 字号调节" hint="segmented 13–16px · stepper A-/Npx/A+ · theme fontSize scope · zh labels">
            <FontSizeControlDemo />
          </GalleryCard>
          <GalleryCard title="Input Group 组合输入框" hint="frame · addons · labels · flush buttons · sizes · invalid · disabled">
            <InputGroupDemo />
          </GalleryCard>
          <GalleryCard title="Checkbox Group 复选框组" hint="list · cards · icons · meta · horizontal · disabled · controlled">
            <CheckboxGroupDemo />
          </GalleryCard>
          <GalleryCard title="Preset Tile 预设卡片" hint="2–4 columns · active overlay · warm/accent/neutral tint · meta · disabled · standalone">
            <PresetTileDemo />
          </GalleryCard>
          <GalleryCard title="Tag Input 标签输入框" hint="chips · Enter/comma/paste · Backspace arm · maxTags · stripHash · error · disabled · sizes">
            <TagInputDemo />
          </GalleryCard>
          <GalleryCard title="File Dropzone 文件拖拽上传" hint="dashed drag surface · picker · accept/maxSize/maxFiles · queue · preview · retry">
            <FileDropzoneDemo />
          </GalleryCard>
          <GalleryCard title="Form 表单" hint="ToneForm · errors map · fieldset card · Submit/Enter · validation">
            <FormDemo />
          </GalleryCard>
          <GalleryCard title="Tree Select 树形选择器" hint="search · showPath · chips · disabled">
            <TreeSelectDemo />
          </GalleryCard>
          <GalleryCard title="Transfer 穿梭框" hint="dual pane · search · select all · move">
            <TransferDemo />
          </GalleryCard>
          <GalleryCard title="Lightbox 媒体灯箱" hint="fullscreen viewer · zoom · rotate · thumbs">
            <LightboxDemo />
          </GalleryCard>
          <GalleryCard title="Segmented Control 分段控制器" hint="pill switcher · sizes · floating / track · full width">
            <SegmentedControlDemo />
          </GalleryCard>
          <GalleryCard title="Locale Switcher 语言切换器" hint="6 forms · dialog / popover / menu · i18n">
            <LocaleSwitcherDemo />
          </GalleryCard>
          <GalleryCard title="Floating Bar 悬浮操作条" hint="selection dock · count pill · clear · fixed / inline · Esc">
            <FloatingBarDemo />
          </GalleryCard>
          <GalleryCard title="Breadcrumb 面包屑" hint="trail · links · current · ellipsis menu · custom separator">
            <BreadcrumbDemo />
          </GalleryCard>
          <GalleryCard title="Stepper 步骤条" hint="done / active / pending / error · horizontal / vertical · clickable">
            <StepperDemo />
          </GalleryCard>
          <GalleryCard title="Sidebar Nav 侧边导航" hint="groups · badges · submenu · collapsed rail">
            <SidebarNavDemo />
          </GalleryCard>
          <GalleryCard title="Table of Contents 文档目录" hint="indents · badges · scrollspy · mobile trigger">
            <TocDemo />
          </GalleryCard>
          <GalleryCard title="Alert 提示条" hint="6 tones · default / outline / soft · dismissible · action">
            <AlertDemo />
          </GalleryCard>
          <GalleryCard title="Banner 通栏公告" hint="6 tones · default / accent / solid · dismissible · action">
            <BannerDemo />
          </GalleryCard>
          <GalleryCard title="Status View 状态页" hint="6 statuses · illustrated / compact · trace copy · actions">
            <StatusViewDemo />
          </GalleryCard>
          <GalleryCard title="Callout 提示框" hint="6 tones · collapsible · cite · action · dismiss">
            <CalloutDemo />
          </GalleryCard>
          <GalleryCard title="Descriptions 键值描述列表" hint="metadata grid · bordered / plain · spans · copy · horizontal">
            <DescriptionsDemo />
          </GalleryCard>
          <GalleryCard title="KPI Card 指标卡片" hint="metric · delta tones · sparkline · target · hero · loading">
            <KpiCardDemo />
          </GalleryCard>
          <GalleryCard title="Timeline 时间轴" hint="tone nodes · connectors · badges · details · meta">
            <TimelineDemo />
          </GalleryCard>
          <GalleryCard title="Prompt Composer 提示词输入框" hint="slash/mention · attachments · context">
            <PromptComposerDemo />
          </GalleryCard>
          <GalleryCard title="Chat Message 对话气泡" hint="system pill · user bubble · assistant">
            <ChatMessageDemo />
          </GalleryCard>
          <GalleryCard title="Tool Trace 工具调用轨迹" hint="status glyphs · diff · IO panel">
            <ToolTraceDemo />
          </GalleryCard>
          <GalleryCard title="Approval Card 操作审批卡" hint="risk edges · scope · params · reject">
            <ApprovalCardDemo />
          </GalleryCard>
          <GalleryCard title="Model Switcher 模型切换器" hint="grouped listbox · search · params · sheet">
            <ModelSwitcherDemo />
          </GalleryCard>
          <GalleryCard title="Thinking Shimmer 思考微光文案" hint="pulse label · elapsed · truncate">
            <ThinkingShimmerDemo />
          </GalleryCard>
          <GalleryCard title="Mobile Search Bar 移动端搜索栏" hint="pill field · discovery · suggestions">
            <MobileSearchBarDemo />
          </GalleryCard>
          <GalleryCard title="Index Bar 字母索引栏" hint="sticky headers · rail scrub · bubble">
            <IndexBarDemo />
          </GalleryCard>
          <GalleryCard title="Infinite Scroll 触底无限加载" hint="sentinel · auto load · retry · end">
            <InfiniteScrollDemo />
          </GalleryCard>
          <GalleryCard title="Number Keyboard 数字键盘" hint="numeric pad · sidebar confirm · shuffle · long-press delete">
            <NumberKeyboardDemo />
          </GalleryCard>
          <GalleryCard title="List Cell 分组列表项" hint="inset card · densities · trailing action · destructive">
            <ListCellDemo />
          </GalleryCard>
          <GalleryCard title="Sticky Action Bar 底部吸底操作栏" hint="glass bar · 44pt icons · badges · summary · CTAs">
            <StickyActionBarDemo />
          </GalleryCard>
          <GalleryCard title="Audio Player 音频波形播放器" hint="md card · sm row · waveform scrub · rate · mute">
            <AudioPlayerDemo />
          </GalleryCard>
          <GalleryCard title="Hover Highlight 滑移高亮" hint="listbox · menu · tabs · spring glide · RTL · keyboard">
            <HoverHighlightDemo />
          </GalleryCard>
          <GalleryCard title="Morph Card 形变卡片" hint="shared bounds · aspect clip guard · floating dialog · RTL">
            <MorphCardDemo />
          </GalleryCard>
          <GalleryCard title="Presence 进退场容器" hint="spring enter/exit · fade-scale/slide/pop · zero-reflow collapse">
            <PresenceDemo />
          </GalleryCard>
          <GalleryCard title="Arc Slider 弧形滑块" hint="canvas arc · ticks · tone gradient · drag tooltip">
            <ArcSliderDemo />
          </GalleryCard>
          <GalleryCard title="Mention Input 提及输入框" hint="caret popup · @/#// triggers · IME-safe · groups">
            <MentionInputDemo />
          </GalleryCard>
          <GalleryCard title="Signature Pad 手写签名板" hint="canvas ink · pressure strokes · PNG export · undo / clear">
            <SignaturePadDemo />
          </GalleryCard>
          <GalleryCard title="Tour 功能导览" hint="spotlight coachmark · glass card · step dots · keymap">
            <TourDemo />
          </GalleryCard>
          <GalleryCard title="Navigation Menu 顶部导航菜单" hint="hover pill · glass panel · link grid · keyboard">
            <NavigationMenuDemo />
          </GalleryCard>
          <GalleryCard title="Progress Ring 环形进度条" hint="Canvas arc · usage/completion tones · orbit · readout">
            <ProgressRingDemo />
          </GalleryCard>
          <GalleryCard title="Rolling Number 滚动数字" hint="rolling digits · currency / percent / compact · trend">
            <RollingNumberDemo />
          </GalleryCard>
          <GalleryCard title="QR Code 矢量二维码" hint="ISO V1–10 encoder · Canvas modules · logo cutout · SVG export">
            <QrCodeDemo />
          </GalleryCard>
          <GalleryCard title="Transition Panel 动效切换容器" hint="keyed directional cross-fade · popLayout exit · RTL-aware · motion scopes">
            <TransitionPanelDemo />
          </GalleryCard>
          <GalleryCard title="Page Transition 页面转场容器" hint="spatial forward/back travel · sibling cross-fade · presence wait · instant cut">
            <PageTransitionDemo />
          </GalleryCard>
          <GalleryCard title="Animated List 动效列表" hint="popLayout spring list · bounded stagger · layout glide">
            <AnimatedListDemo />
          </GalleryCard>
          <GalleryCard title="Wheel Picker 滚轮选择器" hint="scroll-snap wheels · center band · wheel / keys / sheet draft">
            <WheelPickerDemo />
          </GalleryCard>
          <GalleryCard title="Avatar 头像与在线状态" hint="orb palettes · CJK/Latin initials · presence · overlapping groups">
            <AvatarDemo />
          </GalleryCard>
          <GalleryCard title="Virtual Data Grid 虚拟滚动网格" hint="virtual rows · pinned columns · sort / filter / select / expand" width={760}>
            <VirtualDataGridDemo />
          </GalleryCard>
          <GalleryCard title="Line & Area Chart 折线面积图" hint="Canvas curves · gradient fills · stacked areas · reference line + band · tooltip" width={760}>
            <LineAreaChartDemo />
          </GalleryCard>
          <GalleryCard title="Bar Chart 柱状图" hint="grouped · stacked · normalized 100% · horizontal rows · value labels · tooltip" width={760}>
            <BarChartDemo />
          </GalleryCard>
          <GalleryCard title="Donut Chart 环形图" hint="share ring · centre readout · arc + legend interaction · size & thickness" width={760}>
            <DonutChartDemo />
          </GalleryCard>
          <GalleryCard title="Sparkline 迷你趋势线" hint="area / line / bars · reference hairline · interactive crosshair + tooltip · responsive" width={760}>
            <SparklineDemo />
          </GalleryCard>
          <GalleryCard title="Heatmap Grid 热力矩阵图" hint="activity calendar · 5 intensity levels · hover readout · roving keyboard focus" width={760}>
            <HeatmapGridDemo />
          </GalleryCard>
          <GalleryCard title="Breakdown Bar 占比分段条" hint="proportional segments · milestone target · legend details/percent · click + keyboard" width={760}>
            <BreakdownBarDemo />
          </GalleryCard>
          <GalleryCard title="Combo Chart 柱线组合图" hint="dual-axis bars + lines · grouped / stacked · curve · captions · reference lines" width={760}>
            <ComboChartDemo />
          </GalleryCard>
          <GalleryCard title="Matrix Heatmap 二维矩阵热力图" hint="X × Y matrix · sequential intensity · cell values · custom tint · hover readout & keyboard" width={760}>
            <MatrixHeatmapDemo />
          </GalleryCard>
          <GalleryCard title="Funnel Chart 转化漏斗图" hint="conversion stages · step retention · overall rate · comparison tracks · clickable rows" width={760}>
            <FunnelChartDemo />
          </GalleryCard>
          <GalleryCard title="Radial Gauge 环形仪表盘" hint="semi & full arcs · threshold colours · min/max bounds · formatted readout" width={760}>
            <RadialGaugeDemo />
          </GalleryCard>
          <GalleryCard title="Chart Card 图表卡片" hint="metric header · controls · Chart / Table toggle · CSV export · empty & loading" width={760}>
            <ChartCardDemo />
          </GalleryCard>
          <GalleryCard title="Chart Sync Provider 多图联动" hint="shared crosshair · line + bar syncId · controlled & callback readout" width={760}>
            <ChartSyncProviderDemo />
          </GalleryCard>
          <GalleryCard title="Stream Markdown 流式 Markdown" hint="streaming repair · inline citations · code block controls · caret · replay" width={760}>
            <StreamMarkdownDemo />
          </GalleryCard>
          <GalleryCard title="Reasoning Panel 推理过程面板" hint="thinking spinner & elapsed · numbered steps · collapsible · auto open/close" width={760}>
            <ReasoningPanelDemo />
          </GalleryCard>
          <GalleryCard title="Inline Review 行内修订审阅" hint="word diff · confidence & source · accept / instant undo · rationale" width={760}>
            <InlineReviewDemo />
          </GalleryCard>
          <GalleryCard title="Diff Viewer 代码差异视图" hint="multi-file tabs · word highlight · context folding · hunk review · unified / split" width={760}>
            <DiffViewerDemo />
          </GalleryCard>
          <GalleryCard title="Agent Tree 多智能体执行树" hint="nested agents · status glyphs · tokens · waterfall timing · JSON inspector · simulate" width={760}>
            <AgentTreeDemo />
          </GalleryCard>
          <GalleryCard title="Token Meter Token 用量条" hint="context window · progress ring · segmented breakdown · telemetry · budget tray" width={760}>
            <TokenMeterDemo />
          </GalleryCard>
          <GalleryCard title="Sources Bar 引用来源条" hint="domain chips · disclosure header · source cards · hover arrow · select" width={760}>
            <SourcesBarDemo />
          </GalleryCard>
          <GalleryCard title="Agent Plan Card 任务规划清单" hint="hairline progress · status rows · running spinner · editable add / remove" width={760}>
            <AgentPlanCardDemo />
          </GalleryCard>
          <GalleryCard title="Artifact Canvas 产物分屏画布" hint="versions · preview / code / diff / outline · mobile frame · copy · download · fullscreen" width={760}>
            <ArtifactCanvasDemo />
          </GalleryCard>
          <GalleryCard title="Chat Thread 对话流" hint="smart stick-to-bottom · branches · copy & feedback · regenerate · streaming stop" width={760}>
            <ChatThreadDemo />
          </GalleryCard>
          <GalleryCard title="Tool Call Card 工具调用卡" hint="terminal · SQL table · search results · screenshot · approval · lazy JSON input / output" width={760}>
            <ToolCallCardDemo />
          </GalleryCard>
          <GalleryCard title="Context Tray 上下文用量面板" hint="budget bar · category filter · toggle & remove · share bars · compact & prune with undo" width={760}>
            <ContextTrayDemo />
          </GalleryCard>
          <GalleryCard title="Agent Graph 智能体编排图" hint="layered DAG · critical / retry edges · zoom · minimap · node inspector · JSON payloads" width={760}>
            <AgentGraphDemo />
          </GalleryCard>
          <GalleryCard title="Overlay Glass 浮层玻璃" hint="solid-first tiers · media frosted glass · radius ladder · interactive cursor glint · press scale" width={760}>
            <GlassDemo />
          </GalleryCard>
          <GalleryCard title="Glass Pill 玻璃胶囊" hint="floating capsule · icon slot · accent-soft badge chip · custom badge · selected ring · hover / press glint" width={760}>
            <GlassPillDemo />
          </GalleryCard>
          <GalleryCard title="Progressive Blur 渐进模糊" hint="4-slice edge feathering · top / bottom / left / right · subtle / regular / strong · wash fallback" width={760}>
            <ProgressiveBlurDemo />
          </GalleryCard>
          <GalleryCard title="Scroll Header 滚动吸顶玻璃栏" hint="flush at rest · solid bar paper when scrolled · plain / feather / bordered variants · sticky pin" width={760}>
            <ScrollHeaderDemo />
          </GalleryCard>
          <GalleryCard title="Fluid Tray 流体多级托盘" hint="single-surface view morph · inline card / bottom & centre glass trays · drag handle swipe · back reverse" width={760}>
            <FluidTrayDemo />
          </GalleryCard>
          <GalleryCard title="Dynamic Pill 灵动状态胶囊" hint="floating status capsule · morphing expand panel · hairline progress · task queue pager · auto-dismiss" width={760}>
            <DynamicPillDemo />
          </GalleryCard>
          <GalleryCard title="Selection Toolbar 划词悬浮工具栏" hint="floating glass action bar · selection anchored · inline input morph · shortcut chip · Escape back" width={760}>
            <SelectionToolbarDemo />
          </GalleryCard>
          <GalleryCard title="Spatial Stage 空间舞台" hint="pure-neutral stage · corner registration marks · glass pins · active accent ring · hover glint" width={760}>
            <SpatialStageDemo />
          </GalleryCard>
          <GalleryCard title="Slide to Confirm 滑动确认" hint="pill track · rubber-banded drag · arm at 82% · pending / success / reset · keyboard confirm" width={760}>
            <SlideToConfirmDemo />
          </GalleryCard>
          <GalleryCard title="Mobile Header 移动端导航栏" hint="sticky top bar · back button · pressable title · trailing action · top edge feather" width={760}>
            <MobileHeaderDemo />
          </GalleryCard>
          <GalleryCard title="Bottom Tab Bar 底部标签栏" hint="floating glass capsule · traveling active pill · dot / count badges · sticky dock · bottom edge feather" width={760}>
            <BottomTabBarDemo />
          </GalleryCard>
          <GalleryCard title="Floating Dock 悬浮栏" hint="floating glass dock · icon / label tabs · dot and count badges · morphing search capsule · tooltips" width={760}>
            <FloatingDockDemo />
          </GalleryCard>
          <GalleryCard title="Action Sheet 底部操作表" hint="bottom action sheet · action group · destructive row · Cancel · contained and modal" width={760}>
            <ActionSheetDemo />
          </GalleryCard>
          <GalleryCard title="Swipe Row 滑动操作行" hint="swipe to reveal actions · leading and trailing rails · toned actions · sibling close · keyboard" width={760}>
            <SwipeRowDemo />
          </GalleryCard>
          <GalleryCard title="Pull Refresh 下拉刷新" hint="damped pull-to-refresh · custom indicator · refresh button · keyboard-revealed fallback · disabled" width={760}>
            <PullRefreshDemo />
          </GalleryCard>
          <GalleryCard title="Desktop Titlebar 桌面端标题栏" hint="macOS traffic lights and Windows controls · title and subtitle · command search trigger · focus dim" width={760}>
            <DesktopTitlebarDemo />
          </GalleryCard>
          <GalleryCard title="Date Range Picker 日期范围选择" hint="two-click range · preset rail · dual-month calendar · day-count badge · bottom sheet" width={760}>
            <DateRangePickerDemo />
          </GalleryCard>
          <GalleryCard title="Field Group 表单项分组" hint="ruled legend header · responsive two-column grid from 640pt · disabled group context" width={760}>
            <FieldGroupDemo />
          </GalleryCard>
          <GalleryCard title="Filter Bar 条件筛选条" hint="saved views · rule chips · AND / OR · add popover · inline edit · zh/en" width={760}>
            <FilterBarDemo />
          </GalleryCard>
          <GalleryCard title="Date Time Picker 日期时间选择器" hint="embedded calendar · wheel time columns · 15-min steps · presets · 12h · mobile sheet" width={760}>
            <DateTimePickerDemo />
          </GalleryCard>
          <GalleryCard title="Cascader 级联选择器" hint="multi-column hairline panel · click or hover expand · change on select · breadcrumb sheet" width={760}>
            <CascaderDemo />
          </GalleryCard>
          <GalleryCard title="Shortcut Sheet 快捷键速查表" hint="shortcut registry provider · press ? or mod+/ · live filter · grouped keycap rows · system toggle" width={760}>
            <ShortcutSheetDemo />
          </GalleryCard>
          <GalleryCard title="Image Compare 图像对比滑块" hint="hairline split · drag or arrow keys · corner labels · vertical · disabled" width={760}>
            <ImageCompareDemo />
          </GalleryCard>
          <GalleryCard title="Empty State 空状态" hint="illustration variants · actions · compact · icon box" width={760}>
            <EmptyStateDemo />
          </GalleryCard>
          <GalleryCard title="Split Pane 可拖拽分栏" hint="drag or arrow keys · collapsible edges · three panes · vertical" width={760}>
            <SplitPaneDemo />
          </GalleryCard>
          <GalleryCard title="Page Header 页头" hint="breadcrumb · title · status · meta · actions · hairline rule" width={760}>
            <PageHeaderDemo />
          </GalleryCard>
          <GalleryCard title="Settings Section 设置区块" hint="title and hint column · card surface · footer save row · bare section" width={760}>
            <SettingsSectionDemo />
          </GalleryCard>
          <GalleryCard title="App Shell 应用框架" hint="sidebar · header · main well · inspector · contained desktop shell" width={760}>
            <AppShellDemo />
          </GalleryCard>
        </View>
        <View testID="gallery-footer"><Text style={{ ...fontSans("tone-text-xs"), color: inkFaint() }}>NSH Tone · W-09 gallery skeleton · light/dark · canvas × accent × axes</Text></View>
        </View>
      </ToneScrollArea>
    </ToneApp>
  );
}

mount(() => <Window id="main">{App}</Window>);
