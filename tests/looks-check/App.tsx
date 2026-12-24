import { mount, signal, Text, View } from "nsh";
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
  Select,
} from "nsh/base";
import {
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
  pickerLook,
  menuPopupLook,
  menuItemLook,
  menuItemLabel,
  menuSeparator,
  menuLabelStyle,
  popoverLook,
  tooltipLook,
  tooltipText,
  dialogCard,
  dialogTitleStyle,
  dialogTextStyle,
  sheetPanelStyle,
  toastLook,
  toastTitle,
  backdropStyle,
  cardStyle,
  cardLook,
  insetSurfaceStyle,
  rowLook,
  glassSurfaceLook,
  bodyTextStyle,
  mutedTextStyle,
  dividerStyle,
  listboxPopupLook,
  listboxOptionLook,
  listboxOptionLabel,
} from "nsh-tone";

const ITEMS = [
  { value: "a", title: "Alpha" },
  { value: "b", title: "Beta" },
];

function App() {
  const text = signal("hello");
  const checked = signal(true);
  const on = signal(true);
  const tab = signal("a");
  const open = signal<string[]>([]);
  const sort = signal("a");
  return (
    <View style={{ flex: 1, padding: 20, gap: 10, backgroundColor: "#ffffff" }}>
      <Button testID="btn-primary" {...buttonLook("primary", { size: "md" })}>
        <Text testID="label-save" style={buttonLabel("primary")}>Save</Text>
      </Button>
      <Button testID="btn-secondary" {...buttonLook("secondary", { size: "sm" })}>
        <Text style={buttonLabel("secondary", { size: "sm" })}>Back</Text>
      </Button>
      <Button testID="btn-ghost" {...buttonLook("ghost", { size: "lg" })}>
        <Text style={buttonLabel("ghost", { size: "lg" })}>More</Text>
      </Button>
      <Button testID="btn-destructive" {...buttonLook("destructive")}>
        <Text style={buttonLabel("destructive")}>Delete</Text>
      </Button>
      <Button testID="btn-accent" {...buttonLook("accent")}>
        <Text style={buttonLabel("accent")}>Accent</Text>
      </Button>
      <Button testID="btn-disabled" disabled {...buttonLook("primary", { disabled: true })}>
        <Text style={buttonLabel("primary", { disabled: true })}>Off</Text>
      </Button>
      <Button testID="btn-selected" selected {...buttonLook("secondary", { selected: true })}>
        <Text style={buttonLabel("secondary", { selected: true })}>On</Text>
      </Button>

      <Input testID="input" {...inputLook()} value={text()} onChange={(e) => text.set(e.value)} />
      <View testID="field" {...fieldLook({ invalid: false })}>
        <Text style={fieldLabelStyle()}>Name</Text>
        <Input testID="field-input" style={fieldText()} value={text()} onChange={(e) => text.set(e.value)} />
      </View>

      <Select
        testID="picker"
        items={ITEMS}
        value={sort()}
        onChange={(e) => sort.set(e.value ?? "a")}
        {...pickerLook()}
      />
      <View testID="listbox-popup" style={listboxPopupLook()}>
        <View testID="listbox-option" {...listboxOptionLook({ selected: true })}>
          <Text style={listboxOptionLabel({ selected: true })}>Alpha</Text>
        </View>
      </View>

      <Checkbox
        testID="checkbox"
        checked={checked()}
        onChange={(e) => checked.set(e.checked)}
        {...checkboxLook({ checked: () => checked() })}
        indicator={<View style={checkboxMarkStyle()} />}
      >
        <Text style={choiceLabelStyle()}>Remember</Text>
      </Checkbox>

      <Switch
        testID="switch"
        checked={on()}
        onChange={(e) => on.set(e.checked)}
        {...switchLook(() => on())}
      />

      <Tabs
        testID="tabs"
        style={tabsListStyle()}
        indicatorStyle={tabsIndicatorStyle()}
      >
        <Tab testID="tab-a" selected={tab() === "a"} onPress={() => tab.set("a")} {...tabLook({ selected: () => tab() === "a" })}>
          <Text style={tabLabelStyle({ selected: () => tab() === "a" })}>First</Text>
        </Tab>
        <Tab testID="tab-b" selected={tab() === "b"} onPress={() => tab.set("b")} {...tabLook({ selected: () => tab() === "b" })}>
          <Text style={tabLabelStyle({ selected: () => tab() === "b" })}>Second</Text>
        </Tab>
      </Tabs>

      <Progress testID="progress" value={60} {...progressLook({ tone: "success", height: 6 })} />

      <Accordion value={open()} onChange={({ value }) => open.set(value)}>
        <AccordionItem value="one">
          <AccordionTrigger testID="acc-trigger" {...disclosureTriggerLook()}>
            <Text style={disclosureLabelStyle()}>Details</Text>
            <View style={disclosureChevronStyle(() => open().includes("one"))}>
              <Text>v</Text>
            </View>
          </AccordionTrigger>
          <AccordionPanel testID="acc-panel">
            <View style={disclosurePanelStyle()}>
              <Text style={bodyTextStyle()}>Panel body</Text>
            </View>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>

      <View testID="card" {...cardLook({ interactive: true })}>
        <Text style={bodyTextStyle()}>Card body</Text>
      </View>
      <View testID="inset" style={insetSurfaceStyle()}><Text>inset</Text></View>
      <View testID="row" {...rowLook({ selected: true })}><Text style={mutedTextStyle()}>Row</Text></View>
      <View testID="popover" style={popoverLook()}><Text>pop</Text></View>
      <View testID="tooltip" style={tooltipLook()}><Text style={tooltipText()}>tip</Text></View>
      <View testID="dialog" style={dialogCard({ width: 260 })}>
        <Text style={dialogTitleStyle()}>Dialog</Text>
        <Text style={dialogTextStyle()}>Body</Text>
      </View>
      <View testID="sheet" style={sheetPanelStyle("bottom")}><Text>sheet</Text></View>
      <View testID="toast" style={toastLook()}><Text style={toastTitle()}>Saved</Text></View>
      <View testID="backdrop" style={{ ...backdropStyle(), width: 20, height: 20 }} />
      <View testID="glass" style={{ ...glassSurfaceLook("media"), width: 120, height: 40 }} />
      <View testID="menu-popup" style={menuPopupLook()}>
        <Text style={menuLabelStyle()}>Actions</Text>
        <View testID="menu-item" {...menuItemLook({ selected: true })}>
          <Text style={menuItemLabel({ selected: true })}>Open</Text>
        </View>
        <View style={menuSeparator()} />
      </View>
      <View testID="divider" style={dividerStyle()} />
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
