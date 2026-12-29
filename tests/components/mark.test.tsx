import { expect, open, test } from "nsh/test";

test("ToneMark variants, sizes, accessibility and surface/mono tokens", async () => {
  const app = await open("./entries/mark.tsx", { colorScheme: "light", width: 900, height: 500 });
  expect(app.texts("id:mark-fixture").join("|")).toContain("Brand marks and seal dots");
  // Default 28, explicit 40, mono 28/48, style overrides 52.
  expect(app.layout("id:mark-surface")).toMatchObject({ width: 28, height: 28 });
  expect(app.layout("id:mark-surface-40")).toMatchObject({ width: 40, height: 40 });
  expect(app.layout("id:mark-mono")).toMatchObject({ width: 28, height: 28 });
  expect(app.layout("id:mark-mono-48")).toMatchObject({ width: 48, height: 48 });
  expect(app.layout("id:mark-styled")).toMatchObject({ width: 52, height: 52 });
  // Decorative marks carry no role and no name; titled marks are images.
  const deco = app.accessibility("id:mark-surface")!;
  expect(deco.role).toBeUndefined();
  expect(deco.name).toBe("");
  const titled = app.accessibility("id:mark-titled")!;
  expect(titled.role).toBe("image");
  expect(titled.label).toBe("Tone brand");
  expect(app.accessibility("id:mark-mono-titled")!.role).toBe("image");
  expect(app.accessibility("id:mark-mono-titled")!.label).toBe("Tone mono");
  // Look token wires: light surface ink/accent are ink/accent; mono shell is
  // primary and both mono glyph fills use ink-on-primary.
  expect(app.texts("id:mark-look")[0]).toBe("#09090bff|#09090bff|#09090bff|#ffffffff|#ffffffff");
});

test("ToneSealDot tones, sizes, pulse, ring and status label", async () => {
  const app = await open("./entries/mark.tsx", { colorScheme: "light", width: 900, height: 500 });
  const light: Record<string, string> = {
    neutral: "#4c4c52ff",
    accent: "#09090bff",
    info: "#2563a8ff",
    success: "#1a7e64ff",
    warning: "#b87700ff",
    destructive: "#ce2d32ff",
    danger: "#ce2d32ff",
    ai: "#5b5bd6ff",
  };
  for (const [tone, color] of Object.entries(light)) {
    expect(app.viewStyle(`id:dot-tone-${tone}-dot`)!.backgroundColor).toBe(color);
    expect(app.layout(`id:dot-tone-${tone}`)).toMatchObject({ width: 6, height: 6 });
  }
  expect(app.layout("id:dot-sm")).toMatchObject({ width: 6, height: 6 });
  expect(app.layout("id:dot-md")).toMatchObject({ width: 8, height: 8 });
  expect(app.layout("id:dot-lg")).toMatchObject({ width: 10, height: 10 });
  expect(app.viewStyle("id:dot-sm-dot")!.cornerRadii).toEqual([3, 3, 3, 3]);
  expect(app.viewStyle("id:dot-md-dot")!.cornerRadii).toEqual([4, 4, 4, 4]);
  expect(app.viewStyle("id:dot-lg-dot")!.cornerRadii).toEqual([5, 5, 5, 5]);
  // Custom numeric diameter: 14pt with radius 7.
  expect(app.layout("id:dot-custom")).toMatchObject({ width: 14, height: 14 });
  expect(app.viewStyle("id:dot-custom-dot")!.cornerRadii).toEqual([7, 7, 7, 7]);

  // Pulse ring overlaps the dot at the same origin with 55% opacity and success ink.
  const pulse = app.layout("id:dot-pulse-pulse")!;
  const dot = app.layout("id:dot-pulse-dot")!;
  expect(pulse).toMatchObject({ width: 8, height: 8, x: dot.x, y: dot.y, hidden: false });
  const pulseStyle = app.viewStyle("id:dot-pulse-pulse")!;
  expect(pulseStyle.backgroundColor).toBe("#1a7e64ff");
  expect(Math.round((pulseStyle.opacity ?? 1) * 100)).toBe(55);
  expect(pulseStyle.cornerRadii).toEqual([4, 4, 4, 4]);
  // Ring draws a 2pt surface-coloured cutout shadow.
  const ringStyle = app.viewStyle("id:dot-ring-dot")!;
  expect(ringStyle.backgroundColor).toBe("#ce2d32ff");
  expect(ringStyle.boxShadow?.length).toBe(1);
  expect(ringStyle.boxShadow?.[0]).toMatchObject({ spread: 2, color: "#ffffffff", inset: false });
  // Standalone labels become status nodes; unlabelled dots are decorative.
  const labelled = app.accessibility("id:dot-label")!;
  expect(labelled.role).toBe("status");
  expect(labelled.label).toBe("Degraded");
  expect(app.accessibility("id:dot-a11y")!.role).toBe("status");
  expect(app.accessibility("id:dot-a11y")!.label).toBe("Syncing");
  const plain = app.accessibility("id:dot-sm")!;
  expect(plain.role).toBeUndefined();
  expect(plain.name).toBe("");
});

test("ToneMark live variant/size updates and dark palette", async () => {
  const app = await open("./entries/mark.tsx", { colorScheme: "light", width: 900, height: 500 });
  expect(app.layout("id:mark-live")).toMatchObject({ width: 28, height: 28 });
  expect(app.texts("id:mark-state")[0]).toBe("surface 28");
  await app.press("id:mark-toggle-variant");
  await app.press("id:mark-toggle-size");
  await app.waitUntil(() => app.texts("id:mark-state")[0] === "mono 44", { timeout: 2000 });
  expect(app.layout("id:mark-live")).toMatchObject({ width: 44, height: 44 });
  await app.press("id:mark-toggle-variant");
  await app.waitUntil(() => app.texts("id:mark-state")[0] === "surface 44", { timeout: 2000 });

  const dark = await open("./entries/mark.tsx", { colorScheme: "dark", width: 900, height: 500 });
  expect(dark.texts("id:mark-look")[0]).toBe("#fafafaff|#fafafaff|#fafafaff|#0a0a0bff|#0a0a0bff");
  const darkTones: Record<string, string> = {
    neutral: "#b4b4baff",
    accent: "#fafafaff",
    info: "#1273c4ff",
    success: "#237f66ff",
    warning: "#ffc53dff",
    destructive: "#cb3c41ff",
    ai: "#6262d5ff",
  };
  for (const [tone, color] of Object.entries(darkTones)) {
    expect(dark.viewStyle(`id:dot-tone-${tone}-dot`)!.backgroundColor).toBe(color);
  }
  expect(dark.viewStyle("id:dot-ring-dot")!.boxShadow?.[0]).toMatchObject({ spread: 2, color: "#171719ff" });
});

test("ToneSealDot drops the ping pulse under reduced motion", async () => {
  const app = await open("./entries/mark.tsx", { colorScheme: "light", width: 900, height: 500, reducedMotion: true });
  expect(app.layout("id:dot-pulse")).toMatchObject({ width: 8, height: 8 });
  expect(app.layout("id:dot-pulse-dot")).toMatchObject({ width: 8, height: 8 });
  expect(app.layout("id:dot-pulse-pulse")).toBeNull();
  expect(app.viewStyle("id:dot-pulse-pulse")).toBeNull();
});
