import { expect, open, test } from "nsh/test";

type Frame = { x: number; y: number; width: number; height: number };

function cellFrames(app: Awaited<ReturnType<typeof open>>, rootId: string, width: number, height: number): Frame[] {
  const root = app.layout(`id:${rootId}`)!;
  const out: Frame[] = [];
  const walk = (nodes: any[]) => {
    for (const node of nodes) {
      const f = node.frame as Frame | undefined;
      if (
        node.type === "view" &&
        node.testID !== rootId &&
        f &&
        f.y === root.y &&
        f.height === height &&
        f.width === width &&
        f.x >= root.x &&
        f.x + f.width <= root.x + root.width
      ) {
        out.push(f);
      }
      walk(node.children ?? []);
    }
  };
  walk(app.layoutTree());
  return out.sort((a, b) => a.x - b.x);
}

test("ToneOtpInput renders grouped cells, sizes, label/error/description, masking and disabled state", async () => {
  const app = await open("./entries/otp-input.tsx", { colorScheme: "light", width: 1000, height: 720 });
  await app.waitFor("text:OTP fixtures", { timeout: 3000 });

  const texts = app.texts().join("|");
  for (const s of ["Verification code *", "6-digit code from your authenticator", "Backup code", "4 letters or digits", "PIN", "Confirm code", "Code does not match", "Small", "Large", "Disabled", "Single group", "code: masked:true error:Code does not match"]) {
    expect(texts).toContain(s);
  }

  // Geometry: md cells 40×48, three-cell groups gap 8 inside and 12 between groups.
  const basic = app.layout("id:otp-basic")!;
  expect(basic.height).toBe(48);
  const basicCells = cellFrames(app, "otp-basic", 40, 48);
  expect(basicCells.length).toBe(6);
  expect(basicCells.map((c) => c.x - basic.x)).toEqual([0, 48, 96, 148, 196, 244]);
  const single = app.layout("id:otp-single")!;
  expect(single.height).toBe(48);
  expect(cellFrames(app, "otp-single", 40, 48).map((c) => c.x - single.x)).toEqual([0, 48, 96, 144, 192, 240]);
  // Sizes: sm 34×40 gap 6; lg 48×56 gap 10 inside and 14 between groups.
  expect(app.layout("id:otp-sm")!.height).toBe(40);
  expect(cellFrames(app, "otp-sm", 34, 40).map((c) => c.x - app.layout("id:otp-sm")!.x)).toEqual([0, 40, 80, 120]);
  const lg = app.layout("id:otp-lg")!;
  expect(lg.height).toBe(56);
  expect(cellFrames(app, "otp-lg", 48, 56).map((c) => c.x - lg.x)).toEqual([0, 58, 120, 178]);

  // Cell digit type: 21pt/600 tabular ink; sm 19pt, lg 25pt; dark ink updates live.
  const digit = app.spanStyle("id:otp-single >> text:1");
  expect(digit.fontSize).toBe(21);
  expect(digit.fontWeight).toBe(600);
  expect(digit.lineHeight).toBe(21);
  expect(digit.color).toBe("#09090bff");
  expect(app.spanStyle("id:otp-sm >> text:1").fontSize).toBe(19);
  expect(app.spanStyle("id:otp-lg >> text:1").fontSize).toBe(25);

  // Masked cells show bullets while the field value stays the code; toggling shows digits.
  expect(app.texts("id:otp-masked")).toEqual(["••••"]);
  expect(app.value("id:otp-masked")).toBe("2468");
  await app.press("id:otp-toggle-mask");
  await app.waitUntil(() => app.texts("id:otp-masked")[0] === "2468", { timeout: 2000 });
  expect(app.texts("id:otp-values")[0]).toContain("masked:false");
  await app.press("id:otp-toggle-mask");
  await app.waitUntil(() => app.texts("id:otp-masked")[0] === "••••", { timeout: 2000 });

  // Error row (role alert) replaces the description; clearing restores it; error={true} marks only.
  expect(app.accessibility("id:otp-error-error")!.role).toBe("alert");
  expect(app.texts("id:otp-error-error")).toEqual(["Code does not match"]);
  expect(app.shows("id:otp-error-description")).toBe(false);
  await app.press("id:otp-clear-error");
  await app.waitUntil(() => app.shows("id:otp-error-description"), { timeout: 2000 });
  expect(app.texts("id:otp-error-description")[0]).toBe("Re-enter the new code");
  expect(app.shows("id:otp-error-error")).toBe(false);
  await app.press("id:otp-flag-error");
  await app.waitUntil(() => app.texts("id:otp-values")[0]!.endsWith("error:true"), { timeout: 2000 });
  expect(app.shows("id:otp-error-error")).toBe(false);
  expect(app.shows("id:otp-error-description")).toBe(true);

  // Accessibility names, disabled dimming/refusal.
  const basicNode = app.accessibility("id:otp-basic")!.children[0]!;
  expect(basicNode.name).toBe("Verification code, 6 digits");
  expect(basicNode.disabled).toBe(false);
  expect(app.accessibility("label:Backup code, 4 characters")!.name).toBe("Backup code, 4 characters");
  expect(app.viewStyle("id:otp-disabled")!.opacity).toBe(0.5);
  expect(app.viewStyle("id:otp-basic")!.opacity).toBe(1);
  expect(app.accessibility("label:Disabled code")!.disabled).toBe(true);
  let message = "";
  try {
    await app.type("id:otp-disabled", "9");
  } catch (e) {
    message = String(e);
  }
  expect(message).toContain("not editable");
  expect(app.value("id:otp-disabled")).toBe("1234");

  // Dark scheme updates cell digits live.
  await app.press("id:otp-scheme");
  await app.waitUntil(() => app.spanStyle("id:otp-single >> text:1").color === "#fafafaff", { timeout: 2000 });
});

