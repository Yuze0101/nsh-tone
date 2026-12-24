import { expect, open, test } from "nsh/test";

test("ToneSkeleton renders text lines and shapes with muted blocks and radii", async () => {
  const app = await open("./entries/skeleton.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  await app.waitFor("text:Skeleton fixtures", { timeout: 3000 });

  // Single text line: fills the row, 12pt high, 6pt radius, muted background.
  const text = app.viewStyle("id:skel-text")!;
  expect(text.backgroundColor).toBe("#09090b0b");
  expect(text.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:skel-text")!.height).toBe(12);

  // Three lines: 3×12 + 2×8 = 52; first two full width, last 60% (180 of 300).
  expect(app.layout("id:skel-lines")!.height).toBe(52);
  const linesRoot = app.layout("id:skel-lines")!;
  expect(Math.round(app.layout("id:skel-lines-line-0")!.width)).toBe(Math.round(linesRoot.width));
  expect(Math.round(app.layout("id:skel-lines-line-1")!.width)).toBe(Math.round(linesRoot.width));
  expect(Math.round(app.layout("id:skel-lines-line-2")!.width)).toBe(180);
  expect(app.viewStyle("id:skel-lines-line-2")!.cornerRadii).toEqual([6, 6, 6, 6]);

  // Custom line height/gap: 4×10 + 3×6 = 58; lines 0 clamps to one.
  expect(app.layout("id:skel-custom")!.height).toBe(58);
  expect(app.layout("id:skel-custom-line-3")!.width).toBe(144);
  expect(app.layout("id:skel-lines-min")!.height).toBe(12);
  expect(app.shows("id:skel-lines-min-line-0")).toBe(false);

  // Shapes: rect default 48 tall/6 radius, rounded 10 radius, circle 40/20, circle size 24/12, pill 9999.
  expect(app.layout("id:skel-rect")!.width).toBe(180);
  expect(app.layout("id:skel-rect")!.height).toBe(48);
  expect(app.viewStyle("id:skel-rect")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:skel-rounded")!.height).toBe(32);
  expect(app.viewStyle("id:skel-rounded")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:skel-circle")!.width).toBe(40);
  expect(app.layout("id:skel-circle")!.height).toBe(40);
  expect(app.viewStyle("id:skel-circle")!.cornerRadii).toEqual([20, 20, 20, 20]);
  expect(app.layout("id:skel-circle-sm")!.width).toBe(24);
  expect(app.layout("id:skel-circle-sm")!.height).toBe(24);
  expect(app.viewStyle("id:skel-circle-sm")!.cornerRadii).toEqual([12, 12, 12, 12]);
  expect(app.viewStyle("id:skel-pill")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);

  // Lines clamp to 12 at most with custom line height/gap: 12×8 + 11×4 = 140.
  expect(app.layout("id:skel-static")!.height).toBe(140);
  expect(app.shows("id:skel-static-line-11")).toBe(true);
  expect(app.shows("id:skel-static-line-12")).toBe(false);

  // Decorative by default; a label exposes a busy progressbar group.
  const decorative = app.accessibility("id:skel-text")!;
  expect(decorative.role).toBeUndefined();
  expect(decorative.busy).toBe(false);
  expect(decorative.label).toBeUndefined();
  const a11y = app.accessibility("id:skel-a11y")!;
  expect(a11y.role).toBe("progressbar");
  expect(a11y.label).toBe("Loading inbox");
  expect(a11y.busy).toBe(true);
});

test("ToneSkeleton recolours blocks when the scheme toggles", async () => {
  const app = await open("./entries/skeleton.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  expect(app.viewStyle("id:skel-text")!.backgroundColor).toBe("#09090b0b");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:skel-text")!.backgroundColor === "#ffffff13", { timeout: 3000 });
  expect(app.viewStyle("id:skel-circle")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:skel-custom-line-0")!.backgroundColor).toBe("#ffffff13");
});
