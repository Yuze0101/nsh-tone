import { expect, open, test } from "nsh/test";

test("TonePresetTileGroup & TonePresetTile light structure, accessibility, typography and geometry", async () => {
  const app = await open("./entries/preset-tile.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  const texts = app.texts().join("|");
  for (const s of ["Morning", "Focus", "Lounge", "Dusk", "Calm", "2 min", "Balance", "5 min", "Boost", "8 min", "Reading", "Writing", "Coding", "12 min", "Idle", "soon", "Locked", "Custom"]) {
    expect(texts).toContain(s);
  }

  const room = app.accessibility("id:pt-room")!;
  expect(room.role).toBe("radiogroup");
  expect(room.label).toBe("Presets");
  expect(room.children!.length).toBe(4);
  expect(room.children!.map((c) => c.label)).toEqual(["Morning", "Focus", "Lounge", "Dusk"]);
  expect(app.accessibility("id:pt-room-morning")!.role).toBe("radio");
  expect(app.accessibility("id:pt-room-morning")!.checked).toBe("true");
  expect(app.accessibility("id:pt-room-focus")!.checked).toBe("false");
  expect(app.accessibility("id:pt-room-morning")!.label).toBe("Morning");

  expect(app.accessibility("id:pt-plan")!.role).toBe("radiogroup");
  expect(app.accessibility("id:pt-plan")!.label).toBe("预设");
  expect(app.accessibility("id:pt-plan-calm")!.checked).toBe("true");
  expect(app.accessibility("id:pt-plan-balance")!.disabled).toBe(true);
  expect(app.enabled("id:pt-plan-balance")).toBe(false);
  expect(app.accessibility("id:pt-plan-boost")!.checked).toBe("false");

  expect(app.accessibility("id:pt-scene")!.label).toBe("Quick scenes");
  expect(app.accessibility("id:pt-scene-read")!.checked).toBe("true");

  const solo = app.accessibility("id:pt-solo")!;
  expect(solo.role).toBe("button");
  expect(solo.label).toBe("Reading");
  expect(solo.pressed).toBe("false");
  expect(app.accessibility("id:pt-solo-accent")!.pressed).toBe("true");
  expect(app.accessibility("id:pt-solo-neutral")!.pressed).toBe("true");
  expect(app.accessibility("id:pt-solo-disabled")!.disabled).toBe(true);
  expect(app.accessibility("id:pt-solo-custom")!.pressed).toBe("false");
  expect(app.enabled("id:pt-solo-disabled")).toBe(false);

  // Active tile: subtle fill + strong edge; idle tile: subtle fill + border; overlay raised surface.
  const active = app.viewStyle("id:pt-room-morning")!;
  expect(active.backgroundColor).toBe("#fafafaff");
  expect(active.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(active.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(active.borderWidths).toEqual([1, 1, 1, 1]);
  const idle = app.viewStyle("id:pt-room-focus")!;
  expect(idle.backgroundColor).toBe("#fafafaff");
  expect(idle.borderColors?.[0]).toBe("#e8e8ebff");
  const overlay = app.viewStyle("id:pt-room-morning-overlay")!;
  expect(overlay.backgroundColor).toBe("#ffffffff");
  expect(overlay.opacity).toBe(1);
  expect(overlay.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(overlay.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false }]);
  expect(app.viewStyle("id:pt-room-focus-overlay")!.opacity).toBe(0);
  const tile = app.layout("id:pt-room-morning")!;
  const over = app.layout("id:pt-room-morning-overlay")!;
  expect(tile.height).toBe(72);
  expect(over.x).toBe(tile.x + 1);
  expect(over.y).toBe(tile.y + 1);
  expect(over.width).toBe(tile.width - 2);
  expect(over.height).toBe(tile.height - 2);
  expect(app.layout("id:pt-room-morning-icon")!.width).toBe(16);
  expect(app.layout("id:pt-room-morning-icon")!.height).toBe(16);
  expect(app.viewStyle("id:pt-solo-disabled")!.opacity).toBeLessThan(0.5);
  expect(app.viewStyle("id:pt-plan-balance")!.opacity).toBeLessThan(0.5);
  expect(app.layout("id:pt-custom-glyph")!.width).toBe(14);

  // Label typography and meta.
  const activeLabel = app.spanStyle("text:Morning");
  expect(activeLabel.fontSize).toBe(14);
  expect(activeLabel.fontWeight).toBe(500);
  expect(activeLabel.color).toBe("#09090bff");
  expect(activeLabel.lineHeight).toBeCloseTo(17.08, 1);
  const idleLabel = app.spanStyle("text:Focus");
  expect(idleLabel.color).toBe("#323236ff");
  expect(idleLabel.fontSize).toBe(14);
  expect(idleLabel.fontWeight).toBe(500);
  const meta = app.spanStyle("text:soon");
  expect(meta.fontSize).toBe(13);
  expect(meta.color).toBe("#4c4c52ff");

  // Icon tone tokens (look previews): active warm spectrum, active neutral/accent ink, idle muted, hover ink.
  expect(app.viewStyle("id:pt-tint-neutral")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pt-tint-accent")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pt-tint-warm")!.backgroundColor).toBe("#da702cff");
  expect(app.viewStyle("id:pt-tint-idle")!.backgroundColor).toBe("#4c4c52ff");
  expect(app.viewStyle("id:pt-tint-hover")!.backgroundColor).toBe("#09090bff");

  // 4 / 2 / 3 equal-column grids with 8pt gaps.
  const m = app.layout("id:pt-room-morning")!;
  const f = app.layout("id:pt-room-focus")!;
  const l = app.layout("id:pt-room-lounge")!;
  const d = app.layout("id:pt-room-dusk")!;
  expect(f.x).toBe(m.x + m.width + 8);
  expect(l.x).toBe(f.x + f.width + 8);
  expect(d.x).toBe(l.x + l.width + 8);
  expect(d.x + d.width).toBe(m.x + 860);
  expect(Math.abs(m.width - d.width)).toBeLessThanOrEqual(1);
  const calm = app.layout("id:pt-plan-calm")!;
  const balance = app.layout("id:pt-plan-balance")!;
  const boost = app.layout("id:pt-plan-boost")!;
  expect(balance.x).toBe(calm.x + calm.width + 8);
  expect(balance.y).toBe(calm.y);
  expect(Math.abs(calm.width - balance.width)).toBeLessThanOrEqual(1);
  expect(boost.x).toBe(calm.x);
  expect(Math.abs(boost.width - calm.width)).toBeLessThanOrEqual(1);
  expect(boost.y).toBe(calm.y + calm.height + 8);
  expect(calm.width).toBe(426);
  const read = app.layout("id:pt-scene-read")!;
  const write = app.layout("id:pt-scene-write")!;
  const code = app.layout("id:pt-scene-code")!;
  expect(write.x).toBe(read.x + read.width + 8);
  expect(code.x).toBe(write.x + write.width + 8);
  expect(write.y).toBe(read.y);
  expect(code.y).toBe(read.y);
  expect(Math.abs(read.width - code.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(read.width - write.width)).toBeLessThanOrEqual(1);
});

test("TonePresetTileGroup & TonePresetTile interactions, disabled guards and hover", async () => {
  const app = await open("./entries/preset-tile.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });

  await app.press("id:pt-room-focus");
  await app.waitFor("text:Room focus · log start | focus", { timeout: 3000 });
  expect(app.accessibility("id:pt-room-focus")!.checked).toBe("true");
  expect(app.accessibility("id:pt-room-morning")!.checked).toBe("false");
  expect(app.viewStyle("id:pt-room-focus")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:pt-room-focus-overlay")!.opacity).toBe(1);
  expect(app.viewStyle("id:pt-room-morning-overlay")!.opacity).toBe(0);
  expect(app.viewStyle("id:pt-room-morning")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("text:Focus").color).toBe("#09090bff");
  expect(app.spanStyle("text:Morning").color).toBe("#323236ff");
  await app.press("id:pt-room-dusk");
  await app.waitFor("text:Room dusk · log start | focus | dusk", { timeout: 3000 });
  expect(app.accessibility("id:pt-room-dusk")!.checked).toBe("true");

  await app.press("id:pt-plan-boost");
  await app.waitFor("text:Plan boost · log start | boost", { timeout: 3000 });
  expect(app.accessibility("id:pt-plan-boost")!.checked).toBe("true");
  expect(app.viewStyle("id:pt-plan-boost")!.borderColors?.[0]).toBe("#d4d4d8ff");
  await app.press("id:pt-plan-calm");
  await app.waitFor("text:Plan calm · log start | boost | calm", { timeout: 3000 });

  for (const id of ["pt-plan-balance", "pt-solo-disabled"]) {
    let code = "";
    try {
      await app.press(`id:${id}`);
    } catch (e) {
      code = String((e as { code?: string }).code ?? e);
    }
    expect(code).toBe("ERR_NSH_TEST_DISABLED");
  }
  expect(app.texts("id:pt-solo-mirror")[0]).toBe("Solo false · disabled 0");

  await app.press("id:pt-solo");
  await app.waitFor("text:Solo true · disabled 0", { timeout: 3000 });
  expect(app.accessibility("id:pt-solo")!.pressed).toBe("true");
  expect(app.viewStyle("id:pt-solo")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:pt-solo-overlay")!.opacity).toBe(1);
  await app.press("id:pt-solo");
  await app.waitFor("text:Solo false · disabled 0", { timeout: 3000 });
  expect(app.accessibility("id:pt-solo")!.pressed).toBe("false");
  expect(app.viewStyle("id:pt-solo-overlay")!.opacity).toBe(0);

  await app.hover("id:pt-solo-idle");
  expect(app.viewStyle("id:pt-solo-idle")!.borderColors?.[0]).toBe("#717176ff");
  expect(app.viewStyle("id:pt-solo-idle")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Idle").color).toBe("#09090bff");
  await app.hover("id:pt-solo-disabled");
  expect(app.viewStyle("id:pt-solo-idle")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("text:Idle").color).toBe("#323236ff");
  expect(app.viewStyle("id:pt-solo-disabled")!.borderColors?.[0]).toBe("#e8e8ebff");
  await app.hover("id:pt-solo-accent");
  expect(app.viewStyle("id:pt-solo-accent")!.borderColors?.[0]).toBe("#d4d4d8ff");
});

test("TonePresetTileGroup roving keyboard arrows skip disabled tiles and wrap", async () => {
  const app = await open("./entries/preset-tile.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  // First Tab stop: the room group at its active radio (Morning).
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitFor("text:Room focus · log start | focus", { timeout: 3000 });
  expect(app.viewStyle("id:pt-room-focus-overlay")!.opacity).toBe(1);
  await app.keyboard.press("right");
  await app.waitFor("text:Room lounge · log start | focus | lounge", { timeout: 3000 });
  await app.keyboard.press("left");
  await app.waitFor("text:Room focus · log start | focus | lounge | focus", { timeout: 3000 });
  // Next Tab stop is the plan group (Calm); Right skips the disabled Balance to Boost, Down wraps to Calm.
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitFor("text:Plan boost · log start | boost", { timeout: 3000 });
  expect(app.accessibility("id:pt-plan-balance")!.checked).toBe("false");
  await app.keyboard.press("down");
  await app.waitFor("text:Plan calm · log start | boost | calm", { timeout: 3000 });
  // Next Tab stop is the 3-column scene group; Left wraps from Reading to Coding.
  await app.keyboard.press("tab");
  await app.keyboard.press("left");
  await app.waitFor("text:Scene code · log start | code", { timeout: 3000 });
  expect(app.accessibility("id:pt-scene-code")!.checked).toBe("true");
});

test("TonePresetTileGroup & TonePresetTile follow dark scheme", async () => {
  const app = await open("./entries/preset-tile.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.press("id:toggle-scheme");
  const active = app.viewStyle("id:pt-room-morning")!;
  expect(active.backgroundColor).toBe("#121213ff");
  expect(active.borderColors?.[0]).toBe("#3f3f44ff");
  const idle = app.viewStyle("id:pt-room-focus")!;
  expect(idle.backgroundColor).toBe("#121213ff");
  expect(idle.borderColors?.[0]).toBe("#262629ff");
  const overlay = app.viewStyle("id:pt-room-morning-overlay")!;
  expect(overlay.backgroundColor).toBe("#171719ff");
  expect(overlay.opacity).toBe(1);
  expect(overlay.boxShadow).toEqual([{ x: 0, y: 1, blur: 2, spread: 0, color: "#00000047", inset: false }]);
  expect(app.viewStyle("id:pt-solo-disabled")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:pt-solo-disabled")!.opacity).toBeLessThan(0.5);
  expect(app.spanStyle("text:Morning").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Focus").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:Idle").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:soon").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:pt-tint-neutral")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:pt-tint-accent")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:pt-tint-warm")!.backgroundColor).toBe("#da702cff");
  expect(app.viewStyle("id:pt-tint-idle")!.backgroundColor).toBe("#b4b4baff");
  expect(app.viewStyle("id:pt-tint-hover")!.backgroundColor).toBe("#fafafaff");
  await app.hover("id:pt-solo-idle");
  expect(app.viewStyle("id:pt-solo-idle")!.borderColors?.[0]).toBe("#86868dff");
  expect(app.viewStyle("id:pt-solo-idle")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("text:Idle").color).toBe("#fafafaff");
});
