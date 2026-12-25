import { expect, open, test } from "nsh/test";
import {
  NUMBER_KEYBOARD_BASE_DIGITS,
  resolveNumberKeyboardBottomLeft,
  resolveNumberKeyboardCloseLabel,
  resolveNumberKeyboardConfirmLabel,
  resolveNumberKeyboardDeleteLabel,
  resolveNumberKeyboardDigits,
  resolveNumberKeyboardGroupLabel,
  resolveNumberKeyboardSidebarWidths,
  shouldShowNumberKeyboardHeader,
  shuffleNumberKeyboardDigits,
} from "nsh-tone";

test("number keyboard helpers resolve digits, labels, layout and bottom-left cells", () => {
  const base = [...NUMBER_KEYBOARD_BASE_DIGITS];
  expect(base).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]);
  expect(resolveNumberKeyboardDigits(false)).toEqual(base);
  expect(resolveNumberKeyboardDigits(true, () => 0)).toEqual([
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "0",
    "1",
  ]);
  expect(shuffleNumberKeyboardDigits(() => 0.999999999)).toEqual(base);
  expect(shuffleNumberKeyboardDigits(() => 0.42)).toEqual(
    shuffleNumberKeyboardDigits(() => 0.42),
  );
  const shuffled = shuffleNumberKeyboardDigits(() => 0.42);
  expect([...shuffled].sort()).toEqual([...base].sort());
  expect(shuffleNumberKeyboardDigits(() => Number.NaN)).toEqual([
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "0",
    "1",
  ]);

  // Copy: locale defaults and explicit overrides (empty overrides are kept).
  expect(resolveNumberKeyboardConfirmLabel("en")).toBe("Done");
  expect(resolveNumberKeyboardConfirmLabel("zh-CN")).toBe("完成");
  expect(resolveNumberKeyboardConfirmLabel("zh-TW", "OK")).toBe("OK");
  expect(resolveNumberKeyboardConfirmLabel("en", "")).toBe("");
  expect(resolveNumberKeyboardCloseLabel("en")).toBe("Hide keyboard");
  expect(resolveNumberKeyboardCloseLabel("zh")).toBe("收起键盘");
  expect(resolveNumberKeyboardDeleteLabel("en")).toBe("Delete");
  expect(resolveNumberKeyboardDeleteLabel("zh-CN")).toBe("删除");
  expect(resolveNumberKeyboardGroupLabel("en")).toBe("Number keyboard");
  expect(resolveNumberKeyboardGroupLabel("zh-CN")).toBe("数字键盘");
  expect(resolveNumberKeyboardGroupLabel("en", "PIN")).toBe("PIN");
  expect(resolveNumberKeyboardGroupLabel("zh-CN", "付款")).toBe("付款");

  // Header and default-mode bottom-left cell.
  expect(shouldShowNumberKeyboardHeader(undefined, false)).toBe(false);
  expect(shouldShowNumberKeyboardHeader("", false)).toBe(false);
  expect(shouldShowNumberKeyboardHeader("PIN", false)).toBe(true);
  expect(shouldShowNumberKeyboardHeader("", true)).toBe(true);
  expect(resolveNumberKeyboardBottomLeft(".", false)).toBe("extra");
  expect(resolveNumberKeyboardBottomLeft("X", true)).toBe("extra");
  expect(resolveNumberKeyboardBottomLeft(null, true)).toBe("close");
  expect(resolveNumberKeyboardBottomLeft("", true)).toBe("close");
  expect(resolveNumberKeyboardBottomLeft(null, false)).toBe("spacer");
  expect(resolveNumberKeyboardBottomLeft(undefined, false)).toBe("spacer");

  // Sidebar column widths: 4 equal columns with 6pt gaps, left spans 3.
  expect(resolveNumberKeyboardSidebarWidths(0)).toEqual({ left: 0, right: 0 });
  expect(resolveNumberKeyboardSidebarWidths(-10)).toEqual({ left: 0, right: 0 });
  expect(resolveNumberKeyboardSidebarWidths(Number.NaN)).toEqual({ left: 0, right: 0 });
  expect(resolveNumberKeyboardSidebarWidths(384)).toEqual({ left: 286.5, right: 91.5 });
  expect(resolveNumberKeyboardSidebarWidths(18)).toEqual({ left: 12, right: 0 });
});

