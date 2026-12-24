import { expect, open, test } from "nsh/test";
import { computeWcagContrast, TONE_CANVAS_IDS } from "nsh-tone";

test("defaults and ToneThemeScope overrides / nesting", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400 });
  expect(app.texts("id:canvas")[0]).toBe("neutral");
  expect(app.texts("id:accent")[0]).toBe("obsidian");
  expect(app.texts("id:scheme")[0]).toBe("light");
  expect(app.texts("id:token-bg")[0]).toBe("#ffffffff");
  expect(app.texts("id:token-primary")[0]).toBe("#09090bff");
  expect(app.texts("id:token-primary-fg")[0]).toBe("#ffffffff");
  expect(app.texts("id:token-radius-md")[0]).toBe("10");
  expect(app.texts("id:global-transition-ms")[0]).toBe("240");
  expect(app.texts("id:finish-card")[0]).toContain("0 1px 2px rgba(9, 9, 11, 0.035)");
  expect(app.texts("id:finish-focus-preset")[0]).toBe("var");
  expect(app.texts("id:glass-media-backdrop")[0]).toBe("blur(16pt) saturate(145%)");
  expect(app.texts("id:spring-fluid")[0]).toBe("420/34/0.85");
  // global metrics (default)
  expect(app.texts("id:global-density")[0]).toBe("default");
  expect(app.texts("id:global-ctrl-md")[0]).toBe("36");
  expect(app.texts("id:global-text-base")[0]).toBe("15");
  // outer scope overrides density/fontSize/radius/motion
  expect(app.texts("id:outer-density")[0]).toBe("spacious");
  expect(app.texts("id:outer-font-size")[0]).toBe("12");
  expect(app.texts("id:outer-radius-axis")[0]).toBe("sm");
  expect(app.texts("id:outer-motion")[0]).toBe("instant");
  expect(app.texts("id:outer-ctrl-md")[0]).toBe("44");
  expect(app.texts("id:outer-radius-md")[0]).toBe("5");
  expect(app.texts("id:outer-text-base")[0]).toBe("12");
  expect(app.texts("id:outer-transition-ms")[0]).toBe("0");
  // inner scope overrides only radius, inherits the rest
  expect(app.texts("id:inner-density")[0]).toBe("spacious");
  expect(app.texts("id:inner-font-size")[0]).toBe("12");
  expect(app.texts("id:inner-radius-axis")[0]).toBe("full");
  expect(app.texts("id:inner-motion")[0]).toBe("instant");
  expect(app.texts("id:inner-ctrl-md")[0]).toBe("44");
  expect(app.texts("id:inner-radius-md")[0]).toBe("18");
  expect(app.texts("id:inner-radius-xl")[0]).toBe("34");
  expect(app.texts("id:inner-text-base")[0]).toBe("12");
});

test("4 canvases switch light/dark tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400 });
  const bgs: string[] = [];
  for (const id of TONE_CANVAS_IDS) {
    expect(app.texts("id:canvas")[0]).toBe(id);
    bgs.push(app.texts("id:token-bg")[0]!);
    await app.press("id:next-canvas");
  }
  expect(bgs).toEqual(["#ffffffff", "#fdfdfcff", "#fbfcfeff", "#fffcf0ff"]);
  expect(app.texts("id:canvas")[0]).toBe("neutral");
  await app.press("id:next-canvas"); // sand
  expect(app.texts("id:token-bg")[0]).toBe("#fdfdfcff");
});

