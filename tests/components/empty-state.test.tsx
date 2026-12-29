import { expect, open, test } from "nsh/test";
import type { CanvasRenderingContext2D } from "nsh";
import {
  EMPTY_STATE_ACTIONS_GAP,
  EMPTY_STATE_ACTIONS_MARGIN,
  EMPTY_STATE_COMPACT_PADDING_X,
  EMPTY_STATE_COMPACT_PADDING_Y,
  EMPTY_STATE_DESCRIPTION_MARGIN,
  EMPTY_STATE_DESCRIPTION_MAX_WIDTH,
  EMPTY_STATE_DESCRIPTION_SIZE,
  EMPTY_STATE_ICON_BOX_SIZE,
  EMPTY_STATE_ICON_SIZE,
  EMPTY_STATE_ILLUSTRATION_HEIGHT,
  EMPTY_STATE_ILLUSTRATION_WIDTH,
  EMPTY_STATE_PADDING_X,
  EMPTY_STATE_PADDING_Y,
  EMPTY_STATE_TOP_GAP,
  EMPTY_STATE_TITLE_SIZE,
  EMPTY_STATE_VARIANTS,
  drawEmptyStateIllustration,
  emptyStateLook,
  resolveEmptyStateIllustration,
} from "nsh-tone";
import { toneColor } from "../../packages/tone/src/looks/common";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

interface DrawingCall {
  name: string;
  args: unknown[];
}

function makeCx() {
  const calls: DrawingCall[] = [];
  const state = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    lineCap: "butt",
    lineJoin: "miter",
    dash: [] as number[],
  };
  const push = (name: string, ...args: unknown[]) => calls.push({ name, args });
  const cx: Record<string, unknown> = {
    get fillStyle() {
      return state.fillStyle;
    },
    set fillStyle(v: string) {
      state.fillStyle = v;
    },
    get strokeStyle() {
      return state.strokeStyle;
    },
    set strokeStyle(v: string) {
      state.strokeStyle = v;
    },
    get lineWidth() {
      return state.lineWidth;
    },
    set lineWidth(v: number) {
      state.lineWidth = v;
    },
    get lineCap() {
      return state.lineCap;
    },
    set lineCap(v: string) {
      state.lineCap = v;
    },
    get lineJoin() {
      return state.lineJoin;
    },
    set lineJoin(v: string) {
      state.lineJoin = v;
    },
    save() {
      push("save");
    },
    restore() {
      push("restore");
    },
    scale(x: number, y: number) {
      push("scale", x, y);
    },
    beginPath() {},
    moveTo(x: number, y: number) {
      push("moveTo", x, y);
    },
    lineTo(x: number, y: number) {
      push("lineTo", x, y);
    },
    roundRect(x: number, y: number, w: number, h: number, r: number) {
      push("roundRect", x, y, w, h, r);
    },
    arc(x: number, y: number, r: number, a0: number, a1: number) {
      push("arc", x, y, r, a0, a1);
    },
    setLineDash(d: number[]) {
      state.dash = d;
      push("setLineDash", d);
    },
    fill(path?: unknown) {
      push("fill", state.fillStyle, path !== undefined);
    },
    stroke(path?: unknown) {
      push("stroke", state.strokeStyle, state.lineWidth, state.lineCap, state.lineJoin, [...state.dash], path !== undefined);
    },
  };
  return { cx: cx as unknown as CanvasRenderingContext2D, calls };
}

const PALETTE = {
  surface: "#111111",
  border: "#222222",
  borderStrong: "#333333",
  muted: "#444444",
  subtle: "#555555",
  ink: "#666666",
  mutedInk: "#777777",
  accent: "#888888",
  accentSoft: "#999999",
  warning: "#aaaaaa",
  warningSoft: "#bbbbbb",
  danger: "#cccccc",
  dangerSoft: "#dddddd",
  success: "#eeeeee",
  successSoft: "#f0f0f0",
  successInk: "#f5f5f5",
};