test("ToneOtpInput owns typing, filtering, backspace, complete, external control, paste, alphanumeric and masking", async () => {
  const app = await open("./entries/otp-input.tsx", { colorScheme: "light", width: 1000, height: 720 });
  await app.waitFor("text:OTP fixtures", { timeout: 3000 });

  // Numeric controlled: digits/full-width accepted, letters dropped; each edit reports.
  await app.type("id:otp-basic", "1a2");
  await app.waitUntil(() => app.value("id:otp-basic") === "12", { timeout: 2000 });
  expect(app.texts("id:otp-basic")).toEqual(["12"]);
  expect(app.texts("id:otp-changes")[0]).toBe("basic:1|basic:12");
  expect(app.texts("id:otp-events")[0]).toBe("basic:focus");
  await app.type("id:otp-basic", "３４");
  await app.waitUntil(() => app.value("id:otp-basic") === "1234", { timeout: 2000 });
  expect(app.texts("id:otp-changes")[0]).toBe("basic:1|basic:12|basic:123|basic:1234");
  expect(app.texts("id:otp-completes")[0]).toBe("none");

  // Backspace removes the last digit; refilling completes once.
  await app.keyboard.press("backspace");
  await app.waitUntil(() => app.value("id:otp-basic") === "123", { timeout: 2000 });
  await app.type("id:otp-basic", "45");
  await app.waitUntil(() => app.value("id:otp-basic") === "12345", { timeout: 2000 });
  expect(app.texts("id:otp-completes")[0]).toBe("none");
  await app.type("id:otp-basic", "6");
  await app.waitUntil(() => app.value("id:otp-basic") === "123456", { timeout: 2000 });
  expect(app.texts("id:otp-completes")[0]).toBe("basic:123456");
  const fullChanges = app.texts("id:otp-changes")[0]!;
  // Typing past the length does nothing.
  await app.type("id:otp-basic", "7");
  expect(app.value("id:otp-basic")).toBe("123456");
  expect(app.texts("id:otp-changes")[0]).toBe(fullChanges);
  expect(app.texts("id:otp-completes")[0]).toBe("basic:123456");

  // App-set value (and clearing) never fires user callbacks.
  await app.press("id:otp-set");
  await app.waitUntil(() => app.value("id:otp-basic") === "999999", { timeout: 2000 });
  expect(app.texts("id:otp-basic")).toEqual(["999999"]);
  expect(app.texts("id:otp-changes")[0]).toBe(fullChanges);
  await app.press("id:otp-clear");
  await app.waitUntil(() => app.value("id:otp-basic") === "", { timeout: 2000 });
  expect(app.texts("id:otp-basic")).toEqual([""]);
  expect(app.texts("id:otp-changes")[0]).toBe(fullChanges);

  // Paste with >= length digits replaces with the first six and completes.
  await app.type("id:otp-basic", "");
  await app.paste("id:otp-basic", { text: "Your code is 123-456" });
  await app.waitUntil(() => app.value("id:otp-basic") === "123456", { timeout: 2000 });
  expect(app.texts("id:otp-basic")).toEqual(["123456"]);
  expect((app.texts("id:otp-changes")[0] ?? "").endsWith("|basic:123456")).toBe(true);
  expect(app.texts("id:otp-completes")[0]).toBe("basic:123456|basic:123456");

  // Alphanumeric: letters upper-cased, length 4; full-width letters become ASCII.
  await app.type("id:otp-alnum", "ab12cd");
  await app.waitUntil(() => app.value("id:otp-alnum") === "AB12", { timeout: 2000 });
  expect(app.texts("id:otp-alnum")).toEqual(["AB12"]);
  expect((app.texts("id:otp-changes")[0] ?? "").endsWith("|alnum:A|alnum:AB|alnum:AB1|alnum:AB12")).toBe(true);
  expect(app.texts("id:otp-completes")[0]).toBe("basic:123456|basic:123456|alnum:AB12");
});

test("ToneOtpInput focus/blur events and Tab leave on desktop", async () => {
  const app = await open("./entries/otp-input.tsx", { colorScheme: "light", width: 1000, height: 720, platform: "linux" });
  await app.waitFor("text:OTP fixtures", { timeout: 3000 });
  await app.type("id:otp-basic", "");
  await app.waitUntil(() => app.texts("id:otp-events")[0] === "basic:focus", { timeout: 2000 });
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:otp-events")[0] === "basic:focus|basic:blur", { timeout: 2000 });
  await app.type("id:otp-basic", "12");
  await app.waitUntil(() => app.texts("id:otp-events")[0] === "basic:focus|basic:blur|basic:focus", { timeout: 2000 });
  expect(app.value("id:otp-basic")).toBe("12");
});
