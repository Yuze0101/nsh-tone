import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light", width = 840, height = 900) {
  const app = await open("./entries/mobile-nav-stack.tsx", { colorScheme, width, height, platform: "linux" });
  await app.waitFor("text:Mobile nav stack fixtures", { timeout: 5000 });
  await app.wait(200);
  return app;
}

test("ToneMobileNavStack maps a controlled stack onto NSH NavStack/NavPage", async () => {
  const app = await boot();
  // Root container fills the bounded 340×360 frame inside its 1pt border; tone-bg surface.
  const frame = app.layout("id:mnav-frame")!;
  expect(frame.width).toBe(340);
  expect(frame.height).toBe(360);
  const root = app.layout("id:mnav")!;
  expect(root.width).toBe(338);
  expect(root.height).toBe(358);
  expect(root.x).toBe(frame.x + 1);
  expect(app.viewStyle("id:mnav")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:mnav-body-root")!.backgroundColor).toBe("#ffffffff");
  expect(app.accessibility("id:mnav")!.label).toBe("Mobile navigation stack");
  // Only the top page shows; the root page content and title label are visible.
  expect(app.shows("id:mnav-root-content")).toBe(true);
  expect(app.shows("id:mnav-detail-content")).toBe(false);
  expect(app.shows("id:mnav-checkout-content")).toBe(false);
  expect(app.texts().join("|")).toContain("Explore|City Walk Routes · 12");
  const rootBody = app.accessibility("id:mnav-body-root")!;
  expect(rootBody.label).toBe("Explore");
  // Push detail from the page: the pushed page fills the stack, is elevated, and the root hides.
  await app.press("id:mnav-push-detail");
  await app.waitFor("id:mnav-detail-content", { timeout: 3000 });
  expect(app.shows("id:mnav-root-content")).toBe(false);
  expect(app.texts("id:mnav-log")[0]).toBe("push:detail · pops 0");
  const detail = app.layout("id:mnav-page-detail")!;
  expect(detail.width).toBe(338);
  expect(detail.height).toBe(358);
  const detailStyle = app.viewStyle("id:mnav-page-detail")!;
  expect(detailStyle.backgroundColor).toBe("#ffffffff");
  expect(detailStyle.boxShadow?.length).toBe(2);
  expect(app.accessibility("id:mnav-body-detail")!.label).toBe("Route Detail");
  // Push checkout: the detail hides, checkout is elevated.
  await app.press("id:mnav-push-checkout");
  await app.waitFor("id:mnav-checkout-content", { timeout: 3000 });
  expect(app.shows("id:mnav-detail-content")).toBe(false);
  expect(app.texts("id:mnav-log")[0]).toBe("push:checkout · pops 0");
  expect(app.viewStyle("id:mnav-page-checkout")!.boxShadow?.length).toBe(2);
  // Programmatic stack shrink (parent sets depth): NSH syncs routes, onPop is not called.
  await app.press("id:mnav-pop-to-detail");
  await app.waitUntil(() => app.shows("id:mnav-detail-content"), { timeout: 3000 });
  expect(app.shows("id:mnav-checkout-content")).toBe(false);
  expect(app.texts("id:mnav-log")[0]).toBe("program:detail · pops 0");
  // Native back (app.back) pops the top page and reports through onPop; parent updates stack.
  await app.back();
  await app.waitUntil(() => app.shows("id:mnav-root-content"), { timeout: 3000 });
  expect(app.shows("id:mnav-detail-content")).toBe(false);
  expect(app.texts("id:mnav-log")[0]).toBe("pop:2->1 · pops 1");
  // Controlled external push/root changes sync the stack without onPop; programmatic root jump too.
  await app.press("id:mnav-ext-push");
  await app.waitUntil(() => app.shows("id:mnav-detail-content"), { timeout: 3000 });
  expect(app.texts("id:mnav-log")[0]).toBe("ext:detail · pops 1");
  await app.press("id:mnav-ext-root");
  await app.waitUntil(() => app.shows("id:mnav-root-content"), { timeout: 3000 });
  expect(app.texts("id:mnav-log")[0]).toBe("ext:root · pops 1");
  await app.press("id:mnav-ext-push");
  await app.waitUntil(() => app.shows("id:mnav-detail-content"), { timeout: 3000 });
  await app.press("id:mnav-pop-to-root");
  await app.waitUntil(() => app.shows("id:mnav-root-content"), { timeout: 3000 });
  expect(app.texts("id:mnav-log")[0]).toBe("program:root · pops 1");
  // Locale toggles the root label reactively.
  await app.press("id:mnav-toggle-locale");
  await app.waitUntil(() => app.accessibility("id:mnav")?.label === "移动端导航栈", { timeout: 3000 });
  await app.press("id:mnav-toggle-locale");
  await app.waitUntil(() => app.accessibility("id:mnav")?.label === "Mobile navigation stack", { timeout: 3000 });
  // Dark scheme flips the root, stack and page surfaces live.
  await app.press("id:mnav-push-detail");
  await app.waitFor("id:mnav-detail-content", { timeout: 3000 });
  await app.press("id:mnav-toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:mnav")?.backgroundColor === "#0a0a0bff", { timeout: 3000 });
  expect(app.viewStyle("id:mnav-page-detail")!.backgroundColor).toBe("#0a0a0bff");
  expect(app.viewStyle("id:mnav-body-detail")!.backgroundColor).toBe("#0a0a0bff");
  await app.press("id:mnav-toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:mnav")?.backgroundColor === "#ffffffff", { timeout: 3000 });
});

