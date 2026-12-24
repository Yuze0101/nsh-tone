import { expect, open, test } from "nsh/test";

test("ToneSplitButton joins main action and menu trigger, opens aligned menu and runs actions", async () => {
  const app = await open("./entries/split-button.tsx", { colorScheme: "light", width: 900, height: 700, platform: "linux" });
  await app.waitFor("text:SplitButton fixtures", { timeout: 3000 });

  // Joined halves: 32pt md height on a pointer, squared seam corners, 1pt overlap.
  const action = app.layout("id:sb-primary-action")!;
  const trigger = app.layout("id:sb-primary-trigger")!;
  const root = app.layout("id:sb-primary")!;
  expect(action.height).toBe(32);
  expect(trigger.height).toBe(32);
  expect(trigger.width).toBe(32);
  expect(trigger.x).toBe(action.x + action.width - 1);
  expect(root.width).toBe(action.width + trigger.width - 1);
  expect(app.viewStyle("id:sb-primary-action")!.cornerRadii).toEqual([6, 0, 0, 6]);
  expect(app.viewStyle("id:sb-primary-trigger")!.cornerRadii).toEqual([0, 6, 6, 0]);
  expect(app.viewStyle("id:sb-primary-action")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:sb-primary-action >> text:Save changes").color).toBe("#ffffffff");

  // Main action fires onPress; trigger is named "<label> options" and collapsed.
  const trig = app.accessibility("id:sb-primary-trigger")!;
  expect(trig.role).toBe("button");
  expect(trig.label).toBe("Save changes options");
  expect(trig.expanded).toBe(false);
  await app.press("id:sb-primary-action");
  await app.waitUntil(() => app.texts("id:sb-events")[0] === "press", { timeout: 2000 });

  // Trigger opens the menu in popover form with every row, separator, destructive and disabled states.
  await app.press("id:sb-primary-trigger");
  await app.waitFor("id:sb-primary-menu-save", { timeout: 3000 });
  expect(app.accessibility("id:sb-primary-trigger")!.expanded).toBe(true);
  for (const label of ["Save", "Save as…", "Download", "Delete", "Archive"]) {
    expect(app.texts().join("|")).toContain(label);
  }
  expect(app.accessibility("id:sb-primary-menu-save")!.role).toBe("menuitem");
  expect(app.accessibility("id:sb-primary-menu-archive")!.disabled).toBe(true);
  expect(app.spanStyle("id:sb-primary-menu-delete >> text:Delete").color).toBe("#bf2328ff");
  expect(app.shows("id:sb-primary-menu-download")).toBe(true);
  expect(app.spanStyle("id:sb-primary-menu-save >> text:Save").color).toBe("#09090bff");

  // Choosing a row runs item.onSelect + split onSelect and closes.
  await app.press("id:sb-primary-menu-save");
  await app.waitUntil(() => !app.shows("id:sb-primary-menu-save"));
  await app.waitFor("text:save", { timeout: 2000 });
  expect(app.accessibility("id:sb-primary-trigger")!.expanded).toBe(false);
  expect(app.texts("id:sb-events")[0]).toBe("press|open:true:triggerPress|select:save|open:false:select");

  // Destructive row works and closes the same way.
  await app.press("id:sb-primary-trigger");
  await app.waitFor("id:sb-primary-menu-delete", { timeout: 3000 });
  await app.press("id:sb-primary-menu-delete");
  await app.waitUntil(() => !app.shows("id:sb-primary-menu-delete"));
  await app.waitFor("text:delete", { timeout: 2000 });
  expect(app.texts("id:sb-events")[0]).toContain("select:delete");

  // Escape closes without selecting; events record the cancel reason.
  await app.press("id:sb-primary-trigger");
  await app.waitFor("id:sb-primary-menu-save", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:sb-primary-menu-save"));
  await app.waitUntil(() => app.texts("id:sb-events")[0]!.includes("open:false:cancel"), { timeout: 2000 });
  expect(app.texts("id:sb-picked")[0]).toBe("delete");

  // Disabled row inside the menu reports disabled.
  await app.press("id:sb-primary-trigger");
  await app.waitFor("id:sb-primary-menu-archive", { timeout: 3000 });
  expect(app.accessibility("id:sb-primary-menu-archive")!.disabled).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:sb-primary-menu-archive"));

  // Variants and sizes: secondary sm (28pt), accent lg (38pt, 10pt radius), ghost xs (no fill), destructive.
  expect(app.layout("id:sb-secondary-action")!.height).toBe(28);
  expect(app.layout("id:sb-secondary-trigger")!.height).toBe(28);
  expect(app.layout("id:sb-secondary-trigger")!.width).toBe(28);
  expect(app.viewStyle("id:sb-secondary-action")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:sb-secondary-action")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:sb-secondary-trigger")!.cornerRadii).toEqual([0, 6, 6, 0]);
  expect(app.layout("id:sb-accent-action")!.height).toBe(38);
  expect(app.layout("id:sb-accent-trigger")!.height).toBe(38);
  expect(app.viewStyle("id:sb-accent-action")!.cornerRadii).toEqual([10, 0, 0, 10]);
  expect(app.viewStyle("id:sb-accent-trigger")!.cornerRadii).toEqual([0, 10, 10, 0]);
  expect(app.layout("id:sb-ghost-action")!.height).toBe(28);
  expect(app.viewStyle("id:sb-ghost-action")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:sb-danger-action")!.backgroundColor).toBe("#ce2d32ff");
  await app.press("id:sb-secondary-action");
  await app.press("id:sb-accent-action");
  await app.press("id:sb-ghost-action");
  await app.press("id:sb-danger-action");
  await app.waitUntil(() => app.texts("id:sb-events")[0]!.includes("delete"), { timeout: 2000 });
  expect(app.texts("id:sb-events")[0]).toContain("|export|publish|more|delete");

  // loading: main busy + disabled and refuses press, trigger still opens and selects.
  expect(app.enabled("id:sb-loading-action")).toBe(false);
  expect(app.accessibility("id:sb-loading-action")!.busy).toBe(true);
  expect(app.enabled("id:sb-loading-trigger")).toBe(true);
  await app.press("id:sb-loading-trigger");
  await app.waitFor("id:sb-loading-menu-retry", { timeout: 3000 });
  await app.press("id:sb-loading-menu-retry");
  await app.waitFor("text:retry", { timeout: 2000 });
  expect(app.texts("id:sb-events")[0]).not.toContain("deploy");

  // disabled locks both halves at 45% and refuses presses.
  expect(app.enabled("id:sb-disabled-action")).toBe(false);
  expect(app.enabled("id:sb-disabled-trigger")).toBe(false);
  expect(Math.round((app.viewStyle("id:sb-disabled-action")!.opacity ?? 1) * 100)).toBe(45);
  expect(Math.round((app.viewStyle("id:sb-disabled-trigger")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:sb-disabled-action");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  code = "";
  try {
    await app.press("id:sb-disabled-trigger");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:sb-events")[0]).not.toContain("locked");

  // menuDisabled: main action works, trigger is disabled and refuses presses.
  expect(app.enabled("id:sb-menu-locked-action")).toBe(true);
  expect(app.enabled("id:sb-menu-locked-trigger")).toBe(false);
  await app.press("id:sb-menu-locked-action");
  await app.waitUntil(() => app.texts("id:sb-events")[0]!.includes("action"), { timeout: 2000 });
  code = "";
  try {
    await app.press("id:sb-menu-locked-trigger");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Checkable menu rows: checkbox keepOpen toggles live; radio closes and updates state.
  await app.press("id:sb-options-trigger");
  await app.waitFor("id:sb-options-menu-sidebar", { timeout: 3000 });
  expect(app.accessibility("id:sb-options-menu-sidebar")!.role).toBe("menuitemcheckbox");
  expect(app.accessibility("id:sb-options-menu-sidebar")!.checked).toBe("true");
  await app.press("id:sb-options-menu-sidebar");
  await app.waitUntil(() => app.texts("id:sb-state")[0] === "Sidebar false Sort name", { timeout: 2000 });
  expect(app.shows("id:sb-options-menu-sidebar")).toBe(true);
  expect(app.accessibility("id:sb-options-menu-sidebar")!.checked).toBe("false");
  expect(app.accessibility("id:sb-options-menu-sort-date")!.role).toBe("menuitemradio");
  await app.press("id:sb-options-menu-sort-date");
  await app.waitUntil(() => !app.shows("id:sb-options-menu-sort-date"));
  await app.waitUntil(() => app.texts("id:sb-state")[0] === "Sidebar false Sort date", { timeout: 2000 });
  expect(app.texts("id:sb-picked")[0]).toBe("sort date");
  expect(app.texts("id:sb-events")[0]).toContain("view:sort-date");

  // Controlled open: external control opens, selecting reports through onOpenChange and closes.
  expect(app.accessibility("id:sb-ctl-trigger")!.expanded).toBe(false);
  await app.press("id:sb-ctl-toggle");
  await app.waitFor("id:sb-ctl-menu-alpha", { timeout: 3000 });
  expect(app.accessibility("id:sb-ctl-trigger")!.expanded).toBe(true);
  await app.press("id:sb-ctl-menu-alpha");
  await app.waitUntil(() => !app.shows("id:sb-ctl-menu-alpha"));
  await app.waitFor("text:alpha", { timeout: 2000 });
  expect(app.texts("id:sb-ctl-events")[0]).toContain("false:select");
});

test("ToneSplitButton follows dark tokens for halves and menu", async () => {
  const app = await open("./entries/split-button.tsx", { colorScheme: "dark", width: 900, height: 700, platform: "linux" });
  await app.waitFor("text:SplitButton fixtures", { timeout: 3000 });

  // Dark split surfaces: primary is light ink, secondary dark paper, destructive dark red.
  expect(app.viewStyle("id:sb-primary-action")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:sb-primary-action >> text:Save changes").color).toBe("#0a0a0bff");
  expect(app.viewStyle("id:sb-primary-trigger")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sb-secondary-action")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:sb-secondary-action")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:sb-ghost-action")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:sb-danger-action")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:sb-primary-action")!.cornerRadii).toEqual([6, 0, 0, 6]);
  expect(app.viewStyle("id:sb-primary-trigger")!.cornerRadii).toEqual([0, 6, 6, 0]);

  // Dark menu rows; trigger toggles expanded; destructive row uses dark danger ink.
  await app.press("id:sb-primary-trigger");
  await app.waitFor("id:sb-primary-menu-save", { timeout: 3000 });
  expect(app.accessibility("id:sb-primary-trigger")!.expanded).toBe(true);
  expect(app.spanStyle("id:sb-primary-menu-save >> text:Save").color).toBe("#fafafaff");
  expect(app.spanStyle("id:sb-primary-menu-delete >> text:Delete").color).toBe("#ff9592ff");
  expect(app.spanStyle("id:sb-primary-menu-archive >> text:Archive").color).toBe("#52525bff");
  await app.press("id:sb-primary-menu-download");
  await app.waitUntil(() => !app.shows("id:sb-primary-menu-download"));
  await app.waitFor("text:download", { timeout: 2000 });
  expect(app.accessibility("id:sb-primary-trigger")!.expanded).toBe(false);
  // Disabled halves stay at 45% in dark.
  expect(Math.round((app.viewStyle("id:sb-disabled-action")!.opacity ?? 1) * 100)).toBe(45);
  expect(Math.round((app.viewStyle("id:sb-disabled-trigger")!.opacity ?? 1) * 100)).toBe(45);
});
