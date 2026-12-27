import { expect, open, test } from "nsh/test";

test("gallery light screenshot", async () => {
  const app = await open("../App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const png = await app.screenshot("docs/screenshots/gallery/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("gallery dark screenshot", async () => {
  const app = await open("../App.tsx", { colorScheme: "dark", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const png = await app.screenshot("docs/screenshots/gallery/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("button light screenshot", async () => {
  const app = await open("../src/shots/button.tsx", { colorScheme: "light", width: 760, height: 480 });
  await app.waitFor("text:ToneButton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/button/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("button dark screenshot", async () => {
  const app = await open("../src/shots/button.tsx", { colorScheme: "dark", width: 760, height: 480 });
  await app.waitFor("text:ToneButton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/button/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("input light screenshot", async () => {
  const app = await open("../src/shots/input.tsx", { colorScheme: "light", width: 760, height: 616 });
  await app.waitFor("text:ToneInput", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/input/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("input dark screenshot", async () => {
  const app = await open("../src/shots/input.tsx", { colorScheme: "dark", width: 760, height: 616 });
  await app.waitFor("text:ToneInput", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/input/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("textarea light screenshot", async () => {
  const app = await open("../src/shots/textarea.tsx", { colorScheme: "light", width: 760, height: 520 });
  await app.waitFor("text:ToneTextarea", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/textarea/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("textarea dark screenshot", async () => {
  const app = await open("../src/shots/textarea.tsx", { colorScheme: "dark", width: 760, height: 520 });
  await app.waitFor("text:ToneTextarea", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/textarea/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("checkbox light screenshot", async () => {
  const app = await open("../src/shots/checkbox.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("text:ToneCheckbox", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/checkbox/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("checkbox dark screenshot", async () => {
  const app = await open("../src/shots/checkbox.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("text:ToneCheckbox", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/checkbox/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("radio-group light screenshot", async () => {
  const app = await open("../src/shots/radio-group.tsx", { colorScheme: "light", width: 760, height: 616 });
  await app.waitFor("text:ToneRadioGroup", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/radio-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("radio-group dark screenshot", async () => {
  const app = await open("../src/shots/radio-group.tsx", { colorScheme: "dark", width: 760, height: 616 });
  await app.waitFor("text:ToneRadioGroup", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/radio-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("switch light screenshot", async () => {
  const app = await open("../src/shots/switch.tsx", { colorScheme: "light", width: 760, height: 480 });
  await app.waitFor("text:ToneSwitch", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/switch/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("switch dark screenshot", async () => {
  const app = await open("../src/shots/switch.tsx", { colorScheme: "dark", width: 760, height: 480 });
  await app.waitFor("text:ToneSwitch", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/switch/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("slider light screenshot", async () => {
  const app = await open("../src/shots/slider.tsx", { colorScheme: "light", width: 760, height: 616 });
  await app.waitFor("text:ToneSlider", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/slider/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("slider dark screenshot", async () => {
  const app = await open("../src/shots/slider.tsx", { colorScheme: "dark", width: 760, height: 616 });
  await app.waitFor("text:ToneSlider", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/slider/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("select light screenshot", async () => {
  const app = await open("../src/shots/select.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("text:ToneSelect", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/select/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("select dark screenshot", async () => {
  const app = await open("../src/shots/select.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("text:ToneSelect", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/select/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("combobox light screenshot", async () => {
  const app = await open("../src/shots/combobox.tsx", { colorScheme: "light", width: 760, height: 360 });
  await app.waitFor("text:ToneCombobox", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/combobox/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("combobox dark screenshot", async () => {
  const app = await open("../src/shots/combobox.tsx", { colorScheme: "dark", width: 760, height: 360 });
  await app.waitFor("text:ToneCombobox", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/combobox/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dialog light screenshot", async () => {
  const app = await open("../src/shots/dialog.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("role:dialog[Edit profile]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dialog/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dialog dark screenshot", async () => {
  const app = await open("../src/shots/dialog.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("role:dialog[Edit profile]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dialog/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sheet light screenshot", async () => {
  const app = await open("../src/shots/sheet.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("role:dialog[Filters]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/sheet/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sheet dark screenshot", async () => {
  const app = await open("../src/shots/sheet.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("role:dialog[Filters]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/sheet/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("popover light screenshot", async () => {
  const app = await open("../src/shots/popover.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("id:demo-popover", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/popover/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("popover dark screenshot", async () => {
  const app = await open("../src/shots/popover.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("id:demo-popover", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/popover/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tooltip light screenshot", async () => {
  const app = await open("../src/shots/tooltip.tsx", { colorScheme: "light", width: 760, height: 180 });
  await app.waitFor("id:demo-tooltip", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/tooltip/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tooltip dark screenshot", async () => {
  const app = await open("../src/shots/tooltip.tsx", { colorScheme: "dark", width: 760, height: 180 });
  await app.waitFor("id:demo-tooltip", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/tooltip/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dropdown-menu light screenshot", async () => {
  const app = await open("../src/shots/dropdown-menu.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("id:demo-dropdown-new", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dropdown-menu/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dropdown-menu dark screenshot", async () => {
  const app = await open("../src/shots/dropdown-menu.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("id:demo-dropdown-new", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dropdown-menu/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tabs light screenshot", async () => {
  const app = await open("../src/shots/tabs.tsx", { colorScheme: "light", width: 760, height: 360 });
  await app.waitFor("text:Active: tokens", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/tabs/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tabs dark screenshot", async () => {
  const app = await open("../src/shots/tabs.tsx", { colorScheme: "dark", width: 760, height: 360 });
  await app.waitFor("text:Active: tokens", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/tabs/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("accordion light screenshot", async () => {
  const app = await open("../src/shots/accordion.tsx", { colorScheme: "light", width: 760, height: 500 });
  await app.waitFor("text:Design tokens · 设计令牌", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/accordion/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("accordion dark screenshot", async () => {
  const app = await open("../src/shots/accordion.tsx", { colorScheme: "dark", width: 760, height: 500 });
  await app.waitFor("text:Design tokens · 设计令牌", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/accordion/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toaster light screenshot", async () => {
  const app = await open("../src/shots/toaster.tsx", { colorScheme: "light", width: 760, height: 270 });
  await app.waitFor("text:Saved", { timeout: 10000 });
  await app.wait(500);
  await app.hover("id:tone-toaster-toast-saved");
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/toaster/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toaster dark screenshot", async () => {
  const app = await open("../src/shots/toaster.tsx", { colorScheme: "dark", width: 760, height: 270 });
  await app.waitFor("text:Saved", { timeout: 10000 });
  await app.wait(500);
  await app.hover("id:tone-toaster-toast-saved");
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/toaster/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progress light screenshot", async () => {
  const app = await open("../src/shots/progress.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("text:ToneProgress", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/progress/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progress dark screenshot", async () => {
  const app = await open("../src/shots/progress.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("text:ToneProgress", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/progress/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("badge light screenshot", async () => {
  const app = await open("../src/shots/badge.tsx", { colorScheme: "light", width: 760, height: 360 });
  await app.waitFor("text:ToneBadge", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/badge/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("badge dark screenshot", async () => {
  const app = await open("../src/shots/badge.tsx", { colorScheme: "dark", width: 760, height: 360 });
  await app.waitFor("text:ToneBadge", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/badge/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("card light screenshot", async () => {
  const app = await open("../src/shots/card.tsx", { colorScheme: "light", width: 760, height: 360 });
  await app.waitFor("text:ToneCard", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("card dark screenshot", async () => {
  const app = await open("../src/shots/card.tsx", { colorScheme: "dark", width: 760, height: 360 });
  await app.waitFor("text:ToneCard", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("separator light screenshot", async () => {
  const app = await open("../src/shots/separator.tsx", { colorScheme: "light", width: 760, height: 240 });
  await app.waitFor("text:ToneSeparator", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/separator/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("separator dark screenshot", async () => {
  const app = await open("../src/shots/separator.tsx", { colorScheme: "dark", width: 760, height: 240 });
  await app.waitFor("text:ToneSeparator", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/separator/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("kbd light screenshot", async () => {
  const app = await open("../src/shots/kbd.tsx", { colorScheme: "light", width: 760, height: 180 });
  await app.waitFor("text:ToneKbd", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/kbd/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("kbd dark screenshot", async () => {
  const app = await open("../src/shots/kbd.tsx", { colorScheme: "dark", width: 760, height: 180 });
  await app.waitFor("text:ToneKbd", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/kbd/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("label light screenshot", async () => {
  const app = await open("../src/shots/label.tsx", { colorScheme: "light", width: 760, height: 190 });
  await app.waitFor("text:ToneLabel", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/label/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("label dark screenshot", async () => {
  const app = await open("../src/shots/label.tsx", { colorScheme: "dark", width: 760, height: 190 });
  await app.waitFor("text:ToneLabel", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/label/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("field light screenshot", async () => {
  const app = await open("../src/shots/field.tsx", { colorScheme: "light", width: 760, height: 270 });
  await app.waitFor("text:ToneField", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/field/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("field dark screenshot", async () => {
  const app = await open("../src/shots/field.tsx", { colorScheme: "dark", width: 760, height: 270 });
  await app.waitFor("text:ToneField", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/field/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("spinner light screenshot", async () => {
  const app = await open("../src/shots/spinner.tsx", { colorScheme: "light", width: 760, height: 230 });
  await app.waitFor("text:ToneSpinner", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/spinner/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("spinner dark screenshot", async () => {
  const app = await open("../src/shots/spinner.tsx", { colorScheme: "dark", width: 760, height: 230 });
  await app.waitFor("text:ToneSpinner", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/spinner/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("skeleton light screenshot", async () => {
  const app = await open("../src/shots/skeleton.tsx", { colorScheme: "light", width: 760, height: 290 });
  await app.waitFor("text:ToneSkeleton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/skeleton/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("skeleton dark screenshot", async () => {
  const app = await open("../src/shots/skeleton.tsx", { colorScheme: "dark", width: 760, height: 290 });
  await app.waitFor("text:ToneSkeleton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/skeleton/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("copy-button light screenshot", async () => {
  const app = await open("../src/shots/copy-button.tsx", { colorScheme: "light", width: 760, height: 190 });
  await app.waitFor("text:ToneCopyButton", { timeout: 10000 });
  await app.press("id:shot-copy");
  await app.waitFor("text:Copied", { timeout: 3000 });
  const png = await app.screenshot("docs/screenshots/copy-button/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("copy-button dark screenshot", async () => {
  const app = await open("../src/shots/copy-button.tsx", { colorScheme: "dark", width: 760, height: 190 });
  await app.waitFor("text:ToneCopyButton", { timeout: 10000 });
  await app.press("id:shot-copy");
  await app.waitFor("text:Copied", { timeout: 3000 });
  const png = await app.screenshot("docs/screenshots/copy-button/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stateful-button light screenshot", async () => {
  const app = await open("../src/shots/stateful-button.tsx", { colorScheme: "light", width: 760, height: 190 });
  await app.waitFor("text:ToneStatefulButton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/stateful-button/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stateful-button dark screenshot", async () => {
  const app = await open("../src/shots/stateful-button.tsx", { colorScheme: "dark", width: 760, height: 190 });
  await app.waitFor("text:ToneStatefulButton", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/stateful-button/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toggle light screenshot", async () => {
  const app = await open("../src/shots/toggle.tsx", { colorScheme: "light", width: 760, height: 190 });
  await app.waitFor("text:ToneToggle", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toggle/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toggle dark screenshot", async () => {
  const app = await open("../src/shots/toggle.tsx", { colorScheme: "dark", width: 760, height: 190 });
  await app.waitFor("text:ToneToggle", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toggle/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toggle-group light screenshot", async () => {
  const app = await open("../src/shots/toggle-group.tsx", { colorScheme: "light", width: 760, height: 190 });
  await app.waitFor("text:ToneToggleGroup", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toggle-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toggle-group dark screenshot", async () => {
  const app = await open("../src/shots/toggle-group.tsx", { colorScheme: "dark", width: 760, height: 190 });
  await app.waitFor("text:ToneToggleGroup", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toggle-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toolbar light screenshot", async () => {
  const app = await open("../src/shots/toolbar.tsx", { colorScheme: "light", width: 760, height: 200 });
  await app.waitFor("text:ToneToolbar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toolbar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toolbar dark screenshot", async () => {
  const app = await open("../src/shots/toolbar.tsx", { colorScheme: "dark", width: 760, height: 200 });
  await app.waitFor("text:ToneToolbar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/toolbar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("scroll-area light screenshot", async () => {
  const app = await open("../src/shots/scroll-area.tsx", { colorScheme: "light", width: 760, height: 260 });
  await app.waitFor("text:ToneScrollArea", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/scroll-area/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("scroll-area dark screenshot", async () => {
  const app = await open("../src/shots/scroll-area.tsx", { colorScheme: "dark", width: 760, height: 260 });
  await app.waitFor("text:ToneScrollArea", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/scroll-area/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("split-button light screenshot", async () => {
  const app = await open("../src/shots/split-button.tsx", { colorScheme: "light", width: 760, height: 320 });
  await app.waitFor("text:ToneSplitButton", { timeout: 10000 });
  await app.waitFor("id:shot-sb-open-menu-save", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/split-button/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("split-button dark screenshot", async () => {
  const app = await open("../src/shots/split-button.tsx", { colorScheme: "dark", width: 760, height: 320 });
  await app.waitFor("text:ToneSplitButton", { timeout: 10000 });
  await app.waitFor("id:shot-sb-open-menu-save", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/split-button/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("carousel light screenshot", async () => {
  const app = await open("../src/shots/carousel.tsx", { colorScheme: "light", width: 760, height: 350 });
  await app.waitFor("text:ToneCarousel", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/carousel/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("carousel dark screenshot", async () => {
  const app = await open("../src/shots/carousel.tsx", { colorScheme: "dark", width: 760, height: 350 });
  await app.waitFor("text:ToneCarousel", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/carousel/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sound light screenshot", async () => {
  const app = await open("../src/shots/sound.tsx", { colorScheme: "light", width: 760, height: 240 });
  await app.waitFor("text:ToneSoundProvider", { timeout: 10000 });
  await app.waitFor("text:Loaded 6 / 6 · Master 70% · On", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/sound/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sound dark screenshot", async () => {
  const app = await open("../src/shots/sound.tsx", { colorScheme: "dark", width: 760, height: 240 });
  await app.waitFor("text:ToneSoundProvider", { timeout: 10000 });
  await app.waitFor("text:Loaded 6 / 6 · Master 70% · On", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/sound/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("number-field light screenshot", async () => {
  const app = await open("../src/shots/number-field.tsx", { colorScheme: "light", width: 760, height: 290 });
  await app.waitFor("text:ToneNumberField", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/number-field/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("number-field dark screenshot", async () => {
  const app = await open("../src/shots/number-field.tsx", { colorScheme: "dark", width: 760, height: 290 });
  await app.waitFor("text:ToneNumberField", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/number-field/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("otp-input light screenshot", async () => {
  const app = await open("../src/shots/otp-input.tsx", { colorScheme: "light", width: 760, height: 310 });
  await app.waitFor("text:ToneOtpInput", { timeout: 10000 });
  await app.type("id:shot-otp-code", "");
  const png = await app.screenshot("docs/screenshots/otp-input/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("otp-input dark screenshot", async () => {
  const app = await open("../src/shots/otp-input.tsx", { colorScheme: "dark", width: 760, height: 310 });
  await app.waitFor("text:ToneOtpInput", { timeout: 10000 });
  await app.type("id:shot-otp-code", "");
  const png = await app.screenshot("docs/screenshots/otp-input/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("calendar light screenshot", async () => {
  const app = await open("../src/shots/calendar.tsx", { colorScheme: "light", width: 760, height: 410 });
  await app.waitFor("text:ToneCalendar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/calendar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("calendar dark screenshot", async () => {
  const app = await open("../src/shots/calendar.tsx", { colorScheme: "dark", width: 760, height: 410 });
  await app.waitFor("text:ToneCalendar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/calendar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-picker light screenshot", async () => {
  const app = await open("../src/shots/date-picker.tsx", { colorScheme: "light", width: 760, height: 580 });
  await app.waitFor("text:ToneDatePicker", { timeout: 10000 });
  await app.press("role:combobox[Schedule]");
  await app.waitFor("role:button[This week]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/date-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-picker dark screenshot", async () => {
  const app = await open("../src/shots/date-picker.tsx", { colorScheme: "dark", width: 760, height: 580 });
  await app.waitFor("text:ToneDatePicker", { timeout: 10000 });
  await app.press("role:combobox[Schedule]");
  await app.waitFor("role:button[This week]", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/date-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("time-picker light screenshot", async () => {
  const app = await open("../src/shots/time-picker.tsx", { colorScheme: "light", width: 760, height: 350 });
  await app.waitFor("text:ToneTimePicker", { timeout: 10000 });
  await app.press("id:shot-time-main-segment-hour");
  await app.waitUntil(() => app.spanStyle("id:shot-time-main-segment-hour >> text:09")?.color === "#ffffffff", { timeout: 2000 });
  const png = await app.screenshot("docs/screenshots/time-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("time-picker dark screenshot", async () => {
  const app = await open("../src/shots/time-picker.tsx", { colorScheme: "dark", width: 760, height: 350 });
  await app.waitFor("text:ToneTimePicker", { timeout: 10000 });
  await app.press("id:shot-time-main-segment-hour");
  await app.waitUntil(() => app.spanStyle("id:shot-time-main-segment-hour >> text:09")?.color === "#0a0a0bff", { timeout: 2000 });
  const png = await app.screenshot("docs/screenshots/time-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("color-picker light screenshot", async () => {
  const app = await open("../src/shots/color-picker.tsx", { colorScheme: "light", width: 760, height: 520 });
  await app.waitFor("text:ToneColorPicker", { timeout: 10000 });
  await app.press("id:shot-color-main-trigger");
  await app.waitFor("id:shot-color-main-popup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/color-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("color-picker dark screenshot", async () => {
  const app = await open("../src/shots/color-picker.tsx", { colorScheme: "dark", width: 760, height: 520 });
  await app.waitFor("text:ToneColorPicker", { timeout: 10000 });
  await app.press("id:shot-color-main-trigger");
  await app.waitFor("id:shot-color-main-popup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/color-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rich-text-editor light screenshot", async () => {
  const app = await open("../src/shots/rich-text-editor.tsx", { colorScheme: "light", width: 760, height: 520 });
  await app.waitFor("text:ToneRichTextEditor", { timeout: 10000 });
  await app.waitFor("id:shot-rich-main-editor", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/rich-text-editor/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rich-text-editor dark screenshot", async () => {
  const app = await open("../src/shots/rich-text-editor.tsx", { colorScheme: "dark", width: 760, height: 520 });
  await app.waitFor("text:ToneRichTextEditor", { timeout: 10000 });
  await app.waitFor("id:shot-rich-main-editor", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/rich-text-editor/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("confirm-dialog light screenshot", async () => {
  const app = await open("../src/shots/confirm-dialog.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("role:alertdialog[Delete workspace?]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/confirm-dialog/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("confirm-dialog dark screenshot", async () => {
  const app = await open("../src/shots/confirm-dialog.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("role:alertdialog[Delete workspace?]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/confirm-dialog/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("drawer light screenshot", async () => {
  const app = await open("../src/shots/drawer.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("role:dialog[Filter notes]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/drawer/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("drawer dark screenshot", async () => {
  const app = await open("../src/shots/drawer.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("role:dialog[Filter notes]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/drawer/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("hover-card light screenshot", async () => {
  const app = await open("../src/shots/hover-card.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("id:demo-hover-card", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/hover-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("hover-card dark screenshot", async () => {
  const app = await open("../src/shots/hover-card.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("id:demo-hover-card", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/hover-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("context-menu light screenshot", async () => {
  const app = await open("../src/shots/context-menu.tsx", { colorScheme: "light", width: 760, height: 400 });
  await app.waitFor("id:demo-context-open", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/context-menu/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("context-menu dark screenshot", async () => {
  const app = await open("../src/shots/context-menu.tsx", { colorScheme: "dark", width: 760, height: 400 });
  await app.waitFor("id:demo-context-open", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/context-menu/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("command-dialog light screenshot", async () => {
  const app = await open("../src/shots/command-dialog.tsx", { colorScheme: "light", width: 760, height: 520 });
  await app.waitFor("role:listbox[Commands]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/command-dialog/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("command-dialog dark screenshot", async () => {
  const app = await open("../src/shots/command-dialog.tsx", { colorScheme: "dark", width: 760, height: 520 });
  await app.waitFor("role:listbox[Commands]", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/command-dialog/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("menubar light screenshot", async () => {
  const app = await open("../src/shots/menubar.tsx", { colorScheme: "light", width: 760, height: 420 });
  await app.waitFor("id:demo-menubar-file-new", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/menubar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("menubar dark screenshot", async () => {
  const app = await open("../src/shots/menubar.tsx", { colorScheme: "dark", width: 760, height: 420 });
  await app.waitFor("id:demo-menubar-file-new", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/menubar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("pagination light screenshot", async () => {
  const app = await open("../src/shots/pagination.tsx", { colorScheme: "light", width: 760, height: 291 });
  await app.waitFor("text:TonePagination", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/pagination/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("pagination dark screenshot", async () => {
  const app = await open("../src/shots/pagination.tsx", { colorScheme: "dark", width: 760, height: 291 });
  await app.waitFor("text:TonePagination", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 220));
  const png = await app.screenshot("docs/screenshots/pagination/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("collapsible light screenshot", async () => {
  const app = await open("../src/shots/collapsible.tsx", { colorScheme: "light", width: 760, height: 510 });
  await app.waitFor("text:ToneCollapsible", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 350));
  const png = await app.screenshot("docs/screenshots/collapsible/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("collapsible dark screenshot", async () => {
  const app = await open("../src/shots/collapsible.tsx", { colorScheme: "dark", width: 760, height: 510 });
  await app.waitFor("text:ToneCollapsible", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 350));
  const png = await app.screenshot("docs/screenshots/collapsible/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tree-view light screenshot", async () => {
  const app = await open("../src/shots/tree-view.tsx", { colorScheme: "light", width: 760, height: 700 });
  await app.waitFor("text:ToneTreeView", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/tree-view/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tree-view dark screenshot", async () => {
  const app = await open("../src/shots/tree-view.tsx", { colorScheme: "dark", width: 760, height: 700 });
  await app.waitFor("text:ToneTreeView", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/tree-view/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("meter light screenshot", async () => {
  const app = await open("../src/shots/meter.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("text:ToneMeter", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/meter/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("meter dark screenshot", async () => {
  const app = await open("../src/shots/meter.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("text:ToneMeter", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/meter/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("table light screenshot", async () => {
  const app = await open("../src/shots/table.tsx", { colorScheme: "light", width: 760, height: 500 });
  await app.waitFor("text:ToneTable", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/table/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("table dark screenshot", async () => {
  const app = await open("../src/shots/table.tsx", { colorScheme: "dark", width: 760, height: 500 });
  await app.waitFor("text:ToneTable", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/table/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("data-table light screenshot", async () => {
  const app = await open("../src/shots/data-table.tsx", { colorScheme: "light", width: 760, height: 590 });
  await app.waitFor("text:ToneDataTable", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/data-table/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("data-table dark screenshot", async () => {
  const app = await open("../src/shots/data-table.tsx", { colorScheme: "dark", width: 760, height: 590 });
  await app.waitFor("text:ToneDataTable", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/data-table/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("code-block light screenshot", async () => {
  const app = await open("../src/shots/code-block.tsx", { colorScheme: "light", width: 760, height: 780 });
  await app.waitFor("text:ToneCodeBlock", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/code-block/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("code-block dark screenshot", async () => {
  const app = await open("../src/shots/code-block.tsx", { colorScheme: "dark", width: 760, height: 780 });
  await app.waitFor("text:ToneCodeBlock", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/code-block/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("prose light screenshot", async () => {
  const app = await open("../src/shots/prose.tsx", { colorScheme: "light", width: 760, height: 840 });
  await app.waitFor("text:ToneProse", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/prose/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("prose dark screenshot", async () => {
  const app = await open("../src/shots/prose.tsx", { colorScheme: "dark", width: 760, height: 840 });
  await app.waitFor("text:ToneProse", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/prose/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-nav-stack light screenshot", async () => {
  const app = await open("../src/shots/mobile-nav-stack.tsx", { colorScheme: "light", width: 760, height: 530 });
  await app.waitFor("text:ToneMobileNavStack", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/mobile-nav-stack/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-nav-stack dark screenshot", async () => {
  const app = await open("../src/shots/mobile-nav-stack.tsx", { colorScheme: "dark", width: 760, height: 530 });
  await app.waitFor("text:ToneMobileNavStack", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/mobile-nav-stack/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("button-group light screenshot", async () => {
  const app = await open("../src/shots/button-group.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("text:ToneButtonGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/button-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("button-group dark screenshot", async () => {
  const app = await open("../src/shots/button-group.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("text:ToneButtonGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/button-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("aspect-ratio light screenshot", async () => {
  const app = await open("../src/shots/aspect-ratio.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("text:ToneAspectRatio", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/aspect-ratio/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("aspect-ratio dark screenshot", async () => {
  const app = await open("../src/shots/aspect-ratio.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("text:ToneAspectRatio", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/aspect-ratio/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("inline-edit light screenshot", async () => {
  const app = await open("../src/shots/inline-edit.tsx", { colorScheme: "light", width: 760, height: 320 });
  await app.waitFor("text:ToneInlineEdit", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/inline-edit/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("inline-edit dark screenshot", async () => {
  const app = await open("../src/shots/inline-edit.tsx", { colorScheme: "dark", width: 760, height: 320 });
  await app.waitFor("text:ToneInlineEdit", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/inline-edit/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rating light screenshot", async () => {
  const app = await open("../src/shots/rating.tsx", { colorScheme: "light", width: 760, height: 366 });
  await app.waitFor("text:ToneRating", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/rating/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rating dark screenshot", async () => {
  const app = await open("../src/shots/rating.tsx", { colorScheme: "dark", width: 760, height: 366 });
  await app.waitFor("text:ToneRating", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/rating/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mark light screenshot", async () => {
  const app = await open("../src/shots/mark.tsx", { colorScheme: "light", width: 760, height: 280 });
  await app.waitFor("text:ToneMark · ToneSealDot", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/mark/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mark dark screenshot", async () => {
  const app = await open("../src/shots/mark.tsx", { colorScheme: "dark", width: 760, height: 280 });
  await app.waitFor("text:ToneMark · ToneSealDot", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/mark/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("motion-root light screenshot", async () => {
  const app = await open("../src/shots/motion-root.tsx", { colorScheme: "light", width: 760, height: 280 });
  await app.waitFor("text:ToneMotionRoot", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/motion-root/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("motion-root dark screenshot", async () => {
  const app = await open("../src/shots/motion-root.tsx", { colorScheme: "dark", width: 760, height: 280 });
  await app.waitFor("text:ToneMotionRoot", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/motion-root/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("density-toggle light screenshot", async () => {
  const app = await open("../src/shots/density-toggle.tsx", { colorScheme: "light", width: 760, height: 366 });
  await app.waitFor("text:ToneDensityToggle", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/density-toggle/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("density-toggle dark screenshot", async () => {
  const app = await open("../src/shots/density-toggle.tsx", { colorScheme: "dark", width: 760, height: 366 });
  await app.waitFor("text:ToneDensityToggle", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/density-toggle/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("font-size-control light screenshot", async () => {
  const app = await open("../src/shots/font-size-control.tsx", { colorScheme: "light", width: 760, height: 360 });
  await app.waitFor("text:ToneFontSizeControl", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/font-size-control/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("font-size-control dark screenshot", async () => {
  const app = await open("../src/shots/font-size-control.tsx", { colorScheme: "dark", width: 760, height: 360 });
  await app.waitFor("text:ToneFontSizeControl", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/font-size-control/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("input-group light screenshot", async () => {
  const app = await open("../src/shots/input-group.tsx", { colorScheme: "light", width: 760, height: 310 });
  await app.waitFor("text:ToneInputGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/input-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("input-group dark screenshot", async () => {
  const app = await open("../src/shots/input-group.tsx", { colorScheme: "dark", width: 760, height: 310 });
  await app.waitFor("text:ToneInputGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/input-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("checkbox-group light screenshot", async () => {
  const app = await open("../src/shots/checkbox-group.tsx", { colorScheme: "light", width: 760, height: 570 });
  await app.waitFor("text:ToneCheckboxGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/checkbox-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("checkbox-group dark screenshot", async () => {
  const app = await open("../src/shots/checkbox-group.tsx", { colorScheme: "dark", width: 760, height: 570 });
  await app.waitFor("text:ToneCheckboxGroup", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/checkbox-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("preset-tile light screenshot", async () => {
  const app = await open("../src/shots/preset-tile.tsx", { colorScheme: "light", width: 760, height: 580 });
  await app.waitFor("text:TonePresetTile", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/preset-tile/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("preset-tile dark screenshot", async () => {
  const app = await open("../src/shots/preset-tile.tsx", { colorScheme: "dark", width: 760, height: 580 });
  await app.waitFor("text:TonePresetTile", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/preset-tile/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tag-input light screenshot", async () => {
  const app = await open("../src/shots/tag-input.tsx", { colorScheme: "light", width: 760, height: 366 });
  await app.waitFor("text:ToneTagInput", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/tag-input/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tag-input dark screenshot", async () => {
  const app = await open("../src/shots/tag-input.tsx", { colorScheme: "dark", width: 760, height: 366 });
  await app.waitFor("text:ToneTagInput", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/tag-input/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("file-dropzone light screenshot", async () => {
  const app = await open("../src/shots/file-dropzone.tsx", { colorScheme: "light", width: 760, height: 810 });
  await app.waitFor("text:ToneFileDropzone", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/file-dropzone/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("file-dropzone dark screenshot", async () => {
  const app = await open("../src/shots/file-dropzone.tsx", { colorScheme: "dark", width: 760, height: 810 });
  await app.waitFor("text:ToneFileDropzone", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/file-dropzone/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("form light screenshot", async () => {
  const app = await open("../src/shots/form.tsx", { colorScheme: "light", width: 760, height: 430 });
  await app.waitFor("text:ToneForm", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/form/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("form dark screenshot", async () => {
  const app = await open("../src/shots/form.tsx", { colorScheme: "dark", width: 760, height: 430 });
  await app.waitFor("text:ToneForm", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 300));
  const png = await app.screenshot("docs/screenshots/form/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tree-select light screenshot", async () => {
  const app = await open("../src/shots/tree-select.tsx", { colorScheme: "light", width: 760, height: 509 });
  await app.waitFor("text:ToneTreeSelect", { timeout: 10000 });
  await app.press("role:combobox[Component]");
  await app.waitFor("role:tree", { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 250));
  const png = await app.screenshot("docs/screenshots/tree-select/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tree-select dark screenshot", async () => {
  const app = await open("../src/shots/tree-select.tsx", { colorScheme: "dark", width: 760, height: 509 });
  await app.waitFor("text:ToneTreeSelect", { timeout: 10000 });
  await app.press("role:combobox[Component]");
  await app.waitFor("role:tree", { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 250));
  const png = await app.screenshot("docs/screenshots/tree-select/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("transfer light screenshot", async () => {
  const app = await open("../src/shots/transfer.tsx", { colorScheme: "light", width: 760, height: 820 });
  await app.waitFor("text:ToneTransfer", { timeout: 10000 });
  await app.press("id:shot-tf-wide-source-item-deploy");
  await app.press("id:shot-tf-wide-source-item-audit");
  await app.press("id:shot-tf-wide-target-item-tokens");
  await app.press("id:shot-tf-narrow-source-item-audit");
  await app.press("id:shot-tf-narrow-target-item-deploy");
  await new Promise((r) => setTimeout(r, 250));
  const png = await app.screenshot("docs/screenshots/transfer/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("transfer dark screenshot", async () => {
  const app = await open("../src/shots/transfer.tsx", { colorScheme: "dark", width: 760, height: 820 });
  await app.waitFor("text:ToneTransfer", { timeout: 10000 });
  await app.press("id:shot-tf-wide-source-item-deploy");
  await app.press("id:shot-tf-wide-source-item-audit");
  await app.press("id:shot-tf-wide-target-item-tokens");
  await app.press("id:shot-tf-narrow-source-item-audit");
  await app.press("id:shot-tf-narrow-target-item-deploy");
  await new Promise((r) => setTimeout(r, 250));
  const png = await app.screenshot("docs/screenshots/transfer/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("lightbox light screenshot", async () => {
  const app = await open("../src/shots/lightbox.tsx", { colorScheme: "light", width: 760, height: 820 });
  await app.waitFor("text:Mountain lake", { timeout: 10000 });
  await app.waitUntil(() => app.viewStyle("id:shot-lb-image")?.opacity === 1, { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 200));
  const png = await app.screenshot("docs/screenshots/lightbox/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("lightbox dark screenshot", async () => {
  const app = await open("../src/shots/lightbox.tsx", { colorScheme: "dark", width: 760, height: 820 });
  await app.waitFor("text:Mountain lake", { timeout: 10000 });
  await app.waitUntil(() => app.viewStyle("id:shot-lb-image")?.opacity === 1, { timeout: 5000 });
  // The viewer forces dark tokens either way; advance to slide 2 for the dark shot.
  await app.press("id:shot-lb-next");
  await app.waitFor("text:Forest path", { timeout: 5000 });
  await app.waitUntil(() => app.viewStyle("id:shot-lb-image")?.opacity === 1, { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 200));
  const png = await app.screenshot("docs/screenshots/lightbox/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("segmented-control light screenshot", async () => {
  const app = await open("../src/shots/segmented-control.tsx", { colorScheme: "light", width: 760, height: 291 });
  await app.waitFor("text:ToneSegmentedControl", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/segmented-control/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("segmented-control dark screenshot", async () => {
  const app = await open("../src/shots/segmented-control.tsx", { colorScheme: "dark", width: 760, height: 291 });
  await app.waitFor("text:ToneSegmentedControl", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/segmented-control/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("locale-switcher light screenshot", async () => {
  const app = await open("../src/shots/locale-switcher.tsx", { colorScheme: "light", width: 760, height: 260 });
  await app.waitFor("text:ToneLocaleSwitcher", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/locale-switcher/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("locale-switcher dark screenshot", async () => {
  const app = await open("../src/shots/locale-switcher.tsx", { colorScheme: "dark", width: 760, height: 260 });
  await app.waitFor("text:ToneLocaleSwitcher", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/locale-switcher/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("floating-bar light screenshot", async () => {
  const app = await open("../src/shots/floating-bar.tsx", { colorScheme: "light", width: 760, height: 280 });
  await app.waitFor("text:ToneFloatingBar", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/floating-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("floating-bar dark screenshot", async () => {
  const app = await open("../src/shots/floating-bar.tsx", { colorScheme: "dark", width: 760, height: 280 });
  await app.waitFor("text:ToneFloatingBar", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/floating-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("breadcrumb light screenshot", async () => {
  const app = await open("../src/shots/breadcrumb.tsx", { colorScheme: "light", width: 760, height: 230 });
  await app.waitFor("text:ToneBreadcrumb", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/breadcrumb/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("breadcrumb dark screenshot", async () => {
  const app = await open("../src/shots/breadcrumb.tsx", { colorScheme: "dark", width: 760, height: 230 });
  await app.waitFor("text:ToneBreadcrumb", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/breadcrumb/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stepper light screenshot", async () => {
  const app = await open("../src/shots/stepper.tsx", { colorScheme: "light", width: 760, height: 366 });
  await app.waitFor("text:ToneStepper", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/stepper/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stepper dark screenshot", async () => {
  const app = await open("../src/shots/stepper.tsx", { colorScheme: "dark", width: 760, height: 366 });
  await app.waitFor("text:ToneStepper", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/stepper/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sidebar-nav light screenshot", async () => {
  const app = await open("../src/shots/sidebar-nav.tsx", { colorScheme: "light", width: 760, height: 400 });
  await app.waitFor("text:ToneSidebarNav", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/sidebar-nav/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sidebar-nav dark screenshot", async () => {
  const app = await open("../src/shots/sidebar-nav.tsx", { colorScheme: "dark", width: 760, height: 400 });
  await app.waitFor("text:ToneSidebarNav", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/sidebar-nav/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toc light screenshot", async () => {
  const app = await open("../src/shots/toc.tsx", { colorScheme: "light", width: 760, height: 340 });
  await app.waitFor("text:ToneToc", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/toc/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("toc dark screenshot", async () => {
  const app = await open("../src/shots/toc.tsx", { colorScheme: "dark", width: 760, height: 340 });
  await app.waitFor("text:ToneToc", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/toc/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("alert light screenshot", async () => {
  const app = await open("../src/shots/alert.tsx", { colorScheme: "light", width: 760, height: 570 });
  await app.waitFor("text:ToneAlert", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/alert/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("alert dark screenshot", async () => {
  const app = await open("../src/shots/alert.tsx", { colorScheme: "dark", width: 760, height: 570 });
  await app.waitFor("text:ToneAlert", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/alert/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("banner light screenshot", async () => {
  const app = await open("../src/shots/banner.tsx", { colorScheme: "light", width: 760, height: 510 });
  await app.waitFor("text:ToneBanner", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/banner/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("banner dark screenshot", async () => {
  const app = await open("../src/shots/banner.tsx", { colorScheme: "dark", width: 760, height: 510 });
  await app.waitFor("text:ToneBanner", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/banner/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("status-view light screenshot", async () => {
  const app = await open("../src/shots/status-view.tsx", { colorScheme: "light", width: 760, height: 616 });
  await app.waitFor("text:ToneStatusView", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/status-view/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("status-view dark screenshot", async () => {
  const app = await open("../src/shots/status-view.tsx", { colorScheme: "dark", width: 760, height: 616 });
  await app.waitFor("text:ToneStatusView", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/status-view/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("callout light screenshot", async () => {
  const app = await open("../src/shots/callout.tsx", { colorScheme: "light", width: 760, height: 678 });
  await app.waitFor("text:ToneCallout", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/callout/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("callout dark screenshot", async () => {
  const app = await open("../src/shots/callout.tsx", { colorScheme: "dark", width: 760, height: 678 });
  await app.waitFor("text:ToneCallout", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/callout/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("descriptions light screenshot", async () => {
  const app = await open("../src/shots/descriptions.tsx", { colorScheme: "light", width: 760, height: 590 });
  await app.waitFor("text:ToneDescriptions", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/descriptions/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("descriptions dark screenshot", async () => {
  const app = await open("../src/shots/descriptions.tsx", { colorScheme: "dark", width: 760, height: 590 });
  await app.waitFor("text:ToneDescriptions", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/descriptions/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("kpi-card light screenshot", async () => {
  const app = await open("../src/shots/kpi-card.tsx", { colorScheme: "light", width: 760, height: 678 });
  await app.waitFor("text:ToneKpiCard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/kpi-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("kpi-card dark screenshot", async () => {
  const app = await open("../src/shots/kpi-card.tsx", { colorScheme: "dark", width: 760, height: 678 });
  await app.waitFor("text:ToneKpiCard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/kpi-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("timeline light screenshot", async () => {
  const app = await open("../src/shots/timeline.tsx", { colorScheme: "light", width: 760, height: 430 });
  await app.waitFor("text:ToneTimeline", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/timeline/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("timeline dark screenshot", async () => {
  const app = await open("../src/shots/timeline.tsx", { colorScheme: "dark", width: 760, height: 430 });
  await app.waitFor("text:ToneTimeline", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/timeline/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("prompt-composer light screenshot", async () => {
  const app = await open("../src/shots/prompt-composer.tsx", { colorScheme: "light", width: 760, height: 516 });
  await app.waitFor("text:TonePromptComposer", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/prompt-composer/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("prompt-composer dark screenshot", async () => {
  const app = await open("../src/shots/prompt-composer.tsx", { colorScheme: "dark", width: 760, height: 516 });
  await app.waitFor("text:TonePromptComposer", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/prompt-composer/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chat-message light screenshot", async () => {
  const app = await open("../src/shots/chat-message.tsx", { colorScheme: "light", width: 760, height: 559 });
  await app.waitFor("text:ToneChatMessage", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/chat-message/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chat-message dark screenshot", async () => {
  const app = await open("../src/shots/chat-message.tsx", { colorScheme: "dark", width: 760, height: 559 });
  await app.waitFor("text:ToneChatMessage", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/chat-message/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tool-trace light screenshot", async () => {
  const app = await open("../src/shots/tool-trace.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("text:ToneToolTrace", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/tool-trace/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tool-trace dark screenshot", async () => {
  const app = await open("../src/shots/tool-trace.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("text:ToneToolTrace", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/tool-trace/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("approval-card light screenshot", async () => {
  const app = await open("../src/shots/approval-card.tsx", { colorScheme: "light", width: 760, height: 715 });
  await app.waitFor("text:ToneApprovalCard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/approval-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("approval-card dark screenshot", async () => {
  const app = await open("../src/shots/approval-card.tsx", { colorScheme: "dark", width: 760, height: 715 });
  await app.waitFor("text:ToneApprovalCard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/approval-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("model-switcher light screenshot", async () => {
  const app = await open("../src/shots/model-switcher.tsx", { colorScheme: "light", width: 760, height: 509 });
  await app.waitFor("text:ToneModelSwitcher", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/model-switcher/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("model-switcher dark screenshot", async () => {
  const app = await open("../src/shots/model-switcher.tsx", { colorScheme: "dark", width: 760, height: 509 });
  await app.waitFor("text:ToneModelSwitcher", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/model-switcher/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("thinking-shimmer light screenshot", async () => {
  const app = await open("../src/shots/thinking-shimmer.tsx", { colorScheme: "light", width: 760, height: 291 });
  await app.waitFor("text:ToneThinkingShimmer", { timeout: 10000 });
  await app.wait(250);
  const png = await app.screenshot("docs/screenshots/thinking-shimmer/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("thinking-shimmer dark screenshot", async () => {
  const app = await open("../src/shots/thinking-shimmer.tsx", { colorScheme: "dark", width: 760, height: 291 });
  await app.waitFor("text:ToneThinkingShimmer", { timeout: 10000 });
  await app.wait(250);
  const png = await app.screenshot("docs/screenshots/thinking-shimmer/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-search-bar light screenshot", async () => {
  const app = await open("../src/shots/mobile-search-bar.tsx", { colorScheme: "light", width: 760, height: 395 });
  await app.waitFor("text:ToneMobileSearchBar", { timeout: 10000 });
  await app.type("id:shot-msb-discovery-input", "");
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/mobile-search-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-search-bar dark screenshot", async () => {
  const app = await open("../src/shots/mobile-search-bar.tsx", { colorScheme: "dark", width: 760, height: 395 });
  await app.waitFor("text:ToneMobileSearchBar", { timeout: 10000 });
  await app.type("id:shot-msb-discovery-input", "");
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/mobile-search-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("index-bar light screenshot", async () => {
  const app = await open("../src/shots/index-bar.tsx", { colorScheme: "light", width: 760, height: 465 });
  await app.waitFor("text:ToneIndexBar", { timeout: 10000 });
  await app.press("id:shot-ib-main-key-C");
  await app.wait(80);
  const png = await app.screenshot("docs/screenshots/index-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("index-bar dark screenshot", async () => {
  const app = await open("../src/shots/index-bar.tsx", { colorScheme: "dark", width: 760, height: 465 });
  await app.waitFor("text:ToneIndexBar", { timeout: 10000 });
  await app.press("id:shot-ib-main-key-C");
  await app.wait(80);
  const png = await app.screenshot("docs/screenshots/index-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("infinite-scroll light screenshot", async () => {
  const app = await open("../src/shots/infinite-scroll.tsx", { colorScheme: "light", width: 760, height: 506 });
  await app.waitFor("text:ToneInfiniteScroll", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/infinite-scroll/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("infinite-scroll dark screenshot", async () => {
  const app = await open("../src/shots/infinite-scroll.tsx", { colorScheme: "dark", width: 760, height: 506 });
  await app.waitFor("text:ToneInfiniteScroll", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/infinite-scroll/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("number-keyboard light screenshot", async () => {
  const app = await open("../src/shots/number-keyboard.tsx", { colorScheme: "light", width: 760, height: 730 });
  await app.waitFor("text:ToneNumberKeyboard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/number-keyboard/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("number-keyboard dark screenshot", async () => {
  const app = await open("../src/shots/number-keyboard.tsx", { colorScheme: "dark", width: 760, height: 730 });
  await app.waitFor("text:ToneNumberKeyboard", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/number-keyboard/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("list-cell light screenshot", async () => {
  const app = await open("../src/shots/list-cell.tsx", { colorScheme: "light", width: 760, height: 517 });
  await app.waitFor("id:shot-lc-inset", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/list-cell/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("list-cell dark screenshot", async () => {
  const app = await open("../src/shots/list-cell.tsx", { colorScheme: "dark", width: 760, height: 517 });
  await app.waitFor("id:shot-lc-inset", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/list-cell/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sticky-action-bar light screenshot", async () => {
  const app = await open("../src/shots/sticky-action-bar.tsx", { colorScheme: "light", width: 760, height: 326 });
  await app.waitFor("text:ToneStickyActionBar", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/sticky-action-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sticky-action-bar dark screenshot", async () => {
  const app = await open("../src/shots/sticky-action-bar.tsx", { colorScheme: "dark", width: 760, height: 326 });
  await app.waitFor("text:ToneStickyActionBar", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/sticky-action-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("audio-player light screenshot", async () => {
  const app = await open("../src/shots/audio-player.tsx", { colorScheme: "light", width: 760, height: 366 });
  await app.waitFor("text:ToneAudioPlayer", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/audio-player/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("audio-player dark screenshot", async () => {
  const app = await open("../src/shots/audio-player.tsx", { colorScheme: "dark", width: 760, height: 366 });
  await app.waitFor("text:ToneAudioPlayer", { timeout: 10000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/audio-player/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("hover-highlight light screenshot", async () => {
  const app = await open("../src/shots/hover-highlight.tsx", { colorScheme: "light", width: 760, height: 464 });
  await app.waitFor("text:ToneHoverHighlight", { timeout: 3000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/hover-highlight/light.png");
  expect(png).toBeTruthy();
});

test("hover-highlight dark screenshot", async () => {
  const app = await open("../src/shots/hover-highlight.tsx", { colorScheme: "dark", width: 760, height: 464 });
  await app.waitFor("text:ToneHoverHighlight", { timeout: 3000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/hover-highlight/dark.png");
  expect(png).toBeTruthy();
});

test("morph-card light screenshot", async () => {
  const app = await open("../src/shots/morph-card.tsx", { colorScheme: "light", width: 760, height: 424 });
  await app.waitFor("text:ToneMorphCard", { timeout: 3000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/morph-card/light.png");
  expect(png).toBeTruthy();
});

test("morph-card dark screenshot", async () => {
  const app = await open("../src/shots/morph-card.tsx", { colorScheme: "dark", width: 760, height: 424 });
  await app.waitFor("text:ToneMorphCard", { timeout: 3000 });
  await app.wait(200);
  const png = await app.screenshot("docs/screenshots/morph-card/dark.png");
  expect(png).toBeTruthy();
});

test("presence light screenshot", async () => {
  const app = await open("../src/shots/presence.tsx", { colorScheme: "light", width: 760, height: 244 });
  await app.waitFor("text:TonePresence & ToneCollapse", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/presence/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("presence dark screenshot", async () => {
  const app = await open("../src/shots/presence.tsx", { colorScheme: "dark", width: 760, height: 244 });
  await app.waitFor("text:TonePresence & ToneCollapse", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/presence/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("arc-slider light screenshot", async () => {
  const app = await open("../src/shots/arc-slider.tsx", { colorScheme: "light", width: 760, height: 358 });
  await app.waitFor("text:ToneArcSlider", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/arc-slider/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("arc-slider dark screenshot", async () => {
  const app = await open("../src/shots/arc-slider.tsx", { colorScheme: "dark", width: 760, height: 358 });
  await app.waitFor("text:ToneArcSlider", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/arc-slider/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mention-input light screenshot", async () => {
  const app = await open("../src/shots/mention-input.tsx", { colorScheme: "light", width: 760, height: 434 });
  await app.waitFor("text:ToneMentionInput", { timeout: 10000 });
  await app.type("id:shot-mi-main", "@");
  await app.waitFor("id:shot-mi-main-popup", { timeout: 5000 });
  await app.wait(450);
  const png = await app.screenshot("docs/screenshots/mention-input/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mention-input dark screenshot", async () => {
  const app = await open("../src/shots/mention-input.tsx", { colorScheme: "dark", width: 760, height: 434 });
  await app.waitFor("text:ToneMentionInput", { timeout: 10000 });
  await app.type("id:shot-mi-main", "@");
  await app.waitFor("id:shot-mi-main-popup", { timeout: 5000 });
  await app.wait(450);
  const png = await app.screenshot("docs/screenshots/mention-input/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("signature-pad light screenshot", async () => {
  const app = await open("../src/shots/signature-pad.tsx", { colorScheme: "light", width: 760, height: 616 });
  await app.waitFor("text:ToneSignaturePad", { timeout: 10000 });
  await app.drag("id:shot-sp-main-canvas", { x: 110, y: -28 });
  await app.waitFor("text:Signed · 1 strokes", { timeout: 5000 });
  await app.drag("id:shot-sp-main-canvas", { x: -80, y: 20 });
  await app.waitFor("text:Signed · 2 strokes", { timeout: 5000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/signature-pad/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("signature-pad dark screenshot", async () => {
  const app = await open("../src/shots/signature-pad.tsx", { colorScheme: "dark", width: 760, height: 616 });
  await app.waitFor("text:ToneSignaturePad", { timeout: 10000 });
  await app.drag("id:shot-sp-main-canvas", { x: 110, y: -28 });
  await app.waitFor("text:Signed · 1 strokes", { timeout: 5000 });
  await app.drag("id:shot-sp-main-canvas", { x: -80, y: 20 });
  await app.waitFor("text:Signed · 2 strokes", { timeout: 5000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/signature-pad/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tour light screenshot", async () => {
  const app = await open("../src/shots/tour.tsx", { colorScheme: "light", width: 760, height: 509 });
  await app.waitFor("text:ToneTour", { timeout: 10000 });
  await app.waitFor("id:shot-tour-card", { timeout: 5000 });
  await app.waitFor("id:shot-tour-spotlight", { timeout: 5000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/tour/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tour dark screenshot", async () => {
  const app = await open("../src/shots/tour.tsx", { colorScheme: "dark", width: 760, height: 509 });
  await app.waitFor("text:ToneTour", { timeout: 10000 });
  await app.waitFor("id:shot-tour-card", { timeout: 5000 });
  await app.waitFor("id:shot-tour-spotlight", { timeout: 5000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/tour/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("navigation-menu light screenshot", async () => {
  const app = await open("../src/shots/navigation-menu.tsx", { colorScheme: "light", width: 760, height: 330 });
  await app.waitFor("text:ToneNavigationMenu", { timeout: 10000 });
  await app.waitFor("id:shot-nm-panel-0", { timeout: 5000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/navigation-menu/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("navigation-menu dark screenshot", async () => {
  const app = await open("../src/shots/navigation-menu.tsx", { colorScheme: "dark", width: 760, height: 330 });
  await app.waitFor("text:ToneNavigationMenu", { timeout: 10000 });
  await app.waitFor("id:shot-nm-panel-0", { timeout: 5000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/navigation-menu/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progress-ring light screenshot", async () => {
  const app = await open("../src/shots/progress-ring.tsx", { colorScheme: "light", width: 760, height: 440 });
  await app.waitFor("text:ToneProgressRing", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/progress-ring/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progress-ring dark screenshot", async () => {
  const app = await open("../src/shots/progress-ring.tsx", { colorScheme: "dark", width: 760, height: 440 });
  await app.waitFor("text:ToneProgressRing", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/progress-ring/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rolling-number light screenshot", async () => {
  const app = await open("../src/shots/rolling-number.tsx", { colorScheme: "light", width: 760, height: 471 });
  await app.waitFor("text:ToneRollingNumber", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/rolling-number/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("rolling-number dark screenshot", async () => {
  const app = await open("../src/shots/rolling-number.tsx", { colorScheme: "dark", width: 760, height: 471 });
  await app.waitFor("text:ToneRollingNumber", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/rolling-number/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("qr-code light screenshot", async () => {
  const app = await open("../src/shots/qr-code.tsx", { colorScheme: "light", width: 760, height: 580 });
  await app.waitFor("text:ToneQrCode", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/qr-code/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("qr-code dark screenshot", async () => {
  const app = await open("../src/shots/qr-code.tsx", { colorScheme: "dark", width: 760, height: 580 });
  await app.waitFor("text:ToneQrCode", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/qr-code/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("transition-panel light screenshot", async () => {
  const app = await open("../src/shots/transition-panel.tsx", { colorScheme: "light", width: 760, height: 394 });
  await app.waitFor("text:ToneTransitionPanel", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/transition-panel/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("transition-panel dark screenshot", async () => {
  const app = await open("../src/shots/transition-panel.tsx", { colorScheme: "dark", width: 760, height: 394 });
  await app.waitFor("text:ToneTransitionPanel", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/transition-panel/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("page-transition light screenshot", async () => {
  const app = await open("../src/shots/page-transition.tsx", { colorScheme: "light", width: 760, height: 461 });
  await app.waitFor("text:TonePageTransition", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/page-transition/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("page-transition dark screenshot", async () => {
  const app = await open("../src/shots/page-transition.tsx", { colorScheme: "dark", width: 760, height: 461 });
  await app.waitFor("text:TonePageTransition", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/page-transition/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("animated-list light screenshot", async () => {
  const app = await open("../src/shots/animated-list.tsx", { colorScheme: "light", width: 760, height: 509 });
  await app.waitFor("text:ToneAnimatedList", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/animated-list/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("animated-list dark screenshot", async () => {
  const app = await open("../src/shots/animated-list.tsx", { colorScheme: "dark", width: 760, height: 509 });
  await app.waitFor("text:ToneAnimatedList", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/animated-list/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("wheel-picker light screenshot", async () => {
  const app = await open("../src/shots/wheel-picker.tsx", { colorScheme: "light", width: 760, height: 565 });
  await app.waitFor("text:ToneWheelPicker", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/wheel-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("wheel-picker dark screenshot", async () => {
  const app = await open("../src/shots/wheel-picker.tsx", { colorScheme: "dark", width: 760, height: 565 });
  await app.waitFor("text:ToneWheelPicker", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/wheel-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("avatar light screenshot", async () => {
  const app = await open("../src/shots/avatar.tsx", { colorScheme: "light", width: 760, height: 548 });
  await app.waitFor("text:ToneAvatar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/avatar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("avatar dark screenshot", async () => {
  const app = await open("../src/shots/avatar.tsx", { colorScheme: "dark", width: 760, height: 548 });
  await app.waitFor("text:ToneAvatar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/avatar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("virtual-data-grid light screenshot", async () => {
  const app = await open("../src/shots/virtual-data-grid.tsx", { colorScheme: "light", width: 800, height: 553 });
  await app.waitFor("text:ToneVirtualDataGrid", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/virtual-data-grid/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("virtual-data-grid dark screenshot", async () => {
  const app = await open("../src/shots/virtual-data-grid.tsx", { colorScheme: "dark", width: 800, height: 553 });
  await app.waitFor("text:ToneVirtualDataGrid", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/virtual-data-grid/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("line-area-chart light screenshot", async () => {
  const app = await open("../src/shots/line-area-chart.tsx", { colorScheme: "light", width: 800, height: 442 });
  await app.waitFor("text:ToneLineAreaChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/line-area-chart/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("line-area-chart dark screenshot", async () => {
  const app = await open("../src/shots/line-area-chart.tsx", { colorScheme: "dark", width: 800, height: 442 });
  await app.waitFor("text:ToneLineAreaChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/line-area-chart/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("bar-chart light screenshot", async () => {
  const app = await open("../src/shots/bar-chart.tsx", { colorScheme: "light", width: 800, height: 442 });
  await app.waitFor("text:ToneBarChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/bar-chart/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("bar-chart dark screenshot", async () => {
  const app = await open("../src/shots/bar-chart.tsx", { colorScheme: "dark", width: 800, height: 442 });
  await app.waitFor("text:ToneBarChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/bar-chart/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("donut-chart light screenshot", async () => {
  const app = await open("../src/shots/donut-chart.tsx", { colorScheme: "light", width: 800, height: 330 });
  await app.waitFor("text:ToneDonutChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/donut-chart/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("donut-chart dark screenshot", async () => {
  const app = await open("../src/shots/donut-chart.tsx", { colorScheme: "dark", width: 800, height: 330 });
  await app.waitFor("text:ToneDonutChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/donut-chart/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sparkline light screenshot", async () => {
  const app = await open("../src/shots/sparkline.tsx", { colorScheme: "light", width: 800, height: 246 });
  await app.waitFor("text:ToneSparkline", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/sparkline/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sparkline dark screenshot", async () => {
  const app = await open("../src/shots/sparkline.tsx", { colorScheme: "dark", width: 800, height: 246 });
  await app.waitFor("text:ToneSparkline", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/sparkline/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("heatmap-grid light screenshot", async () => {
  const app = await open("../src/shots/heatmap-grid.tsx", { colorScheme: "light", width: 800, height: 310 });
  await app.waitFor("text:ToneHeatmapGrid", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/heatmap-grid/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("heatmap-grid dark screenshot", async () => {
  const app = await open("../src/shots/heatmap-grid.tsx", { colorScheme: "dark", width: 800, height: 310 });
  await app.waitFor("text:ToneHeatmapGrid", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/heatmap-grid/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("breakdown-bar light screenshot", async () => {
  const app = await open("../src/shots/breakdown-bar.tsx", { colorScheme: "light", width: 800, height: 249 });
  await app.waitFor("text:ToneBreakdownBar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/breakdown-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("breakdown-bar dark screenshot", async () => {
  const app = await open("../src/shots/breakdown-bar.tsx", { colorScheme: "dark", width: 800, height: 249 });
  await app.waitFor("text:ToneBreakdownBar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/breakdown-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("combo-chart light screenshot", async () => {
  const app = await open("../src/shots/combo-chart.tsx", { colorScheme: "light", width: 800, height: 478 });
  await app.waitFor("text:ToneComboChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/combo-chart/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("combo-chart dark screenshot", async () => {
  const app = await open("../src/shots/combo-chart.tsx", { colorScheme: "dark", width: 800, height: 478 });
  await app.waitFor("text:ToneComboChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/combo-chart/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("matrix-heatmap light screenshot", async () => {
  const app = await open("../src/shots/matrix-heatmap.tsx", { colorScheme: "light", width: 800, height: 422 });
  await app.waitFor("text:ToneMatrixHeatmap", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/matrix-heatmap/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("matrix-heatmap dark screenshot", async () => {
  const app = await open("../src/shots/matrix-heatmap.tsx", { colorScheme: "dark", width: 800, height: 422 });
  await app.waitFor("text:ToneMatrixHeatmap", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/matrix-heatmap/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("funnel-chart light screenshot", async () => {
  const app = await open("../src/shots/funnel-chart.tsx", { colorScheme: "light", width: 800, height: 746 });
  await app.waitFor("text:ToneFunnelChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/funnel-chart/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("funnel-chart dark screenshot", async () => {
  const app = await open("../src/shots/funnel-chart.tsx", { colorScheme: "dark", width: 800, height: 746 });
  await app.waitFor("text:ToneFunnelChart", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/funnel-chart/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("radial-gauge light screenshot", async () => {
  const app = await open("../src/shots/radial-gauge.tsx", { colorScheme: "light", width: 800, height: 302 });
  await app.waitFor("text:ToneRadialGauge", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/radial-gauge/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("radial-gauge dark screenshot", async () => {
  const app = await open("../src/shots/radial-gauge.tsx", { colorScheme: "dark", width: 800, height: 302 });
  await app.waitFor("text:ToneRadialGauge", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/radial-gauge/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chart-card light screenshot", async () => {
  const app = await open("../src/shots/chart-card.tsx", { colorScheme: "light", width: 800, height: 561 });
  await app.waitFor("text:ToneChartCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chart-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chart-card dark screenshot", async () => {
  const app = await open("../src/shots/chart-card.tsx", { colorScheme: "dark", width: 800, height: 561 });
  await app.waitFor("text:ToneChartCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chart-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chart-sync-provider light screenshot", async () => {
  const app = await open("../src/shots/chart-sync-provider.tsx", { colorScheme: "light", width: 800, height: 501 });
  await app.waitFor("text:ToneChartSyncProvider", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chart-sync-provider/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chart-sync-provider dark screenshot", async () => {
  const app = await open("../src/shots/chart-sync-provider.tsx", { colorScheme: "dark", width: 800, height: 501 });
  await app.waitFor("text:ToneChartSyncProvider", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chart-sync-provider/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stream-markdown light screenshot", async () => {
  const app = await open("../src/shots/stream-markdown.tsx", { colorScheme: "light", width: 800, height: 685 });
  await app.waitFor("text:ToneStreamMarkdown", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/stream-markdown/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("stream-markdown dark screenshot", async () => {
  const app = await open("../src/shots/stream-markdown.tsx", { colorScheme: "dark", width: 800, height: 685 });
  await app.waitFor("text:ToneStreamMarkdown", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/stream-markdown/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("reasoning-panel light screenshot", async () => {
  const app = await open("../src/shots/reasoning-panel.tsx", { colorScheme: "light", width: 800, height: 339 });
  await app.waitFor("text:ToneReasoningPanel", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/reasoning-panel/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("reasoning-panel dark screenshot", async () => {
  const app = await open("../src/shots/reasoning-panel.tsx", { colorScheme: "dark", width: 800, height: 339 });
  await app.waitFor("text:ToneReasoningPanel", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/reasoning-panel/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("inline-review light screenshot", async () => {
  const app = await open("../src/shots/inline-review.tsx", { colorScheme: "light", width: 800, height: 356 });
  await app.waitFor("text:ToneInlineReview", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/inline-review/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("inline-review dark screenshot", async () => {
  const app = await open("../src/shots/inline-review.tsx", { colorScheme: "dark", width: 800, height: 356 });
  await app.waitFor("text:ToneInlineReview", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/inline-review/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("diff-viewer light screenshot", async () => {
  const app = await open("../src/shots/diff-viewer.tsx", { colorScheme: "light", width: 800, height: 402 });
  await app.waitFor("text:ToneDiffViewer", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/diff-viewer/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("diff-viewer dark screenshot", async () => {
  const app = await open("../src/shots/diff-viewer.tsx", { colorScheme: "dark", width: 800, height: 402 });
  await app.waitFor("text:ToneDiffViewer", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/diff-viewer/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-tree light screenshot", async () => {
  const app = await open("../src/shots/agent-tree.tsx", { colorScheme: "light", width: 800, height: 529 });
  await app.waitFor("text:ToneAgentTree", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-tree/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-tree dark screenshot", async () => {
  const app = await open("../src/shots/agent-tree.tsx", { colorScheme: "dark", width: 800, height: 529 });
  await app.waitFor("text:ToneAgentTree", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-tree/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("token-meter light screenshot", async () => {
  const app = await open("../src/shots/token-meter.tsx", { colorScheme: "light", width: 800, height: 476 });
  await app.waitFor("text:ToneTokenMeter", { timeout: 10000 });
  await app.press("id:demo-tm-meter-trigger");
  await app.waitUntil(() => app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/token-meter/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("token-meter dark screenshot", async () => {
  const app = await open("../src/shots/token-meter.tsx", { colorScheme: "dark", width: 800, height: 476 });
  await app.waitFor("text:ToneTokenMeter", { timeout: 10000 });
  await app.press("id:demo-tm-meter-trigger");
  await app.waitUntil(() => app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/token-meter/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sources-bar light screenshot", async () => {
  const app = await open("../src/shots/sources-bar.tsx", { colorScheme: "light", width: 800, height: 343 });
  await app.waitFor("text:ToneSourcesBar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/sources-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("sources-bar dark screenshot", async () => {
  const app = await open("../src/shots/sources-bar.tsx", { colorScheme: "dark", width: 800, height: 343 });
  await app.waitFor("text:ToneSourcesBar", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/sources-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-plan-card light screenshot", async () => {
  const app = await open("../src/shots/agent-plan-card.tsx", { colorScheme: "light", width: 800, height: 410 });
  await app.waitFor("text:ToneAgentPlanCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-plan-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-plan-card dark screenshot", async () => {
  const app = await open("../src/shots/agent-plan-card.tsx", { colorScheme: "dark", width: 800, height: 410 });
  await app.waitFor("text:ToneAgentPlanCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-plan-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("artifact-canvas light screenshot", async () => {
  const app = await open("../src/shots/artifact-canvas.tsx", { colorScheme: "light", width: 800, height: 570 });
  await app.waitFor("text:ToneArtifactCanvas", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/artifact-canvas/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("artifact-canvas dark screenshot", async () => {
  const app = await open("../src/shots/artifact-canvas.tsx", { colorScheme: "dark", width: 800, height: 570 });
  await app.waitFor("text:ToneArtifactCanvas", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/artifact-canvas/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chat-thread light screenshot", async () => {
  const app = await open("../src/shots/chat-thread.tsx", { colorScheme: "light", width: 800, height: 502 });
  await app.waitFor("text:ToneChatThread", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chat-thread/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("chat-thread dark screenshot", async () => {
  const app = await open("../src/shots/chat-thread.tsx", { colorScheme: "dark", width: 800, height: 502 });
  await app.waitFor("text:ToneChatThread", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/chat-thread/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tool-call-card light screenshot", async () => {
  const app = await open("../src/shots/tool-call-card.tsx", { colorScheme: "light", width: 800, height: 366 });
  await app.waitFor("text:ToneToolCallCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/tool-call-card/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("tool-call-card dark screenshot", async () => {
  const app = await open("../src/shots/tool-call-card.tsx", { colorScheme: "dark", width: 800, height: 366 });
  await app.waitFor("text:ToneToolCallCard", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/tool-call-card/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("context-tray light screenshot", async () => {
  const app = await open("../src/shots/context-tray.tsx", { colorScheme: "light", width: 800, height: 651 });
  await app.waitFor("text:ToneContextTray", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/context-tray/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("context-tray dark screenshot", async () => {
  const app = await open("../src/shots/context-tray.tsx", { colorScheme: "dark", width: 800, height: 651 });
  await app.waitFor("text:ToneContextTray", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/context-tray/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-graph light screenshot", async () => {
  const app = await open("../src/shots/agent-graph.tsx", { colorScheme: "light", width: 800, height: 453 });
  await app.waitFor("text:ToneAgentGraph", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-graph/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("agent-graph dark screenshot", async () => {
  const app = await open("../src/shots/agent-graph.tsx", { colorScheme: "dark", width: 800, height: 453 });
  await app.waitFor("text:ToneAgentGraph", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/agent-graph/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("glass light screenshot", async () => {
  const app = await open("../src/shots/glass.tsx", { colorScheme: "light", width: 800, height: 556 });
  await app.waitFor("text:ToneGlass", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/glass/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("glass dark screenshot", async () => {
  const app = await open("../src/shots/glass.tsx", { colorScheme: "dark", width: 800, height: 556 });
  await app.waitFor("text:ToneGlass", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/glass/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("glass-pill light screenshot", async () => {
  const app = await open("../src/shots/glass-pill.tsx", { colorScheme: "light", width: 800, height: 541 });
  await app.waitFor("text:ToneGlassPill", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/glass-pill/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("glass-pill dark screenshot", async () => {
  const app = await open("../src/shots/glass-pill.tsx", { colorScheme: "dark", width: 800, height: 541 });
  await app.waitFor("text:ToneGlassPill", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/glass-pill/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progressive-blur light screenshot", async () => {
  const app = await open("../src/shots/progressive-blur.tsx", { colorScheme: "light", width: 800, height: 554 });
  await app.waitFor("text:ToneProgressiveBlur", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/progressive-blur/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("progressive-blur dark screenshot", async () => {
  const app = await open("../src/shots/progressive-blur.tsx", { colorScheme: "dark", width: 800, height: 554 });
  await app.waitFor("text:ToneProgressiveBlur", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/progressive-blur/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("scroll-header light screenshot", async () => {
  const app = await open("../src/shots/scroll-header.tsx", { colorScheme: "light", width: 800, height: 478 });
  await app.waitFor("text:ToneScrollHeader", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/scroll-header/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("scroll-header dark screenshot", async () => {
  const app = await open("../src/shots/scroll-header.tsx", { colorScheme: "dark", width: 800, height: 478 });
  await app.waitFor("text:ToneScrollHeader", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/scroll-header/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("fluid-tray light screenshot", async () => {
  const app = await open("../src/shots/fluid-tray.tsx", { colorScheme: "light", width: 800, height: 434 });
  await app.waitFor("text:ToneFluidTray", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/fluid-tray/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("fluid-tray dark screenshot", async () => {
  const app = await open("../src/shots/fluid-tray.tsx", { colorScheme: "dark", width: 800, height: 434 });
  await app.waitFor("text:ToneFluidTray", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/fluid-tray/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dynamic-pill light screenshot", async () => {
  const app = await open("../src/shots/dynamic-pill.tsx", { colorScheme: "light", width: 800, height: 807 });
  await app.waitFor("text:ToneDynamicPill", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dynamic-pill/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("dynamic-pill dark screenshot", async () => {
  const app = await open("../src/shots/dynamic-pill.tsx", { colorScheme: "dark", width: 800, height: 807 });
  await app.waitFor("text:ToneDynamicPill", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/dynamic-pill/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("selection-toolbar light screenshot", async () => {
  const app = await open("../src/shots/selection-toolbar.tsx", { colorScheme: "light", width: 800, height: 374 });
  await app.waitFor("text:ToneSelectionToolbar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/selection-toolbar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("selection-toolbar dark screenshot", async () => {
  const app = await open("../src/shots/selection-toolbar.tsx", { colorScheme: "dark", width: 800, height: 374 });
  await app.waitFor("text:ToneSelectionToolbar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/selection-toolbar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("spatial-stage light screenshot", async () => {
  const app = await open("../src/shots/spatial-stage.tsx", { colorScheme: "light", width: 800, height: 420 });
  await app.waitFor("text:ToneSpatialStage", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/spatial-stage/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("spatial-stage dark screenshot", async () => {
  const app = await open("../src/shots/spatial-stage.tsx", { colorScheme: "dark", width: 800, height: 420 });
  await app.waitFor("text:ToneSpatialStage", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/spatial-stage/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("slide-to-confirm light screenshot", async () => {
  const app = await open("../src/shots/slide-to-confirm.tsx", { colorScheme: "light", width: 800, height: 230 });
  await app.waitFor("text:ToneSlideToConfirm", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/slide-to-confirm/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("slide-to-confirm dark screenshot", async () => {
  const app = await open("../src/shots/slide-to-confirm.tsx", { colorScheme: "dark", width: 800, height: 230 });
  await app.waitFor("text:ToneSlideToConfirm", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/slide-to-confirm/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-header light screenshot", async () => {
  const app = await open("../src/shots/mobile-header.tsx", { colorScheme: "light", width: 800, height: 480 });
  await app.waitFor("text:ToneMobileHeader", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/mobile-header/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("mobile-header dark screenshot", async () => {
  const app = await open("../src/shots/mobile-header.tsx", { colorScheme: "dark", width: 800, height: 480 });
  await app.waitFor("text:ToneMobileHeader", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/mobile-header/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("bottom-tab-bar light screenshot", async () => {
  const app = await open("../src/shots/bottom-tab-bar.tsx", { colorScheme: "light", width: 800, height: 480 });
  await app.waitFor("text:ToneBottomTabBar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/bottom-tab-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("bottom-tab-bar dark screenshot", async () => {
  const app = await open("../src/shots/bottom-tab-bar.tsx", { colorScheme: "dark", width: 800, height: 480 });
  await app.waitFor("text:ToneBottomTabBar", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/bottom-tab-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("floating-dock light screenshot", async () => {
  const app = await open("../src/shots/floating-dock.tsx", { colorScheme: "light", width: 800, height: 578 });
  await app.waitFor("text:ToneFloatingDock", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/floating-dock/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("floating-dock dark screenshot", async () => {
  const app = await open("../src/shots/floating-dock.tsx", { colorScheme: "dark", width: 800, height: 578 });
  await app.waitFor("text:ToneFloatingDock", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/floating-dock/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("action-sheet light screenshot", async () => {
  const app = await open("../src/shots/action-sheet.tsx", { colorScheme: "light", width: 800, height: 578 });
  await app.waitFor("text:ToneActionSheet", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/action-sheet/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("action-sheet dark screenshot", async () => {
  const app = await open("../src/shots/action-sheet.tsx", { colorScheme: "dark", width: 800, height: 578 });
  await app.waitFor("text:ToneActionSheet", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/action-sheet/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("swipe-row light screenshot", async () => {
  const app = await open("../src/shots/swipe-row.tsx", { colorScheme: "light", width: 800, height: 478 });
  await app.waitFor("text:ToneSwipeRow", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/swipe-row/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("swipe-row dark screenshot", async () => {
  const app = await open("../src/shots/swipe-row.tsx", { colorScheme: "dark", width: 800, height: 478 });
  await app.waitFor("text:ToneSwipeRow", { timeout: 10000 });
  const png = await app.screenshot("docs/screenshots/swipe-row/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("pull-refresh light screenshot", async () => {
  const app = await open("../src/shots/pull-refresh.tsx", { colorScheme: "light", width: 800, height: 430 });
  await app.waitFor("text:TonePullRefresh", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/pull-refresh/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("pull-refresh dark screenshot", async () => {
  const app = await open("../src/shots/pull-refresh.tsx", { colorScheme: "dark", width: 800, height: 430 });
  await app.waitFor("text:TonePullRefresh", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/pull-refresh/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("desktop-titlebar light screenshot", async () => {
  const app = await open("../src/shots/desktop-titlebar.tsx", { colorScheme: "light", width: 800, height: 400 });
  await app.waitFor("text:ToneDesktopTitlebar", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/desktop-titlebar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("desktop-titlebar dark screenshot", async () => {
  const app = await open("../src/shots/desktop-titlebar.tsx", { colorScheme: "dark", width: 800, height: 400 });
  await app.waitFor("text:ToneDesktopTitlebar", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/desktop-titlebar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-range-picker light screenshot", async () => {
  const app = await open("../src/shots/date-range-picker.tsx", { colorScheme: "light", width: 800, height: 500 });
  await app.waitFor("text:ToneDateRangePicker", { timeout: 10000 });
  await app.waitFor("text:Select Date Range", { timeout: 10000 }).catch(() => undefined);
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/date-range-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-range-picker dark screenshot", async () => {
  const app = await open("../src/shots/date-range-picker.tsx", { colorScheme: "dark", width: 800, height: 500 });
  await app.waitFor("text:ToneDateRangePicker", { timeout: 10000 });
  await app.waitFor("text:Select Date Range", { timeout: 10000 }).catch(() => undefined);
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/date-range-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("field-group light screenshot", async () => {
  const app = await open("../src/shots/field-group.tsx", { colorScheme: "light", width: 800, height: 760 });
  await app.waitFor("text:ToneFieldGroup", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/field-group/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("field-group dark screenshot", async () => {
  const app = await open("../src/shots/field-group.tsx", { colorScheme: "dark", width: 800, height: 760 });
  await app.waitFor("text:ToneFieldGroup", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/field-group/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("filter-bar light screenshot", async () => {
  const app = await open("../src/shots/filter-bar.tsx", { colorScheme: "light", width: 800, height: 460 });
  await app.waitFor("text:ToneFilterBar", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/filter-bar/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("filter-bar dark screenshot", async () => {
  const app = await open("../src/shots/filter-bar.tsx", { colorScheme: "dark", width: 800, height: 460 });
  await app.waitFor("text:ToneFilterBar", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/filter-bar/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-time-picker light screenshot", async () => {
  const app = await open("../src/shots/date-time-picker.tsx", { colorScheme: "light", width: 800, height: 600 });
  await app.waitFor("text:ToneDateTimePicker", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/date-time-picker/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("date-time-picker dark screenshot", async () => {
  const app = await open("../src/shots/date-time-picker.tsx", { colorScheme: "dark", width: 800, height: 600 });
  await app.waitFor("text:ToneDateTimePicker", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/date-time-picker/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("cascader light screenshot", async () => {
  const app = await open("../src/shots/cascader.tsx", { colorScheme: "light", width: 800, height: 460 });
  await app.waitFor("text:ToneCascader", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/cascader/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("cascader dark screenshot", async () => {
  const app = await open("../src/shots/cascader.tsx", { colorScheme: "dark", width: 800, height: 460 });
  await app.waitFor("text:ToneCascader", { timeout: 10000 });
  await app.wait(300);
  const png = await app.screenshot("docs/screenshots/cascader/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("shortcut-sheet light screenshot", async () => {
  const app = await open("../src/shots/shortcut-sheet.tsx", { colorScheme: "light", width: 800, height: 600 });
  await app.waitFor("text:ToneShortcutSheet", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/shortcut-sheet/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("shortcut-sheet dark screenshot", async () => {
  const app = await open("../src/shots/shortcut-sheet.tsx", { colorScheme: "dark", width: 800, height: 600 });
  await app.waitFor("text:ToneShortcutSheet", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/shortcut-sheet/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("image-compare light screenshot", async () => {
  const app = await open("../src/shots/image-compare.tsx", { colorScheme: "light", width: 800, height: 780 });
  await app.waitFor("text:ToneImageCompare", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/image-compare/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("image-compare dark screenshot", async () => {
  const app = await open("../src/shots/image-compare.tsx", { colorScheme: "dark", width: 800, height: 780 });
  await app.waitFor("text:ToneImageCompare", { timeout: 10000 });
  await app.wait(500);
  const png = await app.screenshot("docs/screenshots/image-compare/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("empty-state light screenshot", async () => {
  const app = await open("../src/shots/empty-state.tsx", { colorScheme: "light", width: 800, height: 560 });
  await app.waitFor("text:ToneEmptyState", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/empty-state/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("empty-state dark screenshot", async () => {
  const app = await open("../src/shots/empty-state.tsx", { colorScheme: "dark", width: 800, height: 560 });
  await app.waitFor("text:ToneEmptyState", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/empty-state/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("split-pane light screenshot", async () => {
  const app = await open("../src/shots/split-pane.tsx", { colorScheme: "light", width: 800, height: 540 });
  await app.waitFor("text:ToneSplitPane", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/split-pane/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("split-pane dark screenshot", async () => {
  const app = await open("../src/shots/split-pane.tsx", { colorScheme: "dark", width: 800, height: 540 });
  await app.waitFor("text:ToneSplitPane", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/split-pane/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("page-header light screenshot", async () => {
  const app = await open("../src/shots/page-header.tsx", { colorScheme: "light", width: 800, height: 260 });
  await app.waitFor("text:TonePageHeader", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/page-header/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("page-header dark screenshot", async () => {
  const app = await open("../src/shots/page-header.tsx", { colorScheme: "dark", width: 800, height: 260 });
  await app.waitFor("text:TonePageHeader", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/page-header/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("settings-section light screenshot", async () => {
  const app = await open("../src/shots/settings-section.tsx", { colorScheme: "light", width: 800, height: 360 });
  await app.waitFor("text:ToneSettingsSection", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/settings-section/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("settings-section dark screenshot", async () => {
  const app = await open("../src/shots/settings-section.tsx", { colorScheme: "dark", width: 800, height: 360 });
  await app.waitFor("text:ToneSettingsSection", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/settings-section/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("app-shell light screenshot", async () => {
  const app = await open("../src/shots/app-shell.tsx", { colorScheme: "light", width: 800, height: 460 });
  await app.waitFor("text:ToneAppShell", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/app-shell/light.png");
  expect(png.length).toBeGreaterThan(1000);
});

test("app-shell dark screenshot", async () => {
  const app = await open("../src/shots/app-shell.tsx", { colorScheme: "dark", width: 800, height: 460 });
  await app.waitFor("text:ToneAppShell", { timeout: 10000 });
  await app.wait(400);
  const png = await app.screenshot("docs/screenshots/app-shell/dark.png");
  expect(png.length).toBeGreaterThan(1000);
});
