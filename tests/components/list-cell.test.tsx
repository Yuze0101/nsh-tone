import { expect, open, test } from "nsh/test";
import {
  listCellDensityMetrics,
  resolveListCellDensity,
  resolveListCellInteractive,
  shouldShowListCellChevron,
} from "nsh-tone";

test("list cell helpers resolve density metrics, interactivity and chevron visibility", () => {
  expect(resolveListCellDensity(undefined)).toBe("default");
  expect(resolveListCellDensity("compact")).toBe("compact");
  expect(resolveListCellDensity("spacious")).toBe("spacious");
  expect(resolveListCellDensity("huge")).toBe("default");
  expect(listCellDensityMetrics(undefined)).toEqual({
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
  });
  expect(listCellDensityMetrics("compact")).toEqual({
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
  });
  expect(listCellDensityMetrics("spacious")).toEqual({
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 14,
  });
  expect(listCellDensityMetrics("bogus")).toEqual(listCellDensityMetrics("default"));

  expect(resolveListCellInteractive(false, true)).toBe(true);
  expect(resolveListCellInteractive(true, true)).toBe(false);
  expect(resolveListCellInteractive(false, false)).toBe(false);
  expect(resolveListCellInteractive(true, false)).toBe(false);

  expect(shouldShowListCellChevron(undefined, true, false)).toBe(true);
  expect(shouldShowListCellChevron(undefined, true, true)).toBe(false);
  expect(shouldShowListCellChevron(undefined, false, false)).toBe(false);
  expect(shouldShowListCellChevron(true, false, true)).toBe(true);
  expect(shouldShowListCellChevron(false, true, false)).toBe(false);
  expect(shouldShowListCellChevron(undefined, false, true)).toBe(false);
});

