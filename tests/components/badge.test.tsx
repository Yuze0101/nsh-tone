import { expect, open, test } from "nsh/test";

test("ToneBadge soft, solid and outline variants use tone tokens and sizes", async () => {
  const app = await open("./entries/badge.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  await app.waitFor("text:Active", { timeout: 3000 });

  const soft = app.viewStyle("id:badge-soft-success")!;
  expect(soft.backgroundColor).toBe("#156f571f");
  expect(soft.borderColors?.[0]).toBe("#cde8dbff");
  expect(soft.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.spanStyle("text:Active").color).toBe("#156f57ff");
  expect(app.spanStyle("text:Active").fontWeight).toBe(600);
  expect(app.spanStyle("text:Active").fontSize).toBe(12);

  expect(app.viewStyle("id:badge-soft-neutral")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:badge-soft-neutral")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("text:Draft").color).toBe("#323236ff");
  expect(app.spanStyle("text:AI").color).toBe("#524ec2ff");

  const solid = app.viewStyle("id:badge-solid-success")!;
  expect(solid.backgroundColor).toBe("#1a7e64ff");
  expect(solid.borderWidths).toBeUndefined();
  expect(app.spanStyle("text:Solid").color).toBe("#ffffffff");
  expect(app.viewStyle("id:badge-solid-warning")!.backgroundColor).toBe("#ffc53dff");
  expect(app.spanStyle("text:Warn").color).toBe("#09090bff");
  expect(app.viewStyle("id:badge-solid-neutral")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("text:Neutral").color).toBe("#ffffffff");

  const outline = app.viewStyle("id:badge-outline-success")!;
  expect(outline.backgroundColor).toBeUndefined();
  expect(outline.borderColors?.[0]).toBe("#cde8dbff");
  expect(outline.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.spanStyle("text:Outline >> nth=0").color).toBe("#156f57ff");

  // Sizes: 18 / 22 / 26pt, fonts 11 / 12 / 13; rounded uses 6pt corners.
  expect(app.layout("id:badge-sm")!.height).toBe(18);
  expect(app.layout("id:badge-md")!.height).toBe(22);
  expect(app.layout("id:badge-lg")!.height).toBe(26);
  expect(app.spanStyle("text:Small").fontSize).toBe(11);
  expect(app.spanStyle("text:Large").fontSize).toBe(13);
  expect(app.viewStyle("id:badge-rounded")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:badge-styled")!.borderWidths).toEqual([2, 2, 2, 2]);
});

test("ToneBadge renders dots, icons, counts with max overflow and custom content", async () => {
  const app = await open("./entries/badge.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  await app.waitFor("text:Online", { timeout: 3000 });
  const dot = app.viewStyle("id:badge-dot-dot")!;
  expect(dot.backgroundColor).toBe("#156f57ff");
  expect(app.layout("id:badge-dot-dot")!.width).toBe(6);
  expect(app.accessibility("label:Offline")).not.toBeNull();
  expect(app.texts().join("|")).toContain("7");
  expect(app.texts().join("|")).toContain("99+");
  expect(app.texts().join("|")).toContain("4+");
  expect(app.texts().join("|")).toContain("v1.3");
  expect(app.spanStyle("text:Model").color).toBe("#524ec2ff");
});

test("ToneBadge recolours with the scheme", async () => {
  const app = await open("./entries/badge.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  expect(app.spanStyle("text:Active").color).toBe("#156f57ff");
  expect(app.viewStyle("id:badge-solid-success")!.backgroundColor).toBe("#1a7e64ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Active").color === "#1fd8a4ff", { timeout: 3000 });
  expect(app.spanStyle("text:Active").color).toBe("#1fd8a4ff");
  expect(app.viewStyle("id:badge-soft-success")!.backgroundColor).toBe("#1fd8a41f");
  expect(app.viewStyle("id:badge-solid-success")!.backgroundColor).toBe("#17785eff");
  expect(app.spanStyle("text:Warn").color).toBe("#0a0a0bff");
});
