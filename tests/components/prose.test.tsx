import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light", width = 800, height = 6400) {
  const app = await open("./entries/prose.tsx", { colorScheme, width, height, platform: "linux" });
  await app.waitFor("text:Prose fixtures", { timeout: 5000 });
  await app.wait(200);
  return app;
}

const approx = (actual: number, expected: number, tol = 1.5) => {
  expect(Math.abs(actual - expected)).toBeLessThan(tol);
};

test("ToneProse maps Tone prose typography and measure onto TextView parts", async () => {
  const app = await boot();
  // Measure: 65ch approximated at 0.55em of the body size (15 → 536); measure=false is full width.
  approx(app.layout("id:prose-main")!.width, 536.25);
  expect(app.layout("id:prose-off")!.width).toBe(720);
  approx(app.layout("id:prose-sm")!.width, 500.5);
  approx(app.layout("id:prose-lg")!.width, 607.75);
  // Body paragraph: 15pt / 1.75 leading (26.25), ink, sans family, regular weight.
  const body = app.spanStyle("id:prose-main >> text:Ship")!;
  expect(body.fontSize).toBe(15);
  expect(body.lineHeight).toBeCloseTo(26.25, 2);
  expect(body.fontWeight).toBe(400);
  expect(body.color).toBe("#09090bff");
  expect(body.letterSpacing).toBe(0);
  expect(body.fontFamily).toContain("Tone Sans");
  // Heading scale H1..H6: display family, semibold, leading ratios and tracking.
  const h1 = app.spanStyle("id:prose-main >> text:Release notes")!;
  expect(h1.fontSize).toBe(25);
  expect(h1.fontWeight).toBe(600);
  expect(h1.lineHeight).toBeCloseTo(30.5, 2);
  expect(h1.letterSpacing).toBeCloseTo(-0.7, 2);
  expect(h1.color).toBe("#09090bff");
  expect(h1.fontFamily).toContain("Tone Display");
  const h2 = app.spanStyle("id:prose-main >> text:Highlights")!;
  expect(h2.fontSize).toBe(21);
  expect(h2.lineHeight).toBeCloseTo(25.62, 2);
  expect(h2.letterSpacing).toBeCloseTo(-0.38, 2);
  const h2View = app.viewStyle("id:prose-main >> text:Highlights")!;
  expect(h2View.borderWidths).toEqual([0, 0, 1, 0]);
  expect(h2View.borderColors?.[2]).toBe("#09090b0e");
  const h3 = app.spanStyle("id:prose-main >> text:Details")!;
  expect(h3.fontSize).toBe(17);
  expect(h3.lineHeight).toBeCloseTo(23.46, 2);
  expect(h3.letterSpacing).toBeCloseTo(-0.31, 2);
  const h4 = app.spanStyle("id:prose-main >> text:Level four")!;
  expect(h4.fontSize).toBe(15);
  expect(h4.lineHeight).toBeCloseTo(20.7, 2);
  expect(h4.letterSpacing).toBe(0);
  const h5 = app.spanStyle("id:prose-main >> text:Level five")!;
  expect(h5.fontSize).toBe(14);
  expect(h5.color).toBe("#323236ff");
  const h6 = app.spanStyle("id:prose-main >> text:Level six")!;
  expect(h6.fontSize).toBe(13);
  expect(h6.color).toBe("#4c4c52ff");
  // Inline spans: strong semibold ink, emphasis italic, inline code mono on muted fill, link underlined accent ink, strikethrough.
  const strong = app.spanStyle("id:prose-plain >> text:bold")!;
  expect(strong.fontWeight).toBe(600);
  expect(strong.color).toBe("#09090bff");
  const italic = app.spanStyle("id:prose-plain >> text:italic")!;
  expect(italic.italic).toBe(true);
  const code = app.spanStyle("id:prose-plain >> text:code")!;
  expect(code.fontFamily).toContain("Tone Mono");
  expect(code.backgroundColor).toBe("#09090b0b");
  expect(code.fontSize).toBeCloseTo(13.13, 1);
  expect(code.letterSpacing).toBe(0);
  const link = app.spanStyle("id:prose-plain >> text:link")!;
  expect(link.underline).toBe(true);
  expect(link.color).toBe("#09090bff");
  const gone = app.spanStyle("id:prose-plain >> text:gone")!;
  expect(gone.lineThrough).toBe(true);
  expect(gone.color).toBe("#4c4c52ff");
  // Blockquote: ink-secondary text, recessed fill (container padding shifts x by 2+16=18).
  const quote = app.spanStyle("id:prose-main >> text:Read replicas drain cleanly")!;
  expect(quote.color).toBe("#323236ff");
  expect(quote.fontSize).toBe(15);
  expect(quote.lineHeight).toBeCloseTo(26.25, 2);
  // Alert text inherits ink-secondary; table cells 14pt tabular with header medium ink-secondary.
  const alertText = app.spanStyle("id:prose-main >> text:Alerts stay tinted")!;
  expect(alertText.color).toBe("#323236ff");
  const th = app.spanStyle("id:prose-main >> text:Metric")!;
  expect(th.fontSize).toBe(14);
  expect(th.fontWeight).toBe(500);
  expect(th.color).toBe("#323236ff");
  expect(th.lineHeight).toBeCloseTo(23.1, 2);
  const td = app.spanStyle("id:prose-main >> text:Latency")!;
  expect(td.fontSize).toBe(14);
  expect(td.fontWeight).toBe(400);
  expect(td.color).toBe("#09090bff");
  // Geometry: blockquote inset 18pt from the 600pt zh root; table cells inset 13pt from the root.
  approx(app.layout("id:prose-zh >> text:引用块使用左侧边框与柔和背景。")!.x - app.layout("id:prose-zh")!.x, 18);
  approx(app.layout("id:prose-main >> text:Latency")!.x - app.layout("id:prose-main")!.x, 13);
  // List rhythm: list gap 0 + paragraph 12 + listItem 6 gives 44pt between 15pt items (26.25 line + 18).
  const firstItem = app.layout("id:prose-main >> text:Markdown and HTML rendering")!;
  const thirdItem = app.layout("id:prose-main >> text:Nested lists:")!;
  expect(thirdItem.y - firstItem.y).toBeGreaterThan(80);
  expect(thirdItem.y - firstItem.y).toBeLessThan(100);
  // Code block: mono 13pt/21.45 line height with TextView's built-in fenced highlighting.
  const codeText = app.spanStyle("id:prose-main >> text:const ready")!;
  expect(codeText.fontSize).toBe(13);
  expect(codeText.lineHeight).toBeCloseTo(21.45, 2);
  expect(codeText.fontFamily).toContain("Tone Mono");
  // HTML pass-through: mark and kbd parts style from prose tokens; article maps to role group.
  const mark = app.spanStyle("id:prose-html >> text:highlight")!;
  expect(mark.backgroundColor).toBe("#fcf8e3ff");
  const kbd = app.spanStyle("id:prose-html >> text:K")!;
  expect(kbd.fontFamily).toContain("Tone Sans");
  expect(kbd.fontSize).toBeGreaterThan(12);
  const htmlA11y = app.accessibility("id:prose-html")!;
  expect(htmlA11y.role).toBe("group");
  expect(htmlA11y.label).toBe("Shipping notes");
  // Document prop and as="main" → region role; locale="en" keeps Latin measure.
  expect(app.texts("id:prose-doc").join(" ")).toContain("Built as a structured document.");
  expect(app.accessibility("id:prose-doc")!.role).toBe("region");
  approx(app.layout("id:prose-doc")!.width, 536.25);
  // Dark scheme flips theme tokens live (ink, muted headings, inline code fill).
  await app.press("id:prose-toggle-scheme");
  await app.wait(200);
  expect(app.spanStyle("id:prose-main >> text:Ship")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:prose-main >> text:Level five")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:prose-main >> text:Level six")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:prose-plain >> text:code")!.backgroundColor).toBe("#ffffff13");
  await app.press("id:prose-toggle-scheme");
  await app.wait(200);
  expect(app.spanStyle("id:prose-main >> text:Ship")!.color).toBe("#09090bff");
});

