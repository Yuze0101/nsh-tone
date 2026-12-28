/**
 * W-17 platform acceptance: run on every NSH target that is installed on the
 * machine — headless (default iOS/phone fixture), TUI, web, Linux (GTK) and
 * GPUI:
 *
 *   cd tests/platform-check
 *   nsh test                       # headless fixture (ios/phone)
 *   nsh test --target tui          # terminal cells
 *   nsh test --target web          # headless Chrome
 *   nsh test --target linux        # GTK window
 *   nsh test --target gpui         # GPUI window
 *
 * `scripts/platform-matrix.mjs` drives all of them and prints the matrix.
 * The fixture (`App.tsx`) reads the platform as the app sees it — a test file
 * itself always reads the harness's default `ios/phone`, so the expectations
 * here branch on the strings the app reports.
 */
import { expect, open, test } from "nsh/test";

const LIGHT = {
  popover: "#ffffffff",
  border: "#e8e8ebff",
  borderStrong: "#3f3f44ff",
  bar: "#ffffffff",
  rail: "#09090b11",
  barShadow: "#09090b0a",
  elevated: "#ffffffff",
  nestedBorder: "#09090b14",
  mediaBg: "#ffffffa8",
  mediaBorder: "#09090b24",
};
const DARK = {
  popover: "#1d1d20ff",
  border: "#262629ff",
  borderStrong: "#3f3f44ff",
  bar: "#0a0a0bff",
  rail: "#ffffff14",
  barShadow: "#ffffff0f",
  elevated: "#222225ff",
  nestedBorder: "#ffffff24",
  mediaBg: "#121214a3",
  mediaBorder: "#ffffff38",
};

function readPlatform(app: any) {
  const [name, os, idiom, desktop, catalyst] = app.texts("id:pk-platform")[0]!.split("|");
  const [backdrop, slices] = app.texts("id:pk-backdrop")[0]!.split("|").map((v: string) => v === "true");
  return { name, os, idiom, desktop: desktop === "true", catalyst: catalyst === "true", backdrop, slices };
}

test("platform traits: reported platform, backdrop support, progressive-blur mode", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 720, height: 520 });
  await app.waitFor("id:pk-platform", { timeout: 5000 });
  await app.wait(150);
  const p = readPlatform(app);

  // The look layer's rule: Linux, terminals and GPUI draw no backdrop; phone,
  // tablet and desktop web do.
  const expectedBackdrop = !(p.idiom === "terminal" || p.os === "linux");
  expect(p.backdrop).toBe(expectedBackdrop);
  expect(p.slices).toBe(expectedBackdrop);

  // Known hosts, as probed on this machine (nsh 0.11.0):
  if (p.os === "web") {
    expect(p).toMatchObject({ name: "web", os: "web", idiom: "desktop", desktop: true, backdrop: true });
    expect(app.texts("id:pk-locale")[0]).toBeTruthy();
  } else if (p.idiom === "terminal") {
    // TUI reports the machine's OS in the terminal idiom.
    expect(p).toMatchObject({ os: "linux", idiom: "terminal", desktop: true, backdrop: false, slices: false });
  } else if (p.os === "linux") {
    // Linux GTK and the GPUI host both report the Linux desktop; the app-side
    // check still degrades glass because backdrops are not drawn.
    expect(p).toMatchObject({ os: "linux", idiom: "desktop", desktop: true, backdrop: false });
  } else if (p.os === "macos" || p.os === "windows") {
    expect(p).toMatchObject({ idiom: "desktop", desktop: true, backdrop: true });
  } else {
    // Headless default fixture: iOS phone.
    expect(p).toMatchObject({ name: "ios", os: "ios", idiom: "phone", desktop: false, backdrop: true });
  }
  console.log(
    "PLATFORM_MATRIX " +
      JSON.stringify({
        name: p.name,
        os: p.os,
        idiom: p.idiom,
        desktop: p.desktop,
        backdrop: p.backdrop,
        slices: p.slices,
        sliceShown: app.shows("id:pk-blur-slice-0"),
        iconShown: app.shows("id:pk-icon"),
        buttonLabel: app.accessibility("id:pk-btn-icon")?.label,
        checkboxText: app.texts("id:pk-checkbox").join(" "),
        selectText: app.texts("id:pk-select").join(" "),
      })
  );
});

