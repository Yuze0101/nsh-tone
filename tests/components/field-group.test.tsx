import { expect, open, test } from "nsh/test";
import {
  FIELD_GROUP_GAP,
  FIELD_GROUP_HEADER_GAP,
  FIELD_GROUP_HEADER_PAD_BOTTOM,
  FIELD_GROUP_SM_BREAKPOINT,
  fieldGroupLook,
  resolveFieldGroupColumns,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

test("field-group foundation: constants, responsive columns and look styles", () => {
  expect(FIELD_GROUP_SM_BREAKPOINT).toBe(640);
  expect(FIELD_GROUP_GAP).toBe(16);
  expect(FIELD_GROUP_HEADER_GAP).toBe(2);
  expect(FIELD_GROUP_HEADER_PAD_BOTTOM).toBe(10);

  // Responsive column resolution.
  expect(resolveFieldGroupColumns(undefined, 1200)).toBe(1);
  expect(resolveFieldGroupColumns(1, 1200)).toBe(1);
  expect(resolveFieldGroupColumns(2, 1200)).toBe(2);
  expect(resolveFieldGroupColumns(2, 640)).toBe(2);
  expect(resolveFieldGroupColumns(2, 639)).toBe(1);
  expect(resolveFieldGroupColumns(2, undefined)).toBe(1);
  expect(resolveFieldGroupColumns(2, Number.NaN)).toBe(1);

  // Look defaults: one column, zero-width viewport.
  const look = fieldGroupLook();
  expect(look.columns).toBe(1);
  expect(look.columnCount).toBe(1);
  expect(rec(look.rootStyle)).toMatchObject({
    flexDirection: "column",
    alignItems: "stretch",
    gap: 16,
    width: "100%",
    minWidth: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
  });
  expect(rec(look.headerStyle)).toMatchObject({
    flexDirection: "column",
    gap: 2,
    paddingBottom: 10,
    borderBottomWidth: 1,
  });
  expect(rec(look.headerStyle).borderBottomColor).toBe(toneColor("tone-border"));
  const legend = rec(look.legendStyle);
  expect(legend).toMatchObject({ fontSize: 15, fontWeight: 600 });
  expect(legend.color).toBe(toneColor("tone-ink"));
  expect(legend.lineHeight).toBeCloseTo(15 * 1.62, 1);
  const desc = rec(look.descriptionStyle);
  expect(desc).toMatchObject({ fontSize: 14, fontWeight: 400 });
  expect(desc.color).toBe(toneColor("tone-ink-muted"));
  expect(desc.lineHeight).toBeCloseTo(14 * 1.62, 1);
  expect(rec(look.bodyStyle)).toMatchObject({
    flexDirection: "column",
    alignItems: "stretch",
    gap: 16,
    minWidth: 0,
  });

  // Two columns at 640pt+; one below.
  const wide = fieldGroupLook({ columns: 2, viewportWidth: 900 });
  expect(wide.columns).toBe(2);
  expect(wide.columnCount).toBe(2);
  expect(rec(wide.bodyStyle)).toMatchObject({
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    columnGap: 16,
    rowGap: 16,
    minWidth: 0,
  });
  const narrow = fieldGroupLook({ columns: 2, viewportWidth: 500 });
  expect(narrow.columnCount).toBe(1);
  expect(rec(narrow.bodyStyle).display).toBeUndefined();
  expect(rec(narrow.bodyStyle).flexDirection).toBe("column");
  const exact = fieldGroupLook({ columns: 2, viewportWidth: 640 });
  expect(exact.columnCount).toBe(2);

  // Custom style merges last.
  const styled = fieldGroupLook({ style: { padding: 8 } });
  expect(rec(styled.rootStyle).padding).toBe(8);
  const off = fieldGroupLook({ disabled: true });
  expect(rec(off.rootStyle).opacity).toBe(0.45);
});

test("ToneFieldGroup renders the ruled header, columns, JSX content and group semantics", async () => {
  const app = await open("./entries/field-group.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("text:Field group fixtures", { timeout: 3000 });
  await app.wait(200);

  // Root geometry: 640 wide, column, no border.
  const root = app.layout("id:fg-billing")!;
  expect(root.width).toBe(640);
  expect(app.accessibility("id:fg-billing")!.role).toBe("group");
  expect(app.accessibility("id:fg-billing")!.name).toBe("Billing Profile");
  expect(app.viewStyle("id:fg-billing")!.borderWidths).toBeUndefined();
  expect(app.viewStyle("id:fg-billing")!.backgroundColor).toBeUndefined();

  // Header: legend 15/600 ink, description 14 muted, 2pt gap, 10pt bottom padding, 1pt rule.
  expect(app.texts("id:fg-billing-legend")).toEqual(["Billing Profile"]);
  expect(app.texts("id:fg-billing-description")).toEqual(["Details printed on invoices"]);
  const legendSpan = app.spanStyle("id:fg-billing-legend >> text:Billing Profile")!;
  expect(legendSpan.color).toBe("#09090bff");
  expect(legendSpan.fontSize).toBe(15);
  expect(legendSpan.fontWeight).toBe(600);
  expect(legendSpan.lineHeight).toBeCloseTo(24.3, 1);
  const descSpan = app.spanStyle("id:fg-billing-description >> text:Details printed on invoices")!;
  expect(descSpan.color).toBe("#505056ff");
  expect(descSpan.fontSize).toBe(14);
  expect(descSpan.fontWeight).toBe(400);
  expect(descSpan.lineHeight).toBeCloseTo(22.68, 1);
  const header = app.viewStyle("id:fg-billing-header")!;
  expect(header.borderColors![2]).toBe("#e8e8ebff");
  expect(header.borderWidths![2]).toBe(1);
  const legendFrame = app.layout("id:fg-billing-legend")!;
  const descFrame = app.layout("id:fg-billing-description")!;
  const headerFrame = app.layout("id:fg-billing-header")!;
  const bodyFrame = app.layout("id:fg-billing-body")!;
  expect(descFrame.y - (legendFrame.y + legendFrame.height)).toBe(2);
  expect(headerFrame.y + headerFrame.height - (descFrame.y + descFrame.height)).toBe(11);
  expect(bodyFrame.y - (headerFrame.y + headerFrame.height)).toBe(16);

  // Two-column grid at the 1100pt window: two equal tracks with a 16pt gap.
  const org = app.layout("id:fg-org")!;
  const tax = app.layout("id:fg-tax")!;
  expect(org.y).toBe(tax.y);
  expect(tax.x - (org.x + org.width)).toBe(16);
  expect(Math.abs(org.width - tax.width)).toBeLessThanOrEqual(1);
  expect(org.x + org.width + 16 + tax.width).toBe(root.x + root.width);
  expect(app.layout("id:fg-org")!.width).toBe(org.width);

  // One-column group stacks with a 16pt gap.
  const street = app.layout("id:fg-street")!;
  const city = app.layout("id:fg-city")!;
  expect(street.x).toBe(city.x);
  const singleRoot = app.layout("id:fg-single")!;
  const singleBody = app.layout("id:fg-single-body")!;
  expect(singleBody.width).toBe(singleRoot.width);
  expect(street.width).toBe(singleBody.width);

  // Bare group without legend/description: no header, no rule.
  expect(app.layout("id:fg-bare-header")).toBeNull();
  expect(app.layout("id:fg-bare-legend")).toBeNull();
  expect(app.layout("id:fg-bare-description")).toBeNull();
  expect(app.accessibility("id:fg-bare")!.role).toBe("group");
  expect(app.accessibility("id:fg-bare")!.label ?? undefined).toBeUndefined();

  // Description-only: header with the rule and no legend.
  expect(app.layout("id:fg-desc-legend")).toBeNull();
  expect(app.texts("id:fg-desc-description")).toEqual(["Only a description"]);
  expect(app.viewStyle("id:fg-desc-header")!.borderColors![2]).toBe("#e8e8ebff");

  // Custom JSX legend/description render as given.
  expect(app.shows("id:fg-jsx-legend-text")).toBe(true);
  expect(app.shows("id:fg-jsx-description-text")).toBe(true);
  expect(app.texts("id:fg-jsx-legend")).toEqual(["Custom legend"]);
  expect(app.spanStyle("id:fg-jsx-legend-text >> text:Custom legend")!.fontSize).toBe(15);
  // JSX legend is not a string, so no default reader name.
  expect(app.accessibility("id:fg-jsx")!.name).not.toBe("Custom legend");

  // Explicit narrow viewportWidth forces one column even on a wide window.
  const n1 = app.layout("id:fg-n1")!;
  const n2 = app.layout("id:fg-n2")!;
  expect(n1.x).toBe(n2.x);
  expect(n2.y).toBeGreaterThan(n1.y);

  // Disabled group: dims to 45%, state exposed, nested input disabled and button refuses presses.
  const dis = app.viewStyle("id:fg-dis")!;
  expect(dis.opacity ?? 1).toBeCloseTo(1, 2);
  expect(app.accessibility("id:fg-dis")!.disabled).toBe(false);
  await app.press("id:fg-press");
  await app.waitUntil(() => app.texts("id:fg-log")[0] === "presses 1", { timeout: 2000 });
  await app.press("id:fg-disabled");
  await app.waitUntil(() => app.texts("id:fg-disabled")[0] === "Enabled", { timeout: 2000 });
  expect(app.accessibility("id:fg-dis")!.disabled).toBe(true);
  expect(app.accessibility("id:fg-x")!.disabled).toBe(true);
  expect(app.accessibility("id:fg-press")!.disabled).toBe(true);
  let code = "";
  try {
    await app.press("id:fg-press");
  } catch (error) {
    code = (error as { code?: string }).code ?? "";
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:fg-log")[0]).toBe("presses 1");
  await app.press("id:fg-disabled");
  await app.waitUntil(() => (app.viewStyle("id:fg-dis")?.opacity ?? 1) === 1, { timeout: 2000 });
  expect(app.accessibility("id:fg-press")!.disabled).toBe(false);

  // Inside a disabled ToneFieldset the group's fields are disabled through the
  // inherited fieldset context; the group root itself stays at full opacity
  // (the fieldset dims the whole subtree), and unlocking enables them again.
  expect(app.viewStyle("id:fg-set")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.accessibility("id:fg-i1")!.disabled).toBe(true);
  expect(app.accessibility("id:fg-inherit")!.disabled).toBe(false);
  expect(app.viewStyle("id:fg-inherit")!.opacity ?? 1).toBe(1);
  await app.press("id:fg-locked");
  await app.waitUntil(() => app.accessibility("id:fg-i1")?.disabled === false, { timeout: 2000 });
  await app.press("id:fg-locked");
  await app.waitUntil(() => app.accessibility("id:fg-i1")?.disabled === true, { timeout: 2000 });

  // Columns toggle: switching to 1 stacks the billing fields; back to 2 restores the grid.
  const stacked = () => {
    const a = app.layout("id:fg-org");
    const b = app.layout("id:fg-tax");
    return !!a && !!b && a.y !== b.y;
  };
  await app.press("id:fg-columns");
  await app.waitUntil(stacked, { timeout: 2000 });
  expect(app.layout("id:fg-org")!.x).toBe(app.layout("id:fg-tax")!.x);
  await app.press("id:fg-columns");
  await app.waitUntil(() => {
    const a = app.layout("id:fg-org");
    const b = app.layout("id:fg-tax");
    return !!a && !!b && a.y === b.y;
  }, { timeout: 2000 });
});

test("ToneFieldGroup responds to the window width at the 640pt sm breakpoint", async () => {
  const app = await open("./entries/field-group.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("text:Field group fixtures", { timeout: 3000 });
  await app.wait(200);
  // Wide: billing (columns=2) is two columns; the 640-wide container stays in the 1100pt window.
  expect(app.layout("id:fg-org")!.y).toBe(app.layout("id:fg-tax")!.y);
  // Narrow the window below 640: grid groups collapse to a single column; explicit viewportWidth stays narrow.
  await app.setViewport(500, 2400);
  await app.wait(200);
  expect(app.layout("id:fg-org")!.x).toBe(app.layout("id:fg-tax")!.x);
  expect(app.layout("id:fg-tax")!.y).toBeGreaterThan(app.layout("id:fg-org")!.y);
  expect(app.layout("id:fg-alpha")!.x).toBe(app.layout("id:fg-beta")!.x);
  expect(app.layout("id:fg-d1")!.x).toBe(app.layout("id:fg-d2")!.x);
  // Widen back: grid groups return to two columns.
  await app.setViewport(1100, 2400);
  await app.wait(200);
  expect(app.layout("id:fg-org")!.y).toBe(app.layout("id:fg-tax")!.y);
  expect(app.layout("id:fg-d1")!.y).toBe(app.layout("id:fg-d2")!.y);
  // The explicit viewportWidth=500 group never widens.
  expect(app.layout("id:fg-n1")!.x).toBe(app.layout("id:fg-n2")!.x);
});

test("ToneFieldGroup dark tokens", async () => {
  const app = await open("./entries/field-group.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("text:Field group fixtures", { timeout: 3000 });
  await app.wait(200);
  expect(app.spanStyle("id:fg-billing-legend >> text:Billing Profile")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:fg-billing-description >> text:Details printed on invoices")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:fg-billing-header")!.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:fg-billing")!.backgroundColor).toBeUndefined();
  // Inline JSX legend keeps the caller's token colours (read through token()).
  expect(app.spanStyle("id:fg-jsx-legend-text >> text:Custom legend")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:fg-jsx-description-text >> text:Custom description")!.color).toBe("#b4b4baff");
});
