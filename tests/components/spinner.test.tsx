import { expect, open, test } from "nsh/test";

test("ToneSpinner renders sized rings, tones, labels and label layouts", async () => {
  const app = await open("./entries/spinner.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  await app.waitFor("text:Spinner fixtures", { timeout: 3000 });

  // Ring sizes and thicknesses: sm 14/2, md 18/2, lg 24/3, explicit 32/4.
  const mdRing = app.layout("id:spin-labeled-ring")!;
  expect(mdRing.width).toBe(18);
  expect(mdRing.height).toBe(18);
  expect(app.viewStyle("id:spin-labeled-ring")!.borderWidths).toEqual([2, 2, 2, 2]);
  expect(app.layout("id:spin-sm-ring")!.width).toBe(14);
  expect(app.layout("id:spin-sm-ring")!.height).toBe(14);
  expect(app.layout("id:spin-lg-ring")!.width).toBe(24);
  expect(app.viewStyle("id:spin-lg-ring")!.borderWidths).toEqual([3, 3, 3, 3]);
  expect(app.layout("id:spin-num-ring")!.width).toBe(32);
  expect(app.layout("id:spin-num-ring")!.height).toBe(32);
  expect(app.viewStyle("id:spin-num-ring")!.borderWidths).toEqual([4, 4, 4, 4]);

  // Labels: xs/sm/lg font ladder and muted ink.
  expect(app.spanStyle("text:Small").fontSize).toBe(12);
  expect(app.spanStyle("text:Loading… >> nth=0").fontSize).toBe(13);
  expect(app.spanStyle("text:Large").fontSize).toBe(15);
  expect(app.spanStyle("text:Loading… >> nth=0").color).toBe("#505056ff");
  expect(app.spanStyle("text:Loading… >> nth=0").fontWeight).toBe(500);

  // Label end (right) vs bottom (below).
  const labeled = app.layout("id:spin-labeled")!;
  const ring = app.layout("id:spin-labeled-ring")!;
  const label = app.layout("id:spin-labeled-label")!;
  expect(label.x).toBeGreaterThan(ring.x + ring.width);
  expect(Math.abs(label.y + label.height / 2 - (ring.y + ring.height / 2))).toBeLessThan(6);
  expect(labeled.width).toBeGreaterThan(ring.width);
  const stackRing = app.layout("id:spin-bottom-ring")!;
  const stackLabel = app.layout("id:spin-bottom-label")!;
  expect(stackLabel.y).toBeGreaterThan(stackRing.y + stackRing.height);
  expect(app.layout("id:spin-bottom")!.height).toBeGreaterThan(stackRing.height);

  // Accessibility: busy progressbar named by label, override works, plain defaults to Loading.
  const node = app.accessibility("id:spin-labeled")!;
  expect(node.role).toBe("progressbar");
  expect(node.label).toBe("Loading…");
  expect(node.busy).toBe(true);
  expect(app.accessibility("label:Fetching data")!.role).toBe("progressbar");
  expect(app.accessibility("id:spin-plain")!.label).toBe("Loading");

  // Tones resolve to ink/solid tokens (light).
  expect(app.viewStyle("id:spin-success-ring")!.borderColors).toContain("#156f57ff");
  expect(app.viewStyle("id:spin-danger-ring")!.borderColors).toContain("#bf2328ff");
  expect(app.viewStyle("id:spin-ai-ring")!.borderColors).toContain("#524ec2ff");
  expect(app.viewStyle("id:spin-muted-ring")!.borderColors).toContain("#505056ff");
});

test("ToneSpinner recolours rings and labels when the scheme toggles", async () => {
  const app = await open("./entries/spinner.tsx", { colorScheme: "light", width: 900, height: 600, platform: "linux" });
  expect(app.viewStyle("id:spin-labeled-ring")!.borderColors).toContain("#09090bff");
  expect(app.spanStyle("text:Loading… >> nth=0").color).toBe("#505056ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Loading… >> nth=0").color === "#b4b4baff", { timeout: 3000 });
  expect(app.viewStyle("id:spin-labeled-ring")!.borderColors).toContain("#fafafaff");
  expect(app.viewStyle("id:spin-success-ring")!.borderColors).toContain("#1fd8a4ff");
  expect(app.viewStyle("id:spin-danger-ring")!.borderColors).toContain("#ff9592ff");
  expect(app.viewStyle("id:spin-ai-ring")!.borderColors).toContain("#b1a9ffff");
});