test("6 accents switch and derive across light/dark; custom OKLCH hex derives with AA", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400 });
  expect(app.texts("id:token-accent")[0]).toBe("#09090bff");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("terracotta");
  expect(app.texts("id:token-accent")[0]).toBe("#cc3a1dff");
  expect(app.texts("id:token-accent-solid")[0]).toBe("#cc3a1dff");
  expect(app.texts("id:token-accent-ink")[0]).toBe("#b92c11ff");
  expect(app.texts("id:token-accent-soft")[0]).toBe("#feebe7ff");
  expect(app.texts("id:token-chart4")[0]).toBe("#cc3a1dff");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("cobalt");
  expect(app.texts("id:token-accent")[0]).toBe("#006fcaff");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("forest");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("indigo");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("crimson");
  expect(app.texts("id:token-accent")[0]).toBe("#ce2d32ff");
  await app.press("id:next-accent");
  expect(app.texts("id:accent")[0]).toBe("obsidian");

  // Dark polarity of the same accent.
  await app.press("id:next-accent"); // terracotta
  await app.press("id:set-dark");
  expect(app.texts("id:scheme")[0]).toBe("dark");
  expect(app.texts("id:token-bg")[0]).toBe("#0a0a0bff");
  expect(app.texts("id:token-primary")[0]).toBe("#fafafaff");
  expect(app.texts("id:token-accent")[0]).toBe("#c43519ff");
  expect(app.texts("id:token-accent-ink")[0]).toBe("#ff977dff");
  expect(app.texts("id:focus-shadow")[0]).toContain("rgba(196, 53, 25, 0.22)");
  await app.press("id:set-light");
  expect(app.texts("id:scheme")[0]).toBe("light");

  // Custom OKLCH hex: restrained derivation, AA contrast guaranteed.
  await app.press("id:custom-accent");
  expect(app.texts("id:accent")[0]).toBe("#7c3aed");
  const accent = app.texts("id:token-accent")[0]!;
  expect(accent).not.toBe("#7c3aedff");
  expect(computeWcagContrast(app.texts("id:token-accent-fg")[0]!, app.texts("id:token-accent-solid")[0]!).passesAA).toBe(true);
  expect(computeWcagContrast(app.texts("id:token-accent-ink")[0]!, app.texts("id:token-bg")[0]!).passesAA).toBe(true);
  expect(computeWcagContrast(app.texts("id:token-accent")[0]!, app.texts("id:token-bg")[0]!).passesAALarge).toBe(true);
});

test("density, font size, radius, weight and motion axes switch", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2400 });
  await app.press("id:next-density");
  expect(app.texts("id:density")[0]).toBe("spacious");
  expect(app.texts("id:global-ctrl-md")[0]).toBe("44");
  expect(app.texts("id:global-ctrl-lg")[0]).toBe("48");
  await app.press("id:next-density");
  expect(app.texts("id:density")[0]).toBe("compact");
  expect(app.texts("id:global-ctrl-md")[0]).toBe("30");
  await app.press("id:next-density");
  expect(app.texts("id:density")[0]).toBe("default");
  expect(app.texts("id:global-ctrl-md")[0]).toBe("36");

  await app.press("id:next-font-size");
  expect(app.texts("id:font-size")[0]).toBe("16");
  expect(app.texts("id:token-text-base")[0]).toBe("16");
  expect(app.texts("id:global-text-base")[0]).toBe("16");
  expect(app.texts("id:global-leading-body")[0]).toBe("1.6");

  await app.press("id:next-radius");
  expect(app.texts("id:radius-axis")[0]).toBe("lg");
  expect(app.texts("id:token-radius-md")[0]).toBe("14");
  expect(app.texts("id:global-radius-md")[0]).toBe("14");
  expect(app.texts("id:global-radius-xl")[0]).toBe("28");

  await app.press("id:next-weight");
  expect(app.texts("id:font-weight")[0]).toBe("bold");
  expect(app.texts("id:token-weight-bold")[0]).toBe("700");
  expect(app.texts("id:global-weight-bold")[0]).toBe("700");

  await app.press("id:next-motion");
  expect(app.texts("id:motion-axis")[0]).toBe("reduced");
  expect(app.texts("id:global-transition-ms")[0]).toBe("120");
  expect(app.texts("id:token-dur-control")[0]).toBe("120");
  await app.press("id:next-motion");
  expect(app.texts("id:motion-axis")[0]).toBe("instant");
  expect(app.texts("id:global-transition-ms")[0]).toBe("0");
  expect(app.texts("id:token-dur-control")[0]).toBe("0");
  await app.press("id:next-motion");
  expect(app.texts("id:motion-axis")[0]).toBe("full");
  expect(app.texts("id:global-transition-ms")[0]).toBe("240");
  expect(app.texts("id:token-dur-control")[0]).toBe("160");

  await app.press("id:reset");
  expect(app.texts("id:density")[0]).toBe("default");
  expect(app.texts("id:font-size")[0]).toBe("15");
  expect(app.texts("id:radius-axis")[0]).toBe("md");
  expect(app.texts("id:font-weight")[0]).toBe("normal");
  expect(app.texts("id:motion-axis")[0]).toBe("full");
});
