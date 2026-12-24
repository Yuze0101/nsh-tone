import { expect, open, test } from "nsh/test";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

test("ToneMotionRoot renders no wrapper and normalizes inherited tiers", async () => {
  const app = await open("./entries/motion-root.tsx", { colorScheme: "light", width: 900, height: 700 });
  // Transparent boundary: children flow in place, 10pt gaps preserved.
  const before = app.layout("id:motion-before")!;
  const inside = app.layout("id:motion-inside")!;
  const after = app.layout("id:motion-after")!;
  expect(before.x).toBe(20);
  expect(inside.x).toBe(before.x + before.width + 10);
  expect(inside.y).toBe(before.y);
  expect(after.x).toBe(inside.x + inside.width + 10);
  expect(after.y).toBe(before.y);
  // Multiple children pass straight through.
  expect(app.texts("id:motion-plain")[0]).toBe("plain child");
  expect(app.texts("id:motion-plain-2")[0]).toBe("second child");
  // A reduced root resolves 120ms ease-out; the alias restores full (200ms requested,
  // default 160ms opacity style).
  expect(app.texts("id:probe-default-state")[0]).toBe(
    `mode=reduced state=reduced reduced=true instant=false sys=false dur=120 ease=${EASE_OUT} style=120`
  );
  expect(app.texts("id:probe-alias-state")[0]).toBe(
    `mode=full state=full reduced=false instant=false sys=false dur=200 ease=${EASE_OUT} style=160`
  );
});

test("ToneMotionRoot live motion tier switches full → reduced → instant → full", async () => {
  const app = await open("./entries/motion-root.tsx", { colorScheme: "light", width: 900, height: 700 });
  expect(app.texts("id:motion-mode-readout")[0]).toBe("requested=full");
  expect(app.texts("id:probe-live-state")[0]).toBe(
    `mode=full state=full reduced=false instant=false sys=false dur=200 ease=${EASE_OUT} style=160`
  );
  await app.press("id:motion-mode-reduced");
  await app.waitUntil(() => app.texts("id:motion-mode-readout")[0] === "requested=reduced", { timeout: 2000 });
  expect(app.texts("id:probe-live-state")[0]).toBe(
    `mode=reduced state=reduced reduced=true instant=false sys=false dur=120 ease=${EASE_OUT} style=120`
  );
  await app.press("id:motion-mode-instant");
  await app.waitUntil(() => app.texts("id:motion-mode-readout")[0] === "requested=instant", { timeout: 2000 });
  expect(app.texts("id:probe-live-state")[0]).toBe(
    "mode=instant state=instant reduced=true instant=true sys=false dur=0 ease=linear style=0"
  );
  await app.press("id:motion-mode-full");
  await app.waitUntil(() => app.texts("id:motion-mode-readout")[0] === "requested=full", { timeout: 2000 });
  expect(app.texts("id:probe-live-state")[0]).toContain("mode=full state=full reduced=false instant=false sys=false dur=200");
});

test("ToneMotionRoot nesting overrides and inherits the nearest ToneThemeScope", async () => {
  const app = await open("./entries/motion-root.tsx", { colorScheme: "light", width: 900, height: 700 });
  expect(app.texts("id:probe-outer-state")[0]).toContain("mode=reduced state=reduced reduced=true instant=false");
  expect(app.texts("id:probe-outer-state")[0]).toContain("dur=120");
  // An inner root can opt back into full motion inside a reduced boundary.
  expect(app.texts("id:probe-inner-state")[0]).toBe(
    `mode=full state=full reduced=false instant=false sys=false dur=200 ease=${EASE_OUT} style=160`
  );
  // An inner instant root wins; duration 0 linear.
  expect(app.texts("id:probe-inner-instant-state")[0]).toBe(
    "mode=instant state=instant reduced=true instant=true sys=false dur=0 ease=linear style=0"
  );
  // With no motion prop, the surrounding ToneThemeScope's instant tier inherits.
  expect(app.texts("id:probe-scope-state")[0]).toBe(
    "mode=instant state=instant reduced=true instant=true sys=false dur=0 ease=linear style=0"
  );
});

test("ToneMotionRoot narrows full to reduced under system reduced motion while instant wins", async () => {
  const app = await open("./entries/motion-root.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    reducedMotion: true,
  });
  // Full and reduced both resolve to the calm 120ms tier with systemReduce reported.
  expect(app.texts("id:probe-alias-state")[0]).toBe(
    `mode=reduced state=reduced reduced=true instant=false sys=true dur=120 ease=${EASE_OUT} style=120`
  );
  expect(app.texts("id:probe-inner-state")[0]).toBe(
    `mode=reduced state=reduced reduced=true instant=false sys=true dur=120 ease=${EASE_OUT} style=120`
  );
  expect(app.texts("id:probe-live-state")[0]).toBe(
    `mode=reduced state=reduced reduced=true instant=false sys=true dur=120 ease=${EASE_OUT} style=120`
  );
  // Explicit instant stays a 0ms linear cut even when the OS asks for reduced motion.
  expect(app.texts("id:probe-inner-instant-state")[0]).toBe(
    "mode=instant state=instant reduced=true instant=true sys=true dur=0 ease=linear style=0"
  );
  expect(app.texts("id:probe-scope-state")[0]).toBe(
    "mode=instant state=instant reduced=true instant=true sys=true dur=0 ease=linear style=0"
  );
});