test("light surfaces: solid paper on every platform, frosted media only where a backdrop draws", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 720, height: 520, locale: "en-US" });
  await app.waitFor("id:pk-platform", { timeout: 5000 });
  await app.wait(150);
  const p = readPlatform(app);
  const terminal = p.idiom === "terminal";

  // Solid paper on every platform: floating, bar, pillActive, nested, ToneGlass,
  // ToneGlassPill and ToneFloatingBar never emit a backdrop blur.
  const floating = app.viewStyle("id:pk-floating")!;
  expect(floating.backgroundColor).toBe(LIGHT.popover);
  expect(floating.boxShadow?.length).toBe(2);
  const bar = app.viewStyle("id:pk-bar")!;
  expect(bar.backgroundColor).toBe(LIGHT.bar);
  expect(bar.boxShadow?.length).toBe(1);
  expect(bar.boxShadow![0]!.color).toBe(LIGHT.barShadow);
  const pillActive = app.viewStyle("id:pk-pill-active")!;
  expect(pillActive.backgroundColor).toBe(LIGHT.elevated);
  expect(pillActive.boxShadow?.length).toBe(1);
  const nested = app.viewStyle("id:pk-nested")!;
  expect(nested.backgroundColor).toBe(LIGHT.elevated);
  expect(nested.boxShadow?.length).toBe(1);

  if (!terminal) {
    expect(floating.borderColors?.[0]).toBe(LIGHT.border);
    expect(bar.borderColors?.[0]).toBe(LIGHT.rail);
    expect(pillActive.borderColors?.[0]).toBe(LIGHT.border);
    expect(nested.borderColors?.[0]).toBe(LIGHT.nestedBorder);
  }

  // Media glass (and the glassLook media path): frosted only on backdrop hosts.
  const media = app.viewStyle("id:pk-media")!;
  const glassMedia = app.viewStyle("id:pk-glass-media")!;
  if (p.backdrop) {
    expect(media.backgroundColor).toBe(LIGHT.mediaBg);
    expect(glassMedia.backgroundColor).toBe(LIGHT.mediaBg);
    if (!terminal) {
      expect(media.borderColors?.[0]).toBe(LIGHT.mediaBorder);
      expect(glassMedia.borderColors?.[0]).toBe(LIGHT.mediaBorder);
    }
  } else {
    // Opaque popover paper fallback (Tone's @supports fallback), no blur.
    expect(media.backgroundColor).toBe(LIGHT.popover);
    expect(glassMedia.backgroundColor).toBe(LIGHT.popover);
    if (!terminal) {
      expect(media.borderColors?.[0]).toBe(LIGHT.border);
      expect(glassMedia.borderColors?.[0]).toBe(LIGHT.border);
    }
  }
  expect(media.boxShadow?.length).toBe(2);
  expect(glassMedia.boxShadow?.length).toBe(2);

  // Progressive blur: four backdrop slices only where backdrops draw; the
  // wash fallback renders no slice children elsewhere.
  expect(app.shows("id:pk-blur-slice-0")).toBe(p.backdrop);
  expect(app.shows("id:pk-blur-slice-3")).toBe(p.backdrop);

  // Composite components follow the same solid paper.
  const glass = app.viewStyle("id:pk-glass")!;
  expect(glass.backgroundColor).toBe(LIGHT.popover);
  expect(glass.boxShadow?.length).toBe(2);
  expect(glass.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.texts("id:pk-glass-text")).toContain("Glass text");
  const gpill = app.viewStyle("id:pk-gpill")!;
  expect(gpill.backgroundColor).toBe(LIGHT.popover);
  expect(gpill.boxShadow?.length).toBe(2);
  const fbar = app.viewStyle("id:pk-fbar")!;
  expect(fbar.backgroundColor).toBe(LIGHT.popover);
  expect(fbar.boxShadow?.length).toBe(2);
  expect(app.texts("id:pk-fbar")).toContain("2selected");
  if (!terminal) {
    expect(glass.borderColors?.[0]).toBe(LIGHT.border);
    expect(gpill.borderColors?.[0]).toBe(LIGHT.border);
    expect(fbar.borderColors?.[0]).toBe(LIGHT.border);
    expect(app.viewStyle("id:pk-card")!.backgroundColor).toBe(LIGHT.popover);
    expect(app.viewStyle("id:pk-card")!.borderColors?.[0]).toBe(LIGHT.border);
    expect(app.viewStyle("id:pk-card")!.cornerRadii).toEqual([16, 16, 16, 16]);
  }
  console.log(
    "PLATFORM_MATRIX_SURFACE " +
      JSON.stringify({
        backdrop: p.backdrop,
        floating: floating.backgroundColor,
        media: media.backgroundColor,
        bar: bar.backgroundColor,
      })
  );
});