test("ToneEmptyState look helpers: constants, variants, styles and illustration drawing", () => {
  // Constants match Tone's `.tone-empty-well` geometry.
  expect(EMPTY_STATE_ILLUSTRATION_WIDTH).toBe(96);
  expect(EMPTY_STATE_ILLUSTRATION_HEIGHT).toBe(64);
  expect(EMPTY_STATE_ICON_BOX_SIZE).toBe(40);
  expect(EMPTY_STATE_ICON_SIZE).toBe(18);
  expect(EMPTY_STATE_PADDING_X).toBe(24);
  expect(EMPTY_STATE_PADDING_Y).toBe(40);
  expect(EMPTY_STATE_COMPACT_PADDING_X).toBe(16);
  expect(EMPTY_STATE_COMPACT_PADDING_Y).toBe(24);
  expect(EMPTY_STATE_TITLE_SIZE).toBe(15);
  expect(EMPTY_STATE_DESCRIPTION_SIZE).toBe(14);
  expect(EMPTY_STATE_TOP_GAP).toBe(12);
  expect(EMPTY_STATE_DESCRIPTION_MARGIN).toBe(6);
  expect(EMPTY_STATE_DESCRIPTION_MAX_WIDTH).toBe(384);
  expect(EMPTY_STATE_ACTIONS_MARGIN).toBe(16);
  expect(EMPTY_STATE_ACTIONS_GAP).toBe(8);

  // Eight variants; unknown/nullish fall back to "empty".
  expect([...EMPTY_STATE_VARIANTS]).toEqual([
    "empty",
    "search",
    "error",
    "inbox",
    "offline",
    "forbidden",
    "not-found",
    "rate-limited",
  ]);
  for (const variant of EMPTY_STATE_VARIANTS) {
    expect(resolveEmptyStateIllustration(variant)).toBe(variant);
  }
  expect(resolveEmptyStateIllustration(undefined)).toBe("empty");
  expect(resolveEmptyStateIllustration("bogus")).toBe("empty");

  // Look styles.
  const look = emptyStateLook();
  expect(look.rootStyle).toMatchObject({
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
    borderWidth: 0,
    borderRadius: 16,
    borderCurve: "continuous",
    backgroundColor: toneColor("tone-bg-subtle"),
  });
  expect(look.illustrationStyle).toMatchObject({ width: 96, height: 64, flexShrink: 0 });
  expect(look.iconBoxStyle).toMatchObject({
    width: 40,
    height: 40,
    marginBottom: 12,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-surface"),
  });
  expect(rec(look.iconBoxStyle).boxShadow).toBeDefined();
  expect(look.iconSize).toBe(18);
  expect(look.titleStyle).toMatchObject({
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 22.5,
    color: toneColor("tone-ink"),
    textAlign: "center",
  });
  expect(rec(look.titleStyle).letterSpacing).toBeCloseTo(-0.225, 3);
  expect(look.descriptionStyle).toMatchObject({
    fontSize: 14,
    fontWeight: 400,
    color: toneColor("tone-ink-muted"),
    marginTop: 6,
    maxWidth: 384,
    textAlign: "center",
  });
  expect(rec(look.descriptionStyle).lineHeight).toBeCloseTo(22.68, 2);
  expect(look.actionsStyle).toMatchObject({
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  });

  // Compact padding.
  const compact = emptyStateLook({ compact: true });
  expect(compact.compact).toBe(true);
  expect(compact.rootStyle).toMatchObject({ paddingHorizontal: 16, paddingVertical: 24 });
  expect(look.compact).toBe(false);
  expect(compact.rootStyle.backgroundColor).toBe("#fafafaff");

  // Drawing: every variant paints strokes/fills in the requested palette.
  for (const variant of EMPTY_STATE_VARIANTS) {
    const { cx, calls } = makeCx();
    drawEmptyStateIllustration(cx, variant, PALETTE);
    expect(calls.some((c) => c.name === "stroke" || c.name === "fill")).toBe(true);
    expect(calls.some((c) => c.name === "scale")).toBe(false);
  }
  // Empty: dashed back card + paper front card, accent dot.
  {
    const { cx, calls } = makeCx();
    drawEmptyStateIllustration(cx, "empty", PALETTE);
    const rounds = calls.filter((c) => c.name === "roundRect");
    expect(rounds[0]!.args).toEqual([22, 9, 52, 34, 8]);
    expect(rounds[1]!.args).toEqual([15, 18, 66, 36, 9]);
    expect(calls.some((c) => c.name === "setLineDash" && Array.isArray(c.args[0]))).toBe(true);
    const dot = calls.find((c) => c.name === "arc");
    expect(dot!.args.slice(0, 3)).toEqual([69, 30, 3.5]);
    expect(calls.some((c) => c.name === "stroke" && c.args[0] === "#888888")).toBe(true);
  }
  // Inbox: tray + success check circle; search: magnifier; error: X badge.
  {
    const { cx, calls } = makeCx();
    drawEmptyStateIllustration(cx, "inbox", PALETTE);
    expect(calls.some((c) => c.name === "stroke" && c.args[0] === "#f5f5f5")).toBe(true);
    expect(calls.some((c) => c.name === "stroke" && c.args[0] === "#eeeeee")).toBe(true);
    const circle = calls.find((c) => c.name === "arc" && c.args[0] === 48 && c.args[1] === 25);
    expect(circle!.args[2]).toBe(7);
  }
  {
    const { cx, calls } = makeCx();
    drawEmptyStateIllustration(cx, "search", PALETTE);
    // Scaling only when the target size differs from 96×64.
    drawEmptyStateIllustration(cx, "search", PALETTE, 48, 32);
    expect(calls.some((c) => c.name === "scale" && c.args[0] === 0.5 && c.args[1] === 0.5)).toBe(true);
  }
  // Unknown variant falls back to empty geometry.
  {
    const { cx: a, calls: ac } = makeCx();
    drawEmptyStateIllustration(a, "unknown", PALETTE);
    const { cx: b, calls: bc } = makeCx();
    drawEmptyStateIllustration(b, "empty", PALETTE);
    expect(ac.length).toBe(bc.length);
  }
});

