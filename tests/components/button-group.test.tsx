import { expect, open, test } from "nsh/test";

test("ToneButtonGroup attached host, dividers, variants and sizes", async () => {
  const app = await open("./entries/button-group.tsx", { colorScheme: "light", width: 900, height: 700 });
  const texts = app.texts().join("|");
  for (const label of ["Day", "Week", "Month", "Save", "Boost", "Cancel", "More", "Delete", "Docs", "Default A", "Small A", "Large A", "Top", "Padded", "Cut", "Locked A", "Enabled"]) {
    expect(texts).toContain(label);
  }
  const host = app.layout("id:bg-seg");
  expect(host).not.toBeNull();
  expect(host!.height).toBe(42); // 32 button + 8 padding + 2 border
  const hostStyle = app.viewStyle("id:bg-seg")!;
  expect(hostStyle.backgroundColor).toBe("#ffffffff");
  expect(hostStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(hostStyle.borderWidths?.[0]).toBe(1);
  expect(hostStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(Array.isArray(hostStyle.boxShadow) ? hostStyle.boxShadow.length > 0 : !!hostStyle.boxShadow).toBe(true);
  expect(app.accessibility("id:bg-seg")!.role).toBe("group");
  expect(app.accessibility("id:bg-seg")!.label).toBe("View range");

  // Attached variants: painted solid / transparent pills on the host.
  expect(app.viewStyle("id:bg-primary")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:bg-primary")!.borderColors?.[0]).toBe("#00000000");
  expect(app.viewStyle("id:bg-accent")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:bg-secondary")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:bg-secondary")!.borderColors?.[0]).toBe("#00000000");
  expect(app.viewStyle("id:bg-ghost")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:bg-destructive")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:bg-link")!.backgroundColor).toBeUndefined();
  expect(app.spanStyle("text:Save").color).toBe("#ffffffff");
  expect(app.spanStyle("text:Cancel").color).toBe("#323236ff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Save").fontWeight).toBe(600);
  expect(app.spanStyle("text:Cancel").fontWeight).toBe(500);

  // Attached sizes: xs=28, sm=28, md=32, lg=38 with 4pt host padding.
  expect(app.layout("id:bg-default-a")!.height).toBe(32);
  expect(app.layout("id:bg-default")!.height).toBe(42);
  expect(app.layout("id:bg-sm-a")!.height).toBe(28);
  expect(app.layout("id:bg-lg-a")!.height).toBe(38);
  expect(app.layout("id:bg-default")!.height).toBe(42);
  // Child xs override inside an sm group.
  expect(app.layout("id:bg-sm-xs")!.height).toBe(28);
  expect(app.layout("id:bg-sm-xs")!.width).toBeLessThan(app.layout("id:bg-sm-a")!.width);
  // Icon buttons are square and follow the sm group size.
  const iconA = app.layout("id:bg-icon-a")!;
  expect(iconA.height).toBe(28);
  expect(iconA.width).toBe(28);
  expect(app.spanStyle("text:Large A").fontSize).toBe(15);
  expect(app.spanStyle("text:Default A").fontSize).toBe(14);

  // Dividers: N-1 between children, 1×16 border-strong; hidden next to active.
  const divider = app.viewStyle("id:bg-seg-divider-1")!;
  const dividerBox = app.layout("id:bg-seg-divider-1")!;
  expect(dividerBox.width).toBe(1);
  expect(dividerBox.height).toBe(16);
  expect(divider.backgroundColor).toBe("#d4d4d8ff");
  // Day (ghost selected) is active: divider-1 hidden, divider-2 visible.
  expect(app.viewStyle("id:bg-seg-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:bg-seg-divider-2")!.opacity ?? 1).toBe(1);
  expect(app.layout("id:bg-seg-divider-1")!.width).toBe(1);
  // Variants group: primary (0) and accent (1) active → dividers 1 and 2 hidden.
  expect(app.viewStyle("id:bg-variants-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:bg-variants-divider-2")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:bg-variants-divider-3")!.opacity ?? 1).toBe(1);
  // Selected ghost label becomes ink and selected fill is bg-selected.
  expect(app.viewStyle("id:bg-seg-day")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Day").color).toBe("#09090bff");

  // Vertical attached: column direction and 1pt-high dividers with 8pt margins.
  const vertical = app.layout("id:bg-vert")!;
  expect(vertical.height).toBeGreaterThan(app.layout("id:bg-vert-a")!.height);
  expect(app.layout("id:bg-vert-a")!.width).toBe(vertical.width - 10);
  const vdiv = app.viewStyle("id:bg-vert-divider-1")!;
  const va = app.layout("id:bg-vert-a")!;
  const vd = app.layout("id:bg-vert-divider-1")!;
  expect(vd.y - (va.y + va.height)).toBe(2);
  expect(vd.x - vertical.x).toBe(13); // 1 border + 4 padding + 8 margin
  expect(vd.width).toBe(va.width - 16);
  expect(vd.height).toBe(1);
  expect(app.viewStyle("id:bg-vert-divider-1")!.opacity ?? 1).toBe(1);

  // Custom style merges over the host look: padding 8.
  expect(app.layout("id:bg-custom")!.height).toBe(50);

  // Non-attached: no dividers, gap 6, no host border/background.
  const freeStyle = app.viewStyle("id:bg-free")!;
  expect(freeStyle.backgroundColor).toBeUndefined();
  expect(freeStyle.borderWidths?.[0] ?? 0).toBe(0);
  expect(app.viewStyle("id:bg-free-divider-1")).toBeNull();
  expect(app.layout("id:bg-free-b")!.x - (app.layout("id:bg-free-a")!.x + app.layout("id:bg-free-a")!.width)).toBe(6);
  const freeVert = app.layout("id:bg-free-vert")!;
  expect(app.layout("id:bg-free-vert-b")!.y - (app.layout("id:bg-free-vert-a")!.y + app.layout("id:bg-free-vert-a")!.height)).toBe(6);
  expect(freeVert.width).toBe(Math.max(app.layout("id:bg-free-vert-a")!.width, app.layout("id:bg-free-vert-b")!.width));
});

test("ToneButtonGroup selection updates dividers and presses propagate", async () => {
  const app = await open("./entries/button-group.tsx", { colorScheme: "light", width: 900, height: 700 });
  expect(app.viewStyle("id:bg-seg-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:bg-seg-divider-2")!.opacity ?? 1).toBe(1);
  await app.press("id:bg-seg-week");
  await app.waitFor("text:week · picks 1", { timeout: 3000 });
  expect(app.texts("id:bg-picks")[0]).toBe("week · picks 1");
  // Week (middle) active → both dividers hidden.
  expect(app.viewStyle("id:bg-seg-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:bg-seg-divider-2")!.opacity ?? 1).toBe(0);
  expect(app.spanStyle("text:Week").color).toBe("#09090bff");
  expect(app.spanStyle("text:Day").color).toBe("#323236ff");
  await app.press("id:bg-seg-month");
  await app.waitFor("text:month · picks 2", { timeout: 3000 });
  // Month (last) active → divider-2 hidden, divider-1 visible.
  expect(app.viewStyle("id:bg-seg-divider-1")!.opacity ?? 1).toBe(1);
  expect(app.viewStyle("id:bg-seg-divider-2")!.opacity ?? 1).toBe(0);

  await app.press("id:bg-primary");
  await app.waitFor("text:Group presses 1", { timeout: 3000 });

  // Group disabled dims and blocks every child; own disabled dims only that child.
  expect(app.enabled("id:bg-disabled-a")).toBe(false);
  expect(app.enabled("id:bg-disabled-b")).toBe(false);
  expect(Math.round((app.viewStyle("id:bg-disabled-a")!.opacity ?? 1) * 100)).toBe(45);
  expect(Math.round((app.viewStyle("id:bg-disabled-b")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:bg-disabled-a");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:bg-disabled-presses")[0]).toBe("Disabled presses 0");
  expect(app.enabled("id:bg-own-disabled-a")).toBe(true);
  expect(app.enabled("id:bg-own-disabled-b")).toBe(false);
  await app.press("id:bg-own-disabled-a");
  await app.waitFor("text:Disabled presses 1", { timeout: 3000 });
  const a11y = app.accessibility("id:bg-primary");
  expect(a11y!.role).toBe("button");
  expect(a11y!.label).toBe("Save");
});

test("ToneButtonGroup follows dark palette and pointer size ladder", async () => {
  const app = await open("./entries/button-group.tsx", { colorScheme: "light", width: 900, height: 700 });
  expect(app.viewStyle("id:bg-seg")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:bg-scheme");
  await app.waitFor("text:dark", { timeout: 3000 });
  expect(app.viewStyle("id:bg-seg")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:bg-seg")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:bg-seg-divider-2")!.backgroundColor).toBe("#3f3f44ff");
  expect(app.viewStyle("id:bg-primary")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("text:Save").color).toBe("#0a0a0bff");
  expect(app.spanStyle("text:Cancel").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:Delete").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Day").color).toBe("#fafafaff");
  expect(app.viewStyle("id:bg-seg-day")!.backgroundColor).toBe("#ffffff1a");

  const desktop = await open("./entries/button-group.tsx", { colorScheme: "light", width: 900, height: 700, platform: "macos" });
  // Attached sizes are already 4pt shorter than touch controls on every platform.
  expect(desktop.layout("id:bg-default-a")!.height).toBe(32);
  expect(desktop.layout("id:bg-sm-a")!.height).toBe(28);
  expect(desktop.layout("id:bg-lg-a")!.height).toBe(38);
  expect(desktop.layout("id:bg-default")!.height).toBe(42);
  expect(desktop.layout("id:bg-seg")!.height).toBe(42);
  // Non-attached children keep desktop pointer heights (sm 28, md 32).
  expect(desktop.layout("id:bg-free-a")!.height).toBe(28);
  expect(desktop.layout("id:bg-own-disabled-a")!.height).toBe(32);
});
