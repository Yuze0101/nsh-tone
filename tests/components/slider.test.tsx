import { expect, open, test } from "nsh/test";

test("ToneSlider light render, values, marks, error and look tokens", async () => {
  const app = await open("./entries/slider.tsx", { colorScheme: "light", width: 900, height: 1500 });
  const texts = app.texts().join("|");
  for (const s of ["Volume", "Master output", "40", "Uncontrolled", "50", "Price range", "$20 – $70", "Marks", "Low", "Mid", "High", "Primary tone", "60", "Gain", "Out of range", "Locked", "30", "Vertical", "Volume 40", "Free 50", "Range 20-70"]) {
    expect(texts).toContain(s);
  }
  expect(app.texts("id:sl-volume-value")[0]).toBe("40");
  expect(app.texts("id:sl-range-value")[0]).toBe("$20 – $70");
  expect(app.enabled("id:sl-disabled")).toBe(false);
  expect(app.viewStyle("id:pv-indicator")!.backgroundColor).toBe("#89898eff");
  expect(app.viewStyle("id:pv-indicator")!.cornerRadii).toEqual([3, 3, 3, 3]);
  expect(app.viewStyle("id:pv-range-accent")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pv-range-primary")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pv-range-danger")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:pv-thumb")!.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:pv-thumb")).toMatchObject({ width: 18, height: 18 });
  const vertical = app.layout("id:sl-vertical");
  expect(vertical).not.toBeNull();
  expect(vertical!.height).toBeGreaterThanOrEqual(120);
});

test("ToneSlider drag changes values (single, range, uncontrolled)", async () => {
  const app = await open("./entries/slider.tsx", { colorScheme: "light", width: 900, height: 1500 });
  expect(app.accessibility("role:adjustable[Volume]")!.value).toBe("40");
  expect(app.accessibility("role:adjustable[Price range min]")!.value).toBe("20");
  expect(app.accessibility("role:adjustable[Price range max]")!.value).toBe("70");
  expect(app.accessibility("role:alert")!.name).toBe("Out of range");
  expect(app.accessibility("role:adjustable[Locked]")!.disabled).toBe(true);
  // Drag the single thumb right from 40 -> higher.
  await app.drag("role:adjustable[Volume]", { x: 160 });
  const volText = app.texts("id:volume-mirror")[0]!;
  expect(volText).not.toBe("Volume 40");
  const vol = Number(volText.replace("Volume ", ""));
  expect(vol).toBeGreaterThan(40);
  expect(vol % 5).toBe(0);
  expect(app.texts("id:sl-volume-value")[0]).toBe(String(vol));

  // Uncontrolled slider: drag left lowers the value.
  await app.drag("role:adjustable[Uncontrolled]", { x: -180 });
  const free = Number(app.texts("id:free-mirror")[0]!.replace("Free ", ""));
  expect(free).toBeLessThan(50);
  expect(app.texts("id:sl-uncontrolled-value")[0]).toBe(String(free));

  // Range: drag the max thumb right changes the end (snapped to step 10).
  await app.drag("role:adjustable[Price range max]", { x: 120 });
  const rangeText = app.texts("id:range-mirror")[0]!;
  expect(rangeText).not.toBe("Range 20-70");
  const m = rangeText.match(/^Range (\d+)-(\d+)$/)!;
  expect(Number(m[2])).toBeGreaterThan(70);
  expect(Number(m[2]) % 10).toBe(0);
  expect(app.texts("id:sl-range-value")[0]).toBe(`$${m[1]} – $${m[2]}`);

  // Disabled thumb refuses interaction.
  expect(app.enabled("role:adjustable[Locked]")).toBe(false);
  let code = "";
  try {
    await app.press("role:adjustable[Locked]");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.accessibility("role:adjustable[Locked]")!.value).toBe("30");
});

test("ToneSlider follows dark scheme", async () => {
  const app = await open("./entries/slider.tsx", { colorScheme: "light", width: 900, height: 1500 });
  expect(app.viewStyle("id:pv-indicator")!.backgroundColor).toBe("#89898eff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:pv-indicator")!.backgroundColor).toBe("#707076ff");
  expect(app.viewStyle("id:pv-range-accent")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:pv-thumb")!.backgroundColor).toBe("#ffffffff");
});