test("dark surfaces: solid dark paper and media fallback follow the palette", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 720, height: 520, locale: "en-US" });
  await app.waitFor("id:pk-platform", { timeout: 5000 });
  await app.wait(150);
  const p = readPlatform(app);
  const terminal = p.idiom === "terminal";
  expect(app.texts("id:pk-scheme")[0]).toBe("dark");

  const floating = app.viewStyle("id:pk-floating")!;
  expect(floating.backgroundColor).toBe(DARK.popover);
  expect(floating.boxShadow?.length).toBe(2);
  const bar = app.viewStyle("id:pk-bar")!;
  expect(bar.backgroundColor).toBe(DARK.bar);
  expect(bar.boxShadow?.[0]?.color).toBe(DARK.barShadow);
  const pillActive = app.viewStyle("id:pk-pill-active")!;
  expect(pillActive.backgroundColor).toBe(DARK.elevated);
  const nested = app.viewStyle("id:pk-nested")!;
  expect(nested.backgroundColor).toBe(DARK.elevated);
  if (!terminal) {
    expect(floating.borderColors?.[0]).toBe(DARK.borderStrong);
    expect(bar.borderColors?.[0]).toBe(DARK.rail);
    expect(pillActive.borderColors?.[0]).toBe(DARK.borderStrong);
    expect(nested.borderColors?.[0]).toBe(DARK.nestedBorder);
  }

  const media = app.viewStyle("id:pk-media")!;
  const glassMedia = app.viewStyle("id:pk-glass-media")!;
  if (p.backdrop) {
    expect(media.backgroundColor).toBe(DARK.mediaBg);
    expect(glassMedia.backgroundColor).toBe(DARK.mediaBg);
    if (!terminal) {
      expect(media.borderColors?.[0]).toBe(DARK.mediaBorder);
      expect(glassMedia.borderColors?.[0]).toBe(DARK.mediaBorder);
    }
  } else {
    expect(media.backgroundColor).toBe(DARK.popover);
    expect(glassMedia.backgroundColor).toBe(DARK.popover);
    if (!terminal) {
      expect(media.borderColors?.[0]).toBe(DARK.border);
      expect(glassMedia.borderColors?.[0]).toBe(DARK.border);
    }
  }
  expect(app.viewStyle("id:pk-glass")!.backgroundColor).toBe(DARK.popover);
  if (!terminal) {
    expect(app.viewStyle("id:pk-glass")!.borderColors?.[0]).toBe(DARK.borderStrong);
    expect(app.viewStyle("id:pk-gpill")!.borderColors?.[0]).toBe(DARK.borderStrong);
    expect(app.viewStyle("id:pk-fbar")!.borderColors?.[0]).toBe(DARK.borderStrong);
  }
});

test("controls keep semantics on every host: icon-only label, native forms, select value", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 720, height: 520, locale: "en-US" });
  await app.waitFor("id:pk-platform", { timeout: 5000 });
  await app.wait(150);
  const p = readPlatform(app);
  const terminal = p.idiom === "terminal";

  // Icon-only ToneButton: the canvas icon draws on graphical hosts and takes
  // no cells in a terminal (cells are 8×16pt; icon canvases under 48pt are
  // removed), but the accessible name is always there.
  const iconButton = app.accessibility("id:pk-btn-icon")!;
  expect(iconButton).toMatchObject({ role: "button", label: "Check it", name: "Check it" });
  expect(app.texts("id:pk-btn-icon")).toEqual([""]);
  expect(app.viewStyle("id:pk-btn-icon")!.backgroundColor).toBe("#09090bff");
  expect(app.shows("id:pk-icon")).toBe(!terminal);
  const labelButton = app.accessibility("id:pk-btn-label")!;
  expect(labelButton).toMatchObject({ role: "button", label: "Save" });
  expect(app.texts("id:pk-btn-label")).toContain("Save");

  // Native form controls: text label on graphical hosts; the terminal draws
  // the bracketed check glyphs from nsh/base and keeps the same semantics.
  const checkbox = app.accessibility("id:pk-checkbox")!;
  expect(checkbox).toMatchObject({ role: "checkbox", label: "Remember", checked: "true" });
  const checkboxText = app.texts("id:pk-checkbox").join(" ");
  expect(checkboxText).toContain("Remember");
  const switchA11y = app.accessibility("id:pk-switch")!;
  expect(switchA11y).toMatchObject({ role: "switch", label: "Enabled", checked: "true" });
  expect(app.texts("id:pk-switch").join(" ")).toContain("Enabled");
  if (terminal) {
    expect(checkboxText).toContain("[");
    expect(checkboxText).toContain("✓");
  }

  // ToneSelect shows the selected option's label; the terminal appends its
  // dropdown caret ▾ to the trigger text.
  const selectText = app.texts("id:pk-select").join(" ");
  expect(selectText).toContain("Pro");
  if (terminal) expect(selectText).toContain("▾");
  expect(app.accessibility("id:pk-select")).not.toBeNull();

  // Real hosts draw screenshots: PNG on graphical targets, cell JSON on TUI.
  let shot: Uint8Array | null = null;
  try {
    shot = await app.screenshot();
  } catch {
    shot = null; // headless fixture: no real platform to draw
  }
  if (shot) {
    if (terminal) {
      expect(shot[0]).toBe(0x7b); // UTF-8 JSON of the cell grid
      const cells = JSON.parse(new TextDecoder().decode(shot)) as { format: string; width: number; height: number };
      expect(cells.format).toBe("nsh-tui-cells");
      expect(cells.width).toBeGreaterThan(0);
    } else {
      expect(Array.from(shot.subarray(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]); // PNG
    }
  }
  console.log("PLATFORM_MATRIX_A11Y " + JSON.stringify({ iconShown: app.shows("id:pk-icon"), shot: shot ? shot.length : 0 }));
});
