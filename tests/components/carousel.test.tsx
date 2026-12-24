import { expect, open, test } from "nsh/test";

test("ToneCarousel frames slides, arrows, dots and supports controlled, looping, vertical and swipe", async () => {
  const app = await open("./entries/carousel.tsx", { colorScheme: "light", width: 1000, height: 900 });
  await app.waitFor("text:Carousel fixtures", { timeout: 3000 });

  // Region role, name, slides as groups and the control/pagination order.
  const root = app.accessibility("id:c-basic")!;
  expect(root.role).toBe("region");
  expect(root.label).toBe("Featured slides");
  expect(root.children.map((c) => `${c.role}:${c.label}`)).toEqual([
    "group:1 of 4: Design",
    "group:2 of 4: Theme",
    "group:3 of 4: Gallery",
    "group:4 of 4: Tokens",
    "button:Previous slide",
    "group:Choose a slide",
    "button:Next slide",
  ]);

  // Content viewport 320×150; slide and frame fill it; subtle frame tokens + 16pt padding.
  const content = app.layout("id:c-basic-content")!;
  expect(content.width).toBe(320);
  expect(content.height).toBe(150);
  const slide = app.layout("id:c-basic-slide-0")!;
  const frame = app.layout("id:c-basic-slide-0-frame")!;
  expect(slide.width).toBe(320);
  expect(slide.height).toBe(150);
  expect(frame.width).toBe(320);
  expect(frame.height).toBe(150);
  const frameStyle = app.viewStyle("id:c-basic-slide-0-frame")!;
  expect(frameStyle.backgroundColor).toBe("#fafafaff");
  expect(frameStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(frameStyle.borderWidths?.[0]).toBe(1);
  expect(frameStyle.cornerRadii?.[0]).toBe(10);
  expect(app.layout("text:Design tokens")!.x).toBe(frame.x + 1 + 16);
  expect(app.accessibility("id:c-basic-slide-0")!.label).toBe("1 of 4: Design");

  // Touch arrows: 32pt circles, raised paper + strong border + shadowXs; prev disabled at first.
  const prev = app.layout("id:c-basic-prev")!;
  const next = app.layout("id:c-basic-next")!;
  expect(prev.width).toBe(32);
  expect(prev.height).toBe(32);
  expect(prev.x).toBe(content.x);
  expect(next.x + next.width).toBe(content.x + content.width);
  expect(next.y).toBeGreaterThan(content.y + content.height);
  expect(app.viewStyle("id:c-basic-next")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:c-basic-next")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:c-basic-next")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:c-basic-next")!.boxShadow).toBeDefined();
  expect(app.accessibility("id:c-basic-prev")!.label).toBe("Previous slide");
  expect(app.accessibility("id:c-basic-prev")!.disabled).toBe(true);
  expect(app.enabled("id:c-basic-prev")).toBe(false);
  expect(Math.round((app.viewStyle("id:c-basic-prev")!.opacity ?? 1) * 100)).toBe(45);

  // Touch pagination: 28pt hit areas, 20pt+ dots, selected follows the slide.
  const dots = app.accessibility("id:c-basic-dots")!;
  expect(dots.label).toBe("Choose a slide");
  expect(dots.children.map((c) => `${c.role}:${c.label}:${c.selected}`)).toEqual([
    "button:Design:true",
    "button:Theme:false",
    "button:Gallery:false",
    "button:Tokens:false",
  ]);
  const dot = app.layout("id:c-basic-dot-design")!;
  expect(dot.width).toBe(28);
  expect(dot.height).toBe(28);

  // Next advances, reports both callbacks, scrolls and moves selection; Prev returns.
  await app.press("id:c-basic-next");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:1", { timeout: 2000 });
  expect(app.texts("id:c-events")[0]).toBe("basic:1");
  await app.waitUntil(() => app.accessibility("id:c-basic-dot-theme")?.selected === true);
  expect(app.accessibility("id:c-basic-dot-design")!.selected).toBe(false);
  expect(app.enabled("id:c-basic-prev")).toBe(true);
  await app.waitUntil(() => app.layout("id:c-basic-slide-1")!.x < 40, { timeout: 2000 });
  expect(app.layout("id:c-basic-slide-1")!.x).toBe(content.x);
  await app.press("id:c-basic-prev");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:0", { timeout: 2000 });
  expect(app.texts("id:c-events")[0]).toBe("basic:1|basic:0");
  expect(app.enabled("id:c-basic-prev")).toBe(false);

  // Dot jumps: Gallery → index 2; Tokens → last slide where Next is disabled and refuses.
  await app.press("id:c-basic-dot-gallery");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:2", { timeout: 2000 });
  expect(app.accessibility("id:c-basic-dot-gallery")!.selected).toBe(true);
  await app.press("id:c-basic-dot-tokens");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:3", { timeout: 2000 });
  expect(app.accessibility("id:c-basic-next")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:c-basic-next")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:c-basic-next");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Swipe back to Gallery (index 2), then forward again to Tokens (index 3).
  await app.scroll("id:c-basic-slide-3", -280);
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:2", { timeout: 2000 });
  await app.scroll("id:c-basic-slide-2", 280);
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:3", { timeout: 2000 });
  expect(app.texts("id:c-events")[0]).toContain("basic:2|basic:3");

  // Looping wraps both ways and never disables the arrows.
  expect(app.texts("id:c-loop-state")[0]).toBe("loop:2");
  expect(app.enabled("id:c-loop-next")).toBe(true);
  expect(app.enabled("id:c-loop-prev")).toBe(true);
  await app.press("id:c-loop-next");
  await app.waitUntil(() => app.texts("id:c-loop-state")[0] === "loop:0", { timeout: 2000 });
  expect(app.accessibility("id:c-loop-dot-one")!.selected).toBe(true);
  await app.press("id:c-loop-prev");
  await app.waitUntil(() => app.texts("id:c-loop-state")[0] === "loop:2", { timeout: 2000 });
  expect(app.texts("id:c-events")[0]).toContain("loop:0|loop:2");

  // Vertical carousel: 260×150 viewport, slides stacked by 150pt; Next moves down.
  const vContent = app.layout("id:c-vertical-content")!;
  expect(vContent.width).toBe(260);
  expect(vContent.height).toBe(150);
  expect(app.layout("id:c-vertical-slide-1")!.y).toBe(vContent.y + 150);
  expect(app.layout("id:c-vertical-slide-2")!.clipped).toBe(true);
  expect(app.accessibility("id:c-vertical-slide-0")!.label).toBe("1 of 3: Top");
  await app.press("id:c-vertical-next");
  await app.waitUntil(() => app.texts("id:c-vertical-state")[0] === "vertical:1", { timeout: 2000 });
  await app.waitUntil(() => app.layout("id:c-vertical-slide-1")!.y < vContent.y + 40, { timeout: 2000 });
  expect(app.layout("id:c-vertical-slide-1")!.y).toBe(vContent.y);

  // Minimal: no arrows or dots; plain frame has no surface; swipe still works.
  expect(app.shows("id:c-minimal-prev")).toBe(false);
  expect(app.shows("id:c-minimal-next")).toBe(false);
  expect(app.shows("id:c-minimal-dots")).toBe(false);
  const plain = app.viewStyle("id:c-minimal-slide-0-frame")!;
  expect(plain.backgroundColor).toBeUndefined();
  expect(plain.borderWidths).toBeUndefined();
  await app.scroll("id:c-minimal-slide-0", 220);
  await app.waitUntil(() => app.texts("id:c-events")[0]!.includes("minimal:1"), { timeout: 2000 });

  // Controlled: user change updates parent via callbacks; external signal moves the carousel.
  expect(app.texts("id:c-ctl-state")[0]).toBe("ctl:0");
  expect(app.viewStyle("id:c-ctl-slide-0-frame")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:c-ctl-next");
  await app.waitUntil(() => app.texts("id:c-ctl-state")[0] === "ctl:1", { timeout: 2000 });
  expect(app.texts("id:c-events")[0]).toContain("ctl:1");
  expect(app.texts("id:c-events")[0]).toContain("ctlIndex:1");
  await app.press("id:c-ctl-go2");
  await app.waitUntil(() => app.texts("id:c-ctl-state")[0] === "ctl:2", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:c-ctl-dot-c")?.selected === true);
  expect(app.accessibility("id:c-ctl-next")!.disabled).toBe(true);
});

test("ToneCarousel follows dark tokens, pointer metrics and arrow keys", async () => {
  const app = await open("./entries/carousel.tsx", { colorScheme: "dark", width: 1000, height: 900, platform: "linux" });
  await app.waitFor("text:Carousel fixtures", { timeout: 3000 });

  // Pointer metrics: 28pt circles and 20pt pagination hit areas.
  const prev = app.layout("id:c-basic-prev")!;
  expect(prev.width).toBe(28);
  expect(prev.height).toBe(28);
  expect(app.layout("id:c-basic-next")!.width).toBe(28);
  expect(app.viewStyle("id:c-basic-next")!.cornerRadii).toEqual([14, 14, 14, 14]);
  expect(app.layout("id:c-basic-dot-design")!.width).toBe(20);
  expect(app.layout("id:c-basic-dot-design")!.height).toBe(20);

  // Dark tokens: subtle slide, surface slide, arrows and disabled opacity.
  expect(app.viewStyle("id:c-basic-slide-0-frame")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:c-basic-slide-0-frame")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:c-ctl-slide-0-frame")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:c-ctl-slide-0-frame")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:c-basic-next")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:c-basic-next")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:c-basic-next")!.boxShadow).toBeDefined();
  expect(Math.round((app.viewStyle("id:c-basic-prev")!.opacity ?? 1) * 100)).toBe(45);

  // Keyboard: first Tab reaches the scheme button, second the carousel; arrows/Home/End move.
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:1", { timeout: 2000 });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:3", { timeout: 2000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:c-basic-state")[0] === "basic:0", { timeout: 2000 });
  // Left at the first slide stays there (not looping).
  await app.keyboard.press("left");
  await app.wait(120);
  expect(app.texts("id:c-basic-state")[0]).toBe("basic:0");
});

test("ToneCarousel autoPlay advances on its interval, wraps and pauses while hovered", async () => {
  const app = await open("./entries/carousel.tsx", { colorScheme: "light", width: 1000, height: 900, platform: "linux", clock: {} });
  await app.waitFor("text:Carousel fixtures", { timeout: 3000 });
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:2");

  // Starts at the last slide (2): 4000ms advances and wraps to 0; another interval reaches 1.
  await app.clock!.runFor(3900);
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:2");
  await app.clock!.runFor(200);
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:0");
  expect(app.texts("id:c-events")[0]).toContain("auto:0");
  await app.clock!.runFor(4100);
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:1");

  // Pointer over the carousel pauses the timer; leaving resumes a fresh interval.
  await app.hover("id:c-auto-content");
  await app.clock!.runFor(9000);
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:1");
  await app.hover("id:c-scheme");
  await app.clock!.runFor(4100);
  expect(app.texts("id:c-auto-state")[0]).toBe("auto:2");
  expect(app.texts("id:c-events")[0]).toContain("auto:2");
});