test("ToneMobileNavStack handles edgeSwipeBack=false, missing onPop and contained/empty/locale variants", async () => {
  // edgeSwipeBack=false disables only the swipe gesture; native back still pops and reports onPop.
  const edge = await open("./entries/mobile-nav-stack-edge.tsx", { colorScheme: "light", width: 520, height: 400, platform: "linux" });
  await edge.waitFor("text:Edge detail", { timeout: 3000 });
  expect(edge.shows("id:edge-detail")).toBe(true);
  expect(edge.shows("id:edge-root")).toBe(false);
  expect(edge.layout("id:edge-stack")!.width).toBe(300);
  await edge.back();
  await edge.waitUntil(() => edge.shows("id:edge-root"), { timeout: 3000 });
  expect(edge.shows("id:edge-detail")).toBe(false);
  expect(edge.texts("id:edge-log")[0]).toBe("pop");
  // Without onPop, native back still pops the controlled internal routes.
  const nopop = await open("./entries/mobile-nav-stack-nopop.tsx", { colorScheme: "light", width: 520, height: 400, platform: "linux" });
  await nopop.waitFor("text:No-pop fixture", { timeout: 3000 });
  expect(nopop.shows("id:nopop-detail")).toBe(true);
  expect(nopop.accessibility("id:nopop")!.label).toBe("Mobile navigation stack");
  await nopop.back();
  await nopop.waitUntil(() => nopop.shows("id:nopop-root"), { timeout: 3000 });
  expect(nopop.shows("id:nopop-detail")).toBe(false);
  // Variants: empty stack renders the labelled root only; zh label; contained=false takes the window height.
  const variants = await open("./entries/mobile-nav-stack-variants.tsx", { colorScheme: "light", width: 520, height: 800, platform: "linux" });
  await variants.waitFor("text:Mobile nav variants", { timeout: 3000 });
  const empty = variants.layout("id:variant-empty")!;
  expect(empty.width).toBe(300);
  expect(empty.height).toBe(80);
  expect(variants.accessibility("id:variant-empty")!.label).toBe("Mobile navigation stack");
  expect(variants.shows("id:variant-single-content")).toBe(true);
  expect(variants.accessibility("id:variant-zh")!.label).toBe("移动端导航栈");
  const full = variants.layout("id:variant-full")!;
  expect(full.width).toBe(300);
  expect(full.height).toBe(800);
  expect(full.clipped).toBe(true);
});
