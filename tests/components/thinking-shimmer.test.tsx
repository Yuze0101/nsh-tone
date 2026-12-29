import { expect, open, test } from "nsh/test";
import { formatThinkingElapsed } from "nsh-tone";

test("formatThinkingElapsed formats seconds to one decimal and hides invalid values", () => {
  expect(formatThinkingElapsed(undefined)).toBeNull();
  expect(formatThinkingElapsed(-0.1)).toBeNull();
  expect(formatThinkingElapsed(-3)).toBeNull();
  expect(formatThinkingElapsed(Number.NaN)).toBeNull();
  expect(formatThinkingElapsed(Number.POSITIVE_INFINITY)).toBeNull();
  expect(formatThinkingElapsed(Number.NEGATIVE_INFINITY)).toBeNull();
  expect(formatThinkingElapsed(0)).toBe("0.0s");
  expect(formatThinkingElapsed(-0)).toBe("0.0s");
  expect(formatThinkingElapsed(0.04)).toBe("0.0s");
  expect(formatThinkingElapsed(0.4)).toBe("0.4s");
  expect(formatThinkingElapsed(1.25)).toBe("1.3s");
  expect(formatThinkingElapsed(2.4)).toBe("2.4s");
  expect(formatThinkingElapsed(12)).toBe("12.0s");
  expect(formatThinkingElapsed(12.34)).toBe("12.3s");
});

test("ToneThinkingShimmer renders the inline status label, elapsed time and invalid/override states", async () => {
  const app = await open("./entries/thinking-shimmer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("text:Analyzing context and design tokens...", { timeout: 3000 });
  await app.wait(200);

  // Main row: stretched to the column, label shrinks, elapsed sits 6pt after it.
  expect(app.layout("id:ts-main")).toMatchObject({ x: 20, y: 62, width: 420, height: 21 });
  expect(app.layout("id:ts-main-label")).toMatchObject({ x: 20, y: 62, width: 293, height: 21 });
  expect(app.layout("id:ts-main-elapsed")).toMatchObject({ x: 319, y: 63, width: 29, height: 19 });
  expect(app.texts("id:ts-main-label")).toEqual(["Analyzing context and design tokens..."]);
  expect(app.texts("id:ts-main-elapsed")).toEqual(["2.4s"]);

  // Typography: caption 14pt/500 muted label, sm 13pt/400 muted tabular elapsed.
  const labelSpan = app.spanStyle("id:ts-main-label >> text:Analyzing context and design tokens... >> nth=0")!;
  expect(labelSpan.fontSize).toBe(14);
  expect(labelSpan.fontWeight).toBe(500);
  expect(labelSpan.lineHeight).toBe(21);
  expect(labelSpan.color).toBe("#4c4c52ff");
  const elapsedSpan = app.spanStyle("id:ts-main-elapsed >> text:2.4s >> nth=0")!;
  expect(elapsedSpan.fontSize).toBe(13);
  expect(elapsedSpan.fontWeight).toBe(400);
  expect(elapsedSpan.lineHeight).toBe(19.5);
  expect(elapsedSpan.color).toBe("#4c4c52ff");

  // Accessibility: polite status region whose name combines label and elapsed.
  const mainAcc = app.accessibility("id:ts-main")!;
  expect(mainAcc.role).toBe("status");
  expect(mainAcc.name).toBe("Analyzing context and design tokens... 2.4s");

  // Label only: no elapsed node; zero renders 0.0s; invalid values are hidden.
  expect(app.layout("id:ts-text")).toMatchObject({ x: 20, y: 97, width: 420, height: 21 });
  expect(app.texts("id:ts-text-label")).toEqual(["Thinking…"]);
  expect(app.shows("id:ts-text-elapsed")).toBe(false);
  expect(app.texts("id:ts-zero-elapsed")).toEqual(["0.0s"]);
  expect(app.shows("id:ts-negative-elapsed")).toBe(false);
  expect(app.shows("id:ts-nan-elapsed")).toBe(false);
  expect(app.shows("id:ts-inf-elapsed")).toBe(false);

  // Zh label and a rounded elapsed value; accessible label override.
  expect(app.texts("id:ts-zh-label")).toEqual(["正在检索组件契约与对比度指标…"]);
  expect(app.texts("id:ts-zh-elapsed")).toEqual(["1.3s"]);
  const labelled = app.accessibility("id:ts-labelled")!;
  expect(labelled.role).toBe("status");
  expect(labelled.label).toBe("Agent is thinking");
  expect(labelled.name).toBe("Agent is thinking");

  // Long text in a 240pt column stays on one line, shrinks the label, keeps elapsed.
  expect(app.layout("id:ts-long")).toMatchObject({ x: 20, y: 342, width: 240, height: 21 });
  expect(app.layout("id:ts-long-label")).toMatchObject({ x: 20, y: 342, width: 198, height: 21 });
  expect(app.layout("id:ts-long-elapsed")).toMatchObject({ x: 224, y: 343, width: 36, height: 19 });
  expect(app.texts("id:ts-long-elapsed")).toEqual(["12.3s"]);

  // Extra style merges over the inline row and shifts the content.
  expect(app.layout("id:ts-styled")).toMatchObject({ x: 20, y: 383, width: 420, height: 21 });
  expect(app.layout("id:ts-styled-label")).toMatchObject({ x: 30, y: 383, width: 108, height: 21 });
  expect(app.layout("id:ts-styled-elapsed")).toMatchObject({ x: 144, y: 384, width: 29, height: 19 });
  expect(app.texts("id:ts-styled-elapsed")).toEqual(["3.0s"]);
});

test("ToneThinkingShimmer reacts to text and elapsed changes and follows dark tokens", async () => {
  const app = await open("./entries/thinking-shimmer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("text:Analyzing context and design tokens...", { timeout: 3000 });
  await app.wait(150);

  // Cycle: text shrinks to the next state and elapsed formats to 12.0s.
  await app.press("id:ts-cycle");
  await app.wait(150);
  expect(app.texts("id:ts-main-label")).toEqual(["Checking component contracts and contrast ratios…"]);
  expect(app.texts("id:ts-main-elapsed")).toEqual(["12.0s"]);
  expect(app.accessibility("id:ts-main")!.name).toBe(
    "Checking component contracts and contrast ratios… 12.0s",
  );
  expect(app.layout("id:ts-main")).toMatchObject({ x: 20, y: 62, width: 420, height: 21 });
  expect(app.layout("id:ts-main-label")).toMatchObject({ x: 20, y: 62, width: 378, height: 21 });
  expect(app.layout("id:ts-main-elapsed")).toMatchObject({ x: 404, y: 63, width: 36, height: 19 });
  await app.press("id:ts-cycle");
  await app.wait(150);
  expect(app.texts("id:ts-main-label")).toEqual(["Thinking"]);
  expect(app.texts("id:ts-main-elapsed")).toEqual(["0.4s"]);

  // Dark: muted tokens switch to the dark muted ink; toggling back restores light.
  await app.press("id:ts-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:ts-main-label >> text:Thinking >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:ts-main-elapsed >> text:0.4s >> nth=0")!.color).toBe("#b4b4baff");
  await app.press("id:ts-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:ts-main-label >> text:Thinking >> nth=0")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:ts-main-elapsed >> text:0.4s >> nth=0")!.color).toBe("#4c4c52ff");
});