test("ToneEmptyState renders the light well, geometry, typography and illustration variants", async () => {
  const app = await open("./entries/empty-state.tsx", {
    colorScheme: "light",
    width: 900,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("text:Empty state fixtures", { timeout: 3000 });
  await app.wait(300);

  // Root well: full width of its 560pt column, subtle paper, 16pt continuous corners, no border.
  const rootStyle = app.viewStyle("id:es-default")!;
  expect(rootStyle.backgroundColor).toBe("#fafafaff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toBeUndefined();
  const rootBox = app.layout("id:es-default")!;
  expect(rootBox.x).toBe(20);
  expect(rootBox.width).toBe(560);

  // 96×64 illustration centred, 12pt above the title.
  const illustration = app.layout("id:es-default-illustration")!;
  expect(illustration.width).toBe(96);
  expect(illustration.height).toBe(64);
  expect(illustration.x).toBe(20 + 24 + (512 - 96) / 2);
  const title = app.layout("id:es-default-title")!;
  expect(title.height).toBe(23);
  expect(title.y).toBe(illustration.y + 64 + 12);
  expect(app.texts("id:es-default-title")).toEqual(["No documents yet"]);
  const desc = app.layout("id:es-default-description")!;
  expect(desc.width).toBe(384);
  expect(desc.height).toBe(22);
  expect(desc.y).toBe(title.y + 23 + 6);
  expect(app.texts("id:es-default-description")).toEqual([
    "Create a document or import one to get started.",
  ]);

  // Typography: 15/600 tracked ink title, 14/400 muted body leading description.
  const titleStyle = app.spanStyle("id:es-default-title >> text:No documents yet >> nth=0")!;
  expect(titleStyle.fontSize).toBe(15);
  expect(titleStyle.fontWeight).toBe(600);
  expect(titleStyle.lineHeight).toBeCloseTo(22.5, 1);
  expect(titleStyle.letterSpacing).toBeCloseTo(-0.225, 2);
  expect(titleStyle.color).toBe("#09090bff");
  const descStyle = app.spanStyle(
    "id:es-default-description >> text:Create a document or import one to get started. >> nth=0"
  )!;
  expect(descStyle.fontSize).toBe(14);
  expect(descStyle.fontWeight).toBe(400);
  expect(descStyle.lineHeight).toBeCloseTo(22.68, 2);
  expect(descStyle.color).toBe("#4c4c52ff");

  // Actions row: centred wrapping row, 16pt below the description, 8pt gap, primary then secondary.
  const actions = app.layout("id:es-default-actions")!;
  expect(actions.y).toBe(desc.y + desc.height + 16);
  expect(actions.height).toBe(28);
  expect(actions.x + actions.width / 2).toBe(300.5);
  const action = app.layout("id:es-action")!;
  const secondary = app.layout("id:es-secondary")!;
  expect(action.x).toBeLessThan(secondary.x);
  expect(secondary.x - (action.x + action.width)).toBe(8);
  expect(app.accessibility("id:es-action")!.name).toBe("New document");
  expect(app.accessibility("id:es-secondary")!.name).toBe("Import");

  // Compact: 16/24 padding instead of 24/40, same illustration.
  expect(app.layout("id:es-compact")!.height).toBe(147);
  expect(app.layout("id:es-default")!.height).toBe(
    40 + 64 + 12 + 23 + (6 + 22) + (16 + 28) + 40
  );

  // Icon variant: 40×40 paper tile, 10pt corners, 1pt border, shadow, 18pt glyph; no illustration.
  expect(app.shows("id:es-icon-illustration")).toBe(false);
  const iconBox = app.layout("id:es-icon-icon")!;
  expect(iconBox.width).toBe(40);
  expect(iconBox.height).toBe(40);
  const iconStyle = app.viewStyle("id:es-icon-icon")!;
  expect(iconStyle.backgroundColor).toBe("#ffffffff");
  expect(iconStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(iconStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(iconStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(iconStyle.boxShadow?.length ?? 0).toBeGreaterThan(0);
  expect(app.texts("id:es-icon-title")).toEqual(["Inbox clear"]);
  const iconTitle = app.layout("id:es-icon-title")!;
  expect(iconTitle.y).toBe(iconBox.y + 40 + 12);

  // Every illustration variant draws a 96×64 Canvas.
  for (const id of [
    "es-search",
    "es-inbox",
    "es-error",
    "es-not-found",
    "es-offline",
    "es-forbidden",
    "es-rate-limited",
  ]) {
    const box = app.layout(`id:${id}-illustration`)!;
    expect(box.width).toBe(96);
    expect(box.height).toBe(64);
  }

  // Custom zh-ish copy renders verbatim; headingAs is accepted as a no-op.
  expect(app.texts("id:es-zh-title")).toEqual(["暂无匹配记录"]);
  expect(app.texts("id:es-zh-description")).toEqual(["当前工作区与时间范围内没有匹配的记录。"]);
  expect(app.accessibility("id:es-zh-action")!.name).toBe("清空筛选");
});

test("ToneEmptyState logs action presses and exposes role variants", async () => {
  const app = await open("./entries/empty-state.tsx", {
    colorScheme: "light",
    width: 900,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("text:Empty state fixtures", { timeout: 3000 });
  await app.wait(300);

  // Action and secondaryAction handlers fire in their own order.
  await app.press("id:es-action");
  await app.waitUntil(() => app.texts("id:es-action-log")[0] === "action default action", {
    timeout: 2000,
  });
  await app.press("id:es-secondary");
  await app.waitUntil(() => app.texts("id:es-action-log")[0] === "action default secondary", {
    timeout: 2000,
  });
  await app.press("id:es-zh-action");
  await app.waitUntil(() => app.texts("id:es-action-log")[0] === "action zh action", {
    timeout: 2000,
  });

  // Roles: status default, alert, region and forced none (no role).
  expect(app.accessibility("id:es-default")!.role).toBe("status");
  expect(app.accessibility("id:es-alert")!.role).toBe("alert");
  expect(app.accessibility("id:es-region")!.role).toBe("region");
  expect(app.accessibility("id:es-none")!.role).toBeUndefined();
  expect(app.accessibility("id:es-none")!.name).toContain("Quiet empty state");

  // Title-only well: no description or actions blocks.
  expect(app.shows("id:es-compact-description")).toBe(false);
  expect(app.shows("id:es-compact-actions")).toBe(false);
  expect(app.shows("id:es-inbox-description")).toBe(false);
  expect(app.shows("id:es-search-actions")).toBe(false);
});

test("ToneEmptyState recolours in dark and redraws its canvas illustration", async () => {
  const app = await open("./entries/empty-state.tsx", {
    colorScheme: "light",
    width: 900,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("text:Empty state fixtures", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:es-scheme");
  await app.waitUntil(() => app.viewStyle("id:es-default")?.backgroundColor === "#121213ff", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:es-default")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.spanStyle("id:es-default-title >> text:No documents yet >> nth=0")!.color).toBe(
    "#fafafaff"
  );
  expect(
    app.spanStyle(
      "id:es-default-description >> text:Create a document or import one to get started. >> nth=0"
    )!.color
  ).toBe("#b4b4baff");
  const iconStyle = app.viewStyle("id:es-icon-icon")!;
  expect(iconStyle.backgroundColor).toBe("#171719ff");
  expect(iconStyle.borderColors![0]).toBe("#262629ff");

  // Back to light tokens.
  await app.press("id:es-scheme");
  await app.waitUntil(() => app.viewStyle("id:es-default")?.backgroundColor === "#fafafaff", {
    timeout: 2000,
  });
  expect(app.spanStyle("id:es-default-title >> text:No documents yet >> nth=0")!.color).toBe(
    "#09090bff"
  );
  expect(
    app.spanStyle(
      "id:es-default-description >> text:Create a document or import one to get started. >> nth=0"
    )!.color
  ).toBe("#4c4c52ff");
});