test("ToneNumberKeyboard renders the default inline pad, header, keys and styles", async () => {
  const app = await open("./entries/number-keyboard.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);

  // Inline default pad with title header and default "." extra key.
  expect(app.layout("id:nk-inline")).toMatchObject({ x: 16, width: 320, height: 266 });
  expect(app.texts("id:nk-inline-title")).toEqual(["PIN"]);
  expect(app.shows("id:nk-inline-close")).toBe(true);
  expect(app.shows("id:nk-inline-key-extra")).toBe(true);
  expect(app.texts("id:nk-inline-key-extra-text")).toEqual(["."]);
  expect(app.shows("id:nk-inline-key-spacer")).toBe(false);
  expect(app.shows("id:nk-inline-key-confirm")).toBe(false);
  expect(app.layout("id:nk-inline-key-1")).toMatchObject({ width: 97, height: 48 });
  expect(app.layout("id:nk-inline-key-1")!.y).toBe(app.layout("id:nk-inline-key-2")!.y);
  expect(app.layout("id:nk-inline-key-2")!.x).toBeGreaterThan(
    app.layout("id:nk-inline-key-1")!.x + 96,
  );
  expect(app.layout("id:nk-inline-key-4")!.y).toBeGreaterThan(
    app.layout("id:nk-inline-key-1")!.y + 50,
  );
  expect(app.layout("id:nk-inline-key-0")!.x).toBe(app.layout("id:nk-inline-key-2")!.x);

  // Panel surface, border, radius, subtle fill and key tokens.
  const rootStyle = app.viewStyle("id:nk-inline")!;
  expect(rootStyle.backgroundColor).toBe("#fafafaff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors![0]).toBe("#e8e8ebff");
  const keyStyle = app.viewStyle("id:nk-inline-key-5")!;
  expect(keyStyle.backgroundColor).toBe("#ffffffff");
  expect(keyStyle.cornerRadii![0]).toBeLessThan(22);
  expect(keyStyle.boxShadow!.length).toBeGreaterThan(0);
  const keyText = app.spanStyle("id:nk-inline-key-5-text >> text:5 >> nth=0")!;
  expect(keyText.fontSize).toBe(19);
  expect(keyText.fontWeight).toBe(500);
  expect(keyText.color).toBe("#09090bff");
  const flatExtra = app.viewStyle("id:nk-inline-key-extra")!;
  expect(flatExtra.backgroundColor).toBeUndefined();
  expect(flatExtra.boxShadow).toBeUndefined();
  const deleteText = app.viewStyle("id:nk-inline-key-delete")!;
  expect(deleteText.backgroundColor).toBeUndefined();
  expect(deleteText.boxShadow).toBeUndefined();

  // Accessibility: group label from title, button names, close labels.
  const group = app.accessibility("id:nk-inline")!;
  expect(group.role).toBe("group");
  expect(group.label).toBe("PIN");
  expect(app.accessibility("id:nk-inline-key-5")!.role).toBe("button");
  expect(app.accessibility("id:nk-inline-key-5")!.name).toBe("5");
  expect(app.accessibility("id:nk-inline-key-delete")!.label).toBe("Delete");
  expect(app.accessibility("id:nk-inline-close")!.label).toBe("Hide keyboard");
  const titleStyle = app.spanStyle("id:nk-inline-title >> text:PIN >> nth=0")!;
  expect(titleStyle.fontSize).toBe(13);
  expect(titleStyle.fontWeight).toBe(500);
  expect(titleStyle.color).toBe("#505056ff");
  expect(app.layout("id:nk-inline-close")).toMatchObject({ width: 36, height: 28 });
  expect(app.layout("id:nk-inline-header")).toMatchObject({ height: 32 });

  // extraKey null without onClose: no header, spacer cell instead of extra/close.
  expect(app.shows("id:nk-special-header")).toBe(false);
  expect(app.shows("id:nk-special-key-extra")).toBe(false);
  expect(app.shows("id:nk-special-key-close")).toBe(false);
  expect(app.shows("id:nk-special-key-spacer")).toBe(true);
  expect(app.layout("id:nk-special-key-spacer")).toMatchObject({ width: 97, height: 48 });
  expect(app.accessibility("id:nk-special")!.label).toBe("Number keyboard");

  // extraKey null with onClose: header (empty title + close) and bottom-left close key.
  expect(app.shows("id:nk-hide-header")).toBe(true);
  expect(app.texts("id:nk-hide-title")).toEqual([]);
  expect(app.shows("id:nk-hide-key-close")).toBe(true);
  expect(app.accessibility("id:nk-hide-key-close")!.label).toBe("Hide keyboard");
  expect(app.layout("id:nk-hide-key-close")).toMatchObject({ width: 97, height: 48 });
});

test("ToneNumberKeyboard sidebar mode lays out digits, extra span, delete and confirm", async () => {
  const app = await open("./entries/number-keyboard.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);

  // zh sidebar: title, confirm label, extra key spanning two columns.
  expect(app.layout("id:nk-sidebar")).toMatchObject({ x: 352, width: 360, height: 266 });
  expect(app.layout("id:nk-sidebar-grid")).toMatchObject({ width: 342 });
  expect(app.layout("id:nk-sidebar-sidebar-left")).toMatchObject({ width: 255 });
  expect(app.layout("id:nk-sidebar-sidebar-right")).toMatchObject({ width: 81 });
  expect(app.layout("id:nk-sidebar-key-1")).toMatchObject({ width: 81, height: 48 });
  expect(app.layout("id:nk-sidebar-key-0")).toMatchObject({ width: 168, height: 48 });
  expect(app.layout("id:nk-sidebar-key-extra")).toMatchObject({ width: 81, height: 48 });
  expect(app.layout("id:nk-sidebar-key-0")!.x).toBe(app.layout("id:nk-sidebar-key-7")!.x);
  expect(app.layout("id:nk-sidebar-key-extra")!.x).toBe(
    app.layout("id:nk-sidebar-key-0")!.x + 168 + 6,
  );

  // Delete sits in the right column above a flex-fill confirm CTA.
  const delLayout = app.layout("id:nk-sidebar-key-delete")!;
  const confirmLayout = app.layout("id:nk-sidebar-key-confirm")!;
  expect(delLayout).toMatchObject({ width: 81, height: 48 });
  expect(confirmLayout).toMatchObject({ width: 81, height: 156 });
  expect(confirmLayout.y).toBe(delLayout.y + 48 + 6);
  expect(confirmLayout.x).toBe(app.layout("id:nk-sidebar-sidebar-right")!.x);

  // Styles: surface keys in sidebar, zh confirm label and primary tokens.
  expect(app.texts("id:nk-sidebar-title")).toEqual(["金额"]);
  expect(app.texts("id:nk-sidebar-key-confirm-text")).toEqual(["完成"]);
  expect(app.viewStyle("id:nk-sidebar-key-extra")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:nk-sidebar-key-extra")!.boxShadow!.length).toBeGreaterThan(0);
  const sidebarDelete = app.viewStyle("id:nk-sidebar-key-delete")!;
  expect(sidebarDelete.backgroundColor).toBe("#ffffffff");
  expect(sidebarDelete.boxShadow!.length).toBeGreaterThan(0);
  const confirm = app.viewStyle("id:nk-sidebar-key-confirm")!;
  expect(confirm.backgroundColor).toBe("#09090bff");
  expect(confirm.boxShadow!.length).toBeGreaterThan(0);
  expect(confirm.borderWidths).toEqual([1, 1, 1, 1]);
  const confirmText = app.spanStyle("id:nk-sidebar-key-confirm-text >> text:完成 >> nth=0")!;
  expect(confirmText.fontSize).toBe(14);
  expect(confirmText.fontWeight).toBe(500);
  expect(confirmText.color).toBe("#ffffffff");
  expect(app.accessibility("id:nk-sidebar-key-confirm")!.role).toBe("button");
  expect(app.accessibility("id:nk-sidebar-key-delete")!.label).toBe("删除");
  expect(app.accessibility("id:nk-sidebar-close")!.label).toBe("收起键盘");
  expect(app.accessibility("id:nk-sidebar")!.label).toBe("金额");

  // Sidebar with extraKey null: the last digit spans the full left column.
  await app.press("id:ctl-sidebar");
  await app.press("id:ctl-extra");
  await app.wait(100);
  const dockLeft = app.layout("id:nk-dock-sidebar-left")!;
  expect(app.layout("id:nk-dock-key-0")).toMatchObject({ width: dockLeft.width, height: 48 });
  expect(app.shows("id:nk-dock-key-extra")).toBe(false);
});

async function disabledPress(app: Awaited<ReturnType<typeof open>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneNumberKeyboard handles input, delete long-press repeat, confirm, close and dock toggles", async () => {
  const app = await open("./entries/number-keyboard.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    clock: {},
  });
  await app.wait(200);
  const log = () => app.texts("id:nk-log")[0] ?? "";
  const count = (part: string) => log().split("|").filter((x) => x === part).length;

  // Digits, extra key, header bottom-close and hide close key.
  await app.press("id:nk-inline-key-1");
  await app.press("id:nk-inline-key-0");
  await app.press("id:nk-inline-key-extra");
  await app.press("id:nk-inline-close");
  await app.press("id:nk-hide-key-close");
  await app.press("id:nk-hide-close");
  expect(log()).toBe(
    "inline:in:1|inline:in:0|inline:in:.|inline:close|hide:close|hide:close",
  );

  // Sidebar: digit, extra, delete tap, confirm and close.
  await app.press("id:nk-sidebar-key-3");
  await app.press("id:nk-sidebar-key-extra");
  await app.press("id:nk-sidebar-key-delete");
  await app.press("id:nk-sidebar-key-confirm");
  await app.press("id:nk-sidebar-close");
  expect(log()).toContain("sidebar:in:3|sidebar:in:.|sidebar:del|sidebar:ok|sidebar:close");

  // Delete tap fires once; a long press fires at 420ms, repeats every 75ms while held, stops on release.
  expect(count("inline:del")).toBe(0);
  await app.press("id:nk-inline-key-delete");
  expect(count("inline:del")).toBe(1);
  await app.longPress("id:nk-inline-key-delete");
  expect(count("inline:del")).toBe(3);
  await app.wait(300);
  expect(count("inline:del")).toBe(3);
  // A tap after the long press still deletes once.
  await app.press("id:nk-inline-key-delete");
  expect(count("inline:del")).toBe(4);

  // Dock overlay: open at the bottom, close via header chevron, reopen via control.
  expect(app.shows("id:nk-dock-overlay")).toBe(true);
  const overlayLayout = app.layout("id:nk-dock-overlay")!;
  expect(overlayLayout.x).toBe(0);
  expect(overlayLayout.width).toBe(1000);
  expect(overlayLayout.y + overlayLayout.height).toBe(900);
  const overlayStyle = app.viewStyle("id:nk-dock-overlay")!;
  expect(overlayStyle.boxShadow!.length).toBeGreaterThan(0);
  const dockRoot = app.viewStyle("id:nk-dock")!;
  expect(dockRoot.borderWidths).toEqual([1, 0, 0, 0]);
  await app.press("id:nk-dock-close");
  await app.wait(50);
  expect(app.shows("id:nk-dock-overlay")).toBe(false);
  expect(log()).toContain("dock:close");
  await app.press("id:ctl-dock");
  await app.wait(50);
  expect(app.shows("id:nk-dock-overlay")).toBe(true);

  // Sidebar dock: confirm disabled blocks presses and dims; enabled confirms.
  await app.press("id:ctl-sidebar");
  await app.wait(50);
  expect(app.shows("id:nk-dock-key-confirm")).toBe(true);
  await app.press("id:ctl-confirm");
  await app.wait(50);
  expect(app.viewStyle("id:nk-dock-key-confirm")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.enabled("id:nk-dock-key-confirm")).toBe(false);
  expect(await disabledPress(app, "id:nk-dock-key-confirm")).toBe("ERR_NSH_TEST_DISABLED");
  expect(count("dock:ok")).toBe(0);
  await app.press("id:ctl-confirm");
  await app.wait(50);
  expect(app.enabled("id:nk-dock-key-confirm")).toBe(true);
  await app.press("id:nk-dock-key-confirm");
  expect(count("dock:ok")).toBe(1);

  // Disabled root dims and blocks keys.
  await app.press("id:ctl-disabled");
  await app.wait(50);
  expect(app.viewStyle("id:nk-dock")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.enabled("id:nk-dock-key-1")).toBe(false);
  await disabledPress(app, "id:nk-dock-key-1");
  expect(count("dock:in:1")).toBe(0);
  await app.press("id:ctl-disabled");
  await app.wait(50);
  await app.press("id:nk-dock-key-1");
  expect(count("dock:in:1")).toBe(1);

  // Shuffle: digits remain a permutation and toggling off restores base order.
  const baseOrder = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  const digitOrder = () =>
    baseOrder
      .map((digit) => ({ digit, box: app.layout(`id:nk-dock-key-${digit}`)! }))
      .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x)
      .map((item) => item.digit);
  expect(digitOrder()).toEqual(baseOrder);
  await app.press("id:ctl-shuffle");
  await app.wait(50);
  const shuffledOrder = digitOrder();
  expect([...shuffledOrder].sort()).toEqual([...baseOrder].sort());
  await app.press("id:nk-dock-key-1");
  expect(count("dock:in:1")).toBe(2);
  await app.press("id:ctl-shuffle");
  await app.wait(50);
  expect(digitOrder()).toEqual(baseOrder);

  // extraKey null in default mode with onClose turns the bottom-left cell into a hide key.
  await app.press("id:ctl-sidebar");
  await app.wait(50);
  await app.press("id:ctl-extra");
  await app.wait(50);
  expect(app.shows("id:nk-dock-key-extra")).toBe(false);
  expect(app.shows("id:nk-dock-key-close")).toBe(true);
  const beforeClose = count("dock:close");
  await app.press("id:nk-dock-key-close");
  await app.wait(50);
  expect(count("dock:close")).toBe(beforeClose + 1);
  expect(app.shows("id:nk-dock-overlay")).toBe(false);
  await app.press("id:ctl-dock");
  await app.wait(50);

  // zh copy: confirm 完成, delete 删除, close 收起键盘, fallback group label 数字键盘.
  await app.press("id:ctl-sidebar");
  await app.press("id:ctl-zh");
  await app.wait(50);
  expect(app.texts("id:nk-dock-key-confirm-text")).toEqual(["完成"]);
  expect(app.accessibility("id:nk-dock-key-delete")!.label).toBe("删除");
  expect(app.accessibility("id:nk-dock-close")!.label).toBe("收起键盘");
  expect(app.accessibility("id:nk-dock")!.label).toBe("Dock PIN");
  await app.press("id:ctl-title");
  await app.wait(50);
  expect(app.texts("id:nk-dock-title")).toEqual([]);
  expect(app.shows("id:nk-dock-close")).toBe(true);
  expect(app.accessibility("id:nk-dock")!.label).toBe("数字键盘");
});

test("ToneNumberKeyboard follows dark theme tokens", async () => {
  const app = await open("./entries/number-keyboard.tsx", {
    colorScheme: "dark",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);
  const root = app.viewStyle("id:nk-inline")!;
  expect(root.backgroundColor).toBe("#121213ff");
  expect(root.borderColors![0]).toBe("#262629ff");
  const key = app.viewStyle("id:nk-inline-key-1")!;
  expect(key.backgroundColor).toBe("#171719ff");
  expect(key.boxShadow!.length).toBeGreaterThan(0);
  expect(app.spanStyle("id:nk-inline-key-1-text >> text:1 >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:nk-inline-title >> text:PIN >> nth=0")!.color).toBe("#b4b4baff");
  const confirm = app.viewStyle("id:nk-sidebar-key-confirm")!;
  expect(confirm.backgroundColor).toBe("#fafafaff");
  expect(confirm.boxShadow!.length).toBeGreaterThan(0);
  expect(
    app.spanStyle("id:nk-sidebar-key-confirm-text >> text:完成 >> nth=0")!.color,
  ).toBe("#0a0a0bff");
});