test("ToneProse handles zh language, sizes, links and task presses", async () => {
  const app = await boot();
  // zh: 40ic measure (600 at 15pt), 1.82 leading (27.3), 0.012em tracking (0.18), heading tracking -0.005em (-0.12).
  approx(app.layout("id:prose-zh")!.width, 600);
  const zhBody = app.spanStyle("id:prose-zh >> text:正文基准")!;
  expect(zhBody.fontSize).toBe(15);
  expect(zhBody.lineHeight).toBeCloseTo(27.3, 2);
  expect(zhBody.letterSpacing).toBeCloseTo(0.18, 2);
  const zhH1 = app.spanStyle("id:prose-zh >> text:发布说明")!;
  expect(zhH1.fontSize).toBe(25);
  expect(zhH1.lineHeight).toBeCloseTo(30.5, 2);
  expect(zhH1.letterSpacing).toBeCloseTo(-0.12, 2);
  const zhH2 = app.spanStyle("id:prose-zh >> text:迁移要点")!;
  expect(zhH2.fontSize).toBe(21);
  expect(zhH2.letterSpacing).toBeCloseTo(-0.105, 2);
  // size ladder on plain prose close-ups: 14pt/24.5 (sm), 17pt/29.75 (lg).
  const small = app.spanStyle("id:prose-sm >> text:Small")!;
  expect(small.fontSize).toBe(14);
  expect(small.lineHeight).toBeCloseTo(24.5, 2);
  const large = app.spanStyle("id:prose-lg >> text:Large")!;
  expect(large.fontSize).toBe(17);
  expect(large.lineHeight).toBeCloseTo(29.75, 2);
  // Link press reports its URL.
  await app.press("id:prose-main >> text:migration guide");
  await app.waitUntil(() => app.texts("id:prose-log")[0] === "link:https://tone.example/migrate", { timeout: 3000 });
  // Task box press reports index and next checked state.
  await app.press("id:prose-main >> role:checkbox[Your own syntax]");
  await app.waitUntil(() => app.texts("id:prose-log")[0] === "task:1:true", { timeout: 3000 });
  // Dynamic size/measure props react to changes.
  approx(app.layout("id:prose-dynamic")!.width, 536.25);
  await app.press("id:prose-size-sm");
  await app.waitUntil(() => app.layout("id:prose-dynamic")!.width < 510, { timeout: 3000 });
  approx(app.layout("id:prose-dynamic")!.width, 500.5);
  expect(app.spanStyle("id:prose-dynamic >> text:Dynamic")!.fontSize).toBe(14);
  await app.press("id:prose-size-lg");
  await app.waitUntil(() => app.layout("id:prose-dynamic")!.width > 600, { timeout: 3000 });
  approx(app.layout("id:prose-dynamic")!.width, 607.75);
  expect(app.spanStyle("id:prose-dynamic >> text:Dynamic")!.fontSize).toBe(17);
  await app.press("id:prose-measure-toggle");
  await app.waitUntil(() => app.layout("id:prose-dynamic")!.width === 720, { timeout: 3000 });
  await app.press("id:prose-measure-toggle");
  await app.waitUntil(() => app.layout("id:prose-dynamic")!.width < 620, { timeout: 3000 });
});