async function disabledPress(app: Awaited<ReturnType<typeof open>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneListGroup and ToneListCell render inset and plain groups, density rows, values and chevrons", async () => {
  const app = await open("./entries/list-cell.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.wait(200);

  // Inset group: title, card stack, dividers, footer.
  expect(app.layout("id:lc-group")).toMatchObject({ x: 20, y: 51, width: 380, height: 503 });
  expect(app.layout("id:lc-group-title")).toMatchObject({ x: 20, y: 51, width: 380, height: 19 });
  expect(app.layout("id:lc-group-items")).toMatchObject({ x: 20, y: 76, width: 380, height: 452 });
  expect(app.layout("id:lc-group-footer")).toMatchObject({ x: 20, y: 534, width: 380, height: 20 });
  expect(app.shows("id:lc-group-divider-0")).toBe(false);
  expect(app.layout("id:lc-group-divider-1")).toMatchObject({ x: 21, y: 145, width: 378, height: 1 });
  const inset = app.viewStyle("id:lc-group-items")!;
  expect(inset.backgroundColor).toBe("#ffffffff");
  expect(inset.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(inset.borderWidths).toEqual([1, 1, 1, 1]);
  expect(inset.borderColors![0]).toBe("#e8e8ebff");
  expect(inset.boxShadow!.length).toBe(2);
  expect(app.viewStyle("id:lc-group-divider-1")!.backgroundColor).toBe("#09090b0e");
  const group = app.accessibility("id:lc-group")!;
  expect(group.role).toBe("group");
  expect(group.label).toBe("Account");

  // Default cell: 378×68, 12pt gap, 16/10pt padding, 32×32 leading tile, 15/500 title.
  expect(app.layout("id:lc-profile")).toMatchObject({ x: 21, y: 77, width: 378, height: 68 });
  expect(app.layout("id:lc-profile-action")).toMatchObject({ x: 21, y: 77, width: 378, height: 68 });
  expect(app.layout("id:lc-profile-leading")).toMatchObject({ x: 37, y: 95, width: 32, height: 32 });
  expect(app.layout("id:lc-profile-title")).toMatchObject({ x: 81, y: 89, width: 245, height: 23 });
  expect(app.layout("id:lc-profile-description")).toMatchObject({ x: 81, y: 114, width: 245, height: 19 });
  expect(app.layout("id:lc-profile-value")).toMatchObject({ x: 338, y: 101, width: 24, height: 21 });
  expect(app.layout("id:lc-profile-chevron")).toMatchObject({ x: 368, y: 104, width: 15, height: 15 });
  const titleStyle = app.spanStyle("id:lc-profile-title >> text:Profile >> nth=0")!;
  expect(titleStyle.fontSize).toBe(15);
  expect(titleStyle.fontWeight).toBe(500);
  expect(titleStyle.lineHeight).toBe(22.5);
  expect(titleStyle.color).toBe("#09090bff");
  const descStyle = app.spanStyle("id:lc-profile-description >> text:Name, photo and preferences >> nth=0")!;
  expect(descStyle.fontSize).toBe(13);
  expect(descStyle.fontWeight).toBe(400);
  expect(descStyle.lineHeight).toBe(19.5);
  expect(descStyle.color).toBe("#4c4c52ff");
  const valueStyle = app.spanStyle("id:lc-profile-value >> text:Ada >> nth=0")!;
  expect(valueStyle.fontSize).toBe(14);
  expect(valueStyle.lineHeight).toBe(21);
  expect(valueStyle.color).toBe("#4c4c52ff");
  const leading = app.viewStyle("id:lc-profile-leading")!;
  expect(leading.backgroundColor).toBe("#fafafaff");
  expect(leading.cornerRadii).toEqual([10, 10, 10, 10]);
  const groupTitleStyle = app.spanStyle("id:lc-group-title >> text:Account >> nth=0")!;
  expect(groupTitleStyle.fontSize).toBe(13);
  expect(groupTitleStyle.fontWeight).toBe(500);
  expect(groupTitleStyle.lineHeight).toBe(19.5);
  expect(groupTitleStyle.color).toBe("#4c4c52ff");
  const groupFooterStyle = app.spanStyle("id:lc-group-footer >> text:Managed by your workspace >> nth=0")!;
  expect(groupFooterStyle.fontSize).toBe(13);
  expect(groupFooterStyle.fontWeight).toBe(400);
  expect(groupFooterStyle.lineHeight).toBe(19.5);
  expect(groupFooterStyle.color).toBe("#4c4c52ff");

  // Action accessibility + trailing/chevron rules.
  const action = app.accessibility("id:lc-profile-action")!;
  expect(action.role).toBe("button");
  expect(action.label).toBe("Profile");
  expect(action.name).toBe("Profile");
  expect(action.description).toBe("Name, photo and preferences");
  expect(app.shows("id:lc-profile-chevron")).toBe(true);
  expect(app.shows("id:lc-notify-action")).toBe(true);
  expect(app.shows("id:lc-notify-chevron")).toBe(false);
  expect(app.layout("id:lc-notify")).toMatchObject({ y: 146, width: 378, height: 68 });
  expect(app.layout("id:lc-edit")).toMatchObject({ x: 328, y: 166, width: 55, height: 28 });
  expect(app.layout("id:lc-plan")).toMatchObject({ y: 215, width: 378, height: 52 });
  expect(app.shows("id:lc-plan-action")).toBe(false);
  expect(app.shows("id:lc-plan-chevron")).toBe(false);
  const link = app.accessibility("id:lc-href-action")!;
  expect(link.role).toBe("link");
  expect(link.label).toBe("Help center");
  expect(link.name).toBe("Help center");
  expect(link.description).toBe("Opens the docs");
  expect(app.shows("id:lc-unsafe-action")).toBe(false);
  expect(app.shows("id:lc-unsafe-chevron")).toBe(false);

  // Destructive + disabled styling.
  expect(app.spanStyle("id:lc-delete-title >> text:Delete account >> nth=0")!.color).toBe("#bf2328ff");
  expect(app.viewStyle("id:lc-disabled")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.shows("id:lc-disabled-action")).toBe(true);
  expect(app.enabled("id:lc-disabled-action")).toBe(false);

  // Plain group, compact/spacious densities, flat icon tile, RTL order, wrap.
  const plainItems = app.viewStyle("id:lc-plain-items")!;
  expect(plainItems.backgroundColor).toBe("#ffffffff");
  expect(plainItems.borderWidths).toEqual([1, 0, 1, 0]);
  expect(plainItems.borderColors![0]).toBe("#09090b0e");
  expect(plainItems.borderColors![2]).toBe("#09090b0e");
  expect(plainItems.cornerRadii).toBeUndefined();
  expect(app.layout("id:lc-compact")).toMatchObject({ x: 20, y: 594, width: 380, height: 40 });
  expect(app.shows("id:lc-compact-leading")).toBe(false);
  expect(app.layout("id:lc-spacious")).toMatchObject({ x: 20, y: 635, width: 380, height: 76 });
  expect(app.layout("id:lc-spacious-action")).toMatchObject({ x: 20, y: 635, width: 380, height: 76 });
  const flatLeading = app.viewStyle("id:lc-spacious-leading")!;
  expect(flatLeading.backgroundColor).toBeUndefined();
  expect(flatLeading.cornerRadii).toBeUndefined();
  expect(app.layout("id:lc-spacious-leading")).toMatchObject({ x: 352, y: 657, width: 32, height: 32 });
  expect(app.layout("id:lc-spacious-title")).toMatchObject({ x: 108, y: 651, width: 232, height: 23 });
  expect(app.layout("id:lc-spacious-value")).toMatchObject({ x: 57, y: 663, width: 39, height: 21 });
  expect(app.layout("id:lc-wrap")).toMatchObject({ x: 20, y: 712, width: 380, height: 193 });
  expect(app.layout("id:lc-wrap-title")!.height).toBeGreaterThan(40);
  expect(app.layout("id:lc-wrap-description")!.height).toBeGreaterThan(30);
  expect(app.accessibility("id:lc-plain")!.label).toBe("Plain section");

  // Custom JSX slots.
  expect(app.texts("id:lc-jsx-group-title")).toEqual(["Custom header"]);
  expect(app.texts("id:lc-jsx-group-footer")).toEqual(["Custom footer"]);
  expect(app.texts("id:lc-custom-group-title")).toEqual(["Custom header"]);
  expect(app.texts("id:lc-jsx-title")).toEqual(["Custom title"]);
  expect(app.texts("id:lc-avatar-title")).toEqual(["Avatar row"]);
  expect(app.viewStyle("id:lc-avatar-leading")!.backgroundColor).toBeUndefined();
  expect(app.shows("id:lc-avatar-chevron")).toBe(false);
});

test("ToneListCell activates rows, isolates trailing controls, ignores disabled and hovers the action layer", async () => {
  const app = await open("./entries/list-cell.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.wait(200);
  const log = () => app.texts("id:lc-log")[0] ?? "";

  // Pressing the title hits the stretched action layer beneath the content.
  await app.press("id:lc-profile-action");
  expect(log()).toBe("profile");
  // Trailing control works as a sibling without firing the row action.
  await app.press("id:lc-edit");
  expect(log()).toBe("profile|edit");
  await app.press("id:lc-notify-action");
  expect(log()).toBe("profile|edit|notify");
  await app.press("id:lc-delete-action");
  expect(log()).toBe("profile|edit|notify|delete");

  // Disabled row action refuses presses.
  expect(app.enabled("id:lc-disabled-action")).toBe(false);
  expect(await disabledPress(app, "id:lc-disabled-action")).toBe("ERR_NSH_TEST_DISABLED");
  expect(log()).toBe("profile|edit|notify|delete");

  // RTL plain rows, wrapped rows and custom JSX rows still activate.
  await app.press("id:lc-compact-action");
  await app.press("id:lc-spacious-action");
  await app.press("id:lc-wrap-action");
  await app.press("id:lc-jsx-action");
  expect(log()).toBe("profile|edit|notify|delete|compact|spacious|wrap|jsx");

  // Hover on the action layer fills with tone-bg-hover; leaving clears it.
  expect(app.viewStyle("id:lc-profile-action")!.backgroundColor).toBeUndefined();
  await app.hover("id:lc-profile-action");
  await app.wait(30);
  expect(app.viewStyle("id:lc-profile-action")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:lc-log");
  await app.wait(30);
  expect(app.viewStyle("id:lc-profile-action")!.backgroundColor).toBeUndefined();
});

test("list cell follows dark theme tokens", async () => {
  const app = await open("./entries/list-cell.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 1400,
    platform: "linux",
  });
  await app.wait(200);
  const inset = app.viewStyle("id:lc-group-items")!;
  expect(inset.backgroundColor).toBe("#171719ff");
  expect(inset.borderColors![0]).toBe("#262629ff");
  expect(inset.boxShadow!.length).toBe(1);
  expect(app.viewStyle("id:lc-plain-items")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:lc-group-divider-1")!.backgroundColor).toBe("#ffffff0f");
  expect(app.spanStyle("id:lc-group-title >> text:Account >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:lc-profile-title >> text:Profile >> nth=0")!.color).toBe("#fafafaff");
  expect(
    app.spanStyle("id:lc-profile-description >> text:Name, photo and preferences >> nth=0")!.color,
  ).toBe("#b4b4baff");
  expect(app.spanStyle("id:lc-profile-value >> text:Ada >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:lc-profile-leading")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:lc-delete-title >> text:Delete account >> nth=0")!.color).toBe("#ff9592ff");
  await app.hover("id:lc-profile-action");
  await app.wait(30);
  expect(app.viewStyle("id:lc-profile-action")!.backgroundColor).toBe("#ffffff11");
});
