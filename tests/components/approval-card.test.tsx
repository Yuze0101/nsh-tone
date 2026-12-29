import { expect, open, test } from "nsh/test";
import {
  approvalRiskBadgeTone,
  approvalRiskBorder,
  approvalRiskIconColor,
  approvalRiskIsAlert,
} from "nsh-tone";

test("Approval risk helpers map levels to badge tones, borders and icon colors", () => {
  expect(approvalRiskBadgeTone(undefined)).toBe("neutral");
  expect(approvalRiskBadgeTone("low")).toBe("neutral");
  expect(approvalRiskBadgeTone("medium")).toBe("warning");
  expect(approvalRiskBadgeTone("high")).toBe("danger");
  expect(approvalRiskBadgeTone("critical")).toBe("danger");

  expect(approvalRiskIsAlert(undefined)).toBe(false);
  expect(approvalRiskIsAlert("low")).toBe(false);
  expect(approvalRiskIsAlert("medium")).toBe(false);
  expect(approvalRiskIsAlert("high")).toBe(true);
  expect(approvalRiskIsAlert("critical")).toBe(true);

  expect(approvalRiskBorder(undefined)).toBeNull();
  expect(approvalRiskBorder("low")).toBeNull();
  expect(approvalRiskBorder("medium")).toBe("tone-border-strong");
  expect(approvalRiskBorder("high")).toBe("tone-danger-border");
  expect(approvalRiskBorder("critical")).toBe("tone-danger");
  expect(approvalRiskBorder("high", "approved")).toBeNull();
  expect(approvalRiskBorder("critical", "rejected")).toBeNull();
  expect(approvalRiskBorder("medium", "pending")).toBe("tone-border-strong");

  expect(approvalRiskIconColor()).toBe("tone-ink-secondary");
  expect(approvalRiskIconColor("low")).toBe("tone-ink-secondary");
  expect(approvalRiskIconColor("medium")).toBe("tone-warning");
  expect(approvalRiskIconColor("high")).toBe("tone-danger");
  expect(approvalRiskIconColor("critical")).toBe("tone-danger");
  expect(approvalRiskIconColor("critical", "approved")).toBe("tone-danger");
  expect(approvalRiskIconColor("high", "rejected")).toBe("tone-ink-muted");
  expect(approvalRiskIconColor("low", "rejected")).toBe("tone-ink-muted");
});

test("ToneApprovalCard renders risk edges, headers, scope, parameters, session and actions across statuses", async () => {
  const app = await open("./entries/approval-card.tsx", { colorScheme: "light", width: 900, height: 3200, platform: "linux" });
  await app.waitFor("text:Run shell command", { timeout: 3000 });
  await app.wait(300);

  // Main high-risk pending card: layout, high-risk danger edge and card surface.
  expect(app.layout("id:ac-column")).toMatchObject({ x: 20, y: 62, width: 860 });
  expect(app.layout("id:ac-main")).toMatchObject({ x: 20, y: 62, width: 860, height: 316 });
  const mainCard = app.viewStyle("id:ac-main")!;
  expect(mainCard.backgroundColor).toBe("#ffffffff");
  expect(mainCard.borderWidths).toEqual([1, 1, 1, 1]);
  expect(mainCard.borderColors![0]).toBe("#f4d1d2ff");
  expect(mainCard.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(mainCard.boxShadow!.length).toBe(2);
  expect(app.layout("id:ac-main-body")).toMatchObject({ x: 41, y: 83, width: 818, height: 274 });
  expect(app.layout("id:ac-main-header")).toMatchObject({ x: 41, y: 83, width: 818, height: 23 });
  expect(app.layout("id:ac-main-header-left")).toMatchObject({ x: 41, y: 83, width: 732, height: 23 });
  expect(app.layout("id:ac-main-icon")).toMatchObject({ x: 41, y: 86, width: 16, height: 16 });
  expect(app.layout("id:ac-main-title")).toMatchObject({ x: 65, y: 83, width: 141, height: 23 });
  expect(app.layout("id:ac-main-header-right")).toMatchObject({ x: 781, y: 83, width: 78, height: 22 });
  expect(app.layout("id:ac-main-risk")).toMatchObject({ x: 781, y: 83, width: 78, height: 22 });
  expect(app.shows("id:ac-main-status")).toBe(false);
  const riskBadge = app.viewStyle("id:ac-main-risk")!;
  expect(riskBadge.backgroundColor).toBe("#bf23281f");
  expect(riskBadge.borderColors![0]).toBe("#f4d1d2ff");
  expect(riskBadge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);

  // Scope lines, parameter rows (editable input and static mono value), session and actions.
  expect(app.layout("id:ac-main-scope")).toMatchObject({ x: 41, y: 118, width: 818, height: 66 });
  expect(app.layout("id:ac-main-scope-0")).toMatchObject({ x: 41, y: 118, width: 818, height: 19 });
  expect(app.layout("id:ac-main-scope-1")).toMatchObject({ x: 41, y: 141, width: 818, height: 20 });
  expect(app.layout("id:ac-main-scope-2")).toMatchObject({ x: 41, y: 165, width: 818, height: 19 });
  expect(app.texts("id:ac-main-scope-0")).toEqual(["· shell.exec"]);
  expect(app.layout("id:ac-main-params")).toMatchObject({ x: 41, y: 196, width: 818, height: 85 });
  expect(app.layout("id:ac-main-param-command")).toMatchObject({ x: 41, y: 196, width: 818, height: 48 });
  expect(app.layout("id:ac-main-param-command-left")).toMatchObject({ x: 53, y: 210, width: 546, height: 20 });
  expect(app.layout("id:ac-main-param-command-key")).toMatchObject({ x: 53, y: 210, width: 51, height: 20 });
  expect(app.layout("id:ac-main-param-command-description")).toMatchObject({ x: 110, y: 210, width: 122, height: 20 });
  expect(app.layout("id:ac-main-param-command-input")).toMatchObject({ x: 607, y: 204, width: 240, height: 32 });
  expect(app.layout("id:ac-main-param-timeout")).toMatchObject({ x: 41, y: 244, width: 818, height: 37 });
  expect(app.layout("id:ac-main-param-timeout-key")).toMatchObject({ x: 53, y: 253, width: 51, height: 20 });
  expect(app.layout("id:ac-main-param-timeout-description")).toMatchObject({ x: 110, y: 253, width: 72, height: 20 });
  expect(app.layout("id:ac-main-param-timeout-value")).toMatchObject({ x: 825, y: 253, width: 22, height: 20 });
  expect(app.layout("id:ac-main-session")).toMatchObject({ x: 41, y: 281, width: 818, height: 34 });
  expect(app.layout("id:ac-main-session-checkbox")).toMatchObject({ x: 41, y: 295, width: 818, height: 20 });
  expect(app.layout("id:ac-main-actions")).toMatchObject({ x: 41, y: 315, width: 818, height: 42 });
  expect(app.layout("id:ac-main-decline")).toMatchObject({ x: 677, y: 329, width: 77, height: 28 });
  expect(app.layout("id:ac-main-approve")).toMatchObject({ x: 762, y: 329, width: 97, height: 28 });

  // Typography.
  const titleSpan = app.spanStyle("id:ac-main-title >> text:Run shell command >> nth=0")!;
  expect(titleSpan.fontSize).toBe(15);
  expect(titleSpan.fontWeight).toBe(600);
  expect(titleSpan.lineHeight).toBeCloseTo(22.5, 1);
  expect(titleSpan.color).toBe("#09090bff");
  const scopeSpan = app.spanStyle("id:ac-main-scope-0 >> text:· shell.exec >> nth=0")!;
  expect(scopeSpan.fontSize).toBe(13);
  expect(scopeSpan.fontWeight).toBe(400);
  expect(scopeSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(scopeSpan.color).toBe("#323236ff");
  expect(scopeSpan.fontFamily).toContain("monospace");
  const keySpan = app.spanStyle("id:ac-main-param-command-key >> text:command >> nth=0")!;
  expect(keySpan.fontSize).toBe(13);
  expect(keySpan.fontWeight).toBe(500);
  expect(keySpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(keySpan.color).toBe("#323236ff");
  expect(keySpan.fontFamily).toContain("monospace");
  const descSpan = app.spanStyle("id:ac-main-param-command-description >> text:Migration command >> nth=0")!;
  expect(descSpan.fontSize).toBe(13);
  expect(descSpan.fontWeight).toBe(400);
  expect(descSpan.color).toBe("#4c4c52ff");
  const valueSpan = app.spanStyle("id:ac-main-param-timeout-value >> text:30s >> nth=0")!;
  expect(valueSpan.fontSize).toBe(13);
  expect(valueSpan.fontWeight).toBe(500);
  expect(valueSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(valueSpan.color).toBe("#09090bff");
  expect(valueSpan.fontFamily).toContain("monospace");

  // Accessibility.
  expect(app.accessibility("id:ac-main-title")!.name).toBe("Run shell command");
  expect(app.accessibility("id:ac-main-risk")!.name).toBe("High risk");
  expect(app.accessibility("id:ac-main-decline")!.label).toBe("Decline");
  expect(app.accessibility("id:ac-main-approve")!.label).toBe("Approve");
  expect(app.accessibility("id:ac-main-param-command-input")!.label).toBe("command");
  const sessionAcc = app.accessibility("id:ac-main-session-checkbox")!;
  expect(sessionAcc.role).toBe("checkbox");
  expect(sessionAcc.label).toBe("Always allow for this session");
  expect(sessionAcc.checked).toBe("false");

  // Low risk: plain card edge, neutral badge, same actions.
  expect(app.layout("id:ac-low")).toMatchObject({ x: 20, y: 392, width: 860, height: 161 });
  expect(app.viewStyle("id:ac-low")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:ac-low-icon")).toMatchObject({ x: 41, y: 416, width: 16, height: 16 });
  expect(app.layout("id:ac-low-title")).toMatchObject({ x: 65, y: 413, width: 157, height: 22 });
  expect(app.layout("id:ac-low-risk")).toMatchObject({ x: 770, y: 413, width: 89, height: 22 });
  expect(app.accessibility("id:ac-low-risk")!.name).toBe("Low risk");
  expect(app.layout("id:ac-low-actions")).toMatchObject({ x: 41, y: 490, width: 818, height: 42 });
  expect(app.layout("id:ac-low-decline")).toMatchObject({ x: 677, y: 504, width: 77, height: 28 });
  expect(app.layout("id:ac-low-approve")).toMatchObject({ x: 762, y: 504, width: 97, height: 28 });

  // Medium risk: border-strong edge, warning badge, static parameter value.
  expect(app.layout("id:ac-medium")).toMatchObject({ x: 20, y: 567, width: 860, height: 209 });
  expect(app.viewStyle("id:ac-medium")!.borderColors![0]).toBe("#d4d4d8ff");
  expect(app.layout("id:ac-medium-icon")).toMatchObject({ x: 41, y: 591, width: 16, height: 16 });
  expect(app.layout("id:ac-medium-risk")).toMatchObject({ x: 768, y: 588, width: 91, height: 22 });
  expect(app.accessibility("id:ac-medium-risk")!.name).toBe("Medium risk");
  expect(app.layout("id:ac-medium-param-replicas")).toMatchObject({ x: 41, y: 678, width: 818, height: 35 });
  expect(app.layout("id:ac-medium-param-replicas-key")).toMatchObject({ x: 53, y: 686, width: 58, height: 19 });
  expect(app.layout("id:ac-medium-param-replicas-description")).toMatchObject({ x: 117, y: 686, width: 108, height: 19 });
  expect(app.layout("id:ac-medium-param-replicas-value")).toMatchObject({ x: 839, y: 686, width: 8, height: 19 });

  // Critical risk: danger edge + 1pt danger-border ring + color-mix background + destructive approve.
  expect(app.layout("id:ac-critical")).toMatchObject({ x: 20, y: 790, width: 860, height: 209 });
  const critical = app.viewStyle("id:ac-critical")!;
  expect(critical.backgroundColor).toBe("#fef9f9ff");
  expect(critical.borderColors![0]).toBe("#ce2d32ff");
  expect(critical.boxShadow!.length).toBe(3);
  expect(critical.boxShadow![2]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 1, color: "#f4d1d2ff" });
  expect(app.layout("id:ac-critical-icon")).toMatchObject({ x: 41, y: 814, width: 16, height: 16 });
  expect(app.layout("id:ac-critical-risk")).toMatchObject({ x: 770, y: 811, width: 89, height: 22 });
  expect(app.accessibility("id:ac-critical-risk")!.name).toBe("Critical");
  expect(app.layout("id:ac-critical-param-confirm")).toMatchObject({ x: 41, y: 901, width: 818, height: 35 });
  expect(app.layout("id:ac-critical-decline")).toMatchObject({ x: 677, y: 950, width: 77, height: 28 });
  expect(app.layout("id:ac-critical-approve")).toMatchObject({ x: 762, y: 950, width: 97, height: 28 });
  const destructiveApprove = app.viewStyle("id:ac-critical-approve")!;
  expect(destructiveApprove.backgroundColor).toBe("#ce2d32ff");
  expect(destructiveApprove.cornerRadii).toEqual([6, 6, 6, 6]);

  // No risk level: shield-check secondary, no risk/status badges, default edge.
  expect(app.layout("id:ac-no-risk")).toMatchObject({ x: 20, y: 1013, width: 860, height: 107 });
  expect(app.viewStyle("id:ac-no-risk")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:ac-no-risk-icon")).toMatchObject({ x: 41, y: 1037, width: 16, height: 16 });
  expect(app.layout("id:ac-no-risk-title")).toMatchObject({ x: 65, y: 1034, width: 141, height: 23 });
  expect(app.layout("id:ac-no-risk-actions")).toMatchObject({ x: 41, y: 1057, width: 818, height: 42 });
  expect(app.shows("id:ac-no-risk-risk")).toBe(false);
  expect(app.shows("id:ac-no-risk-status")).toBe(false);

  // Approved: success badge, no edge override, no actions, editable parameter becomes static text.
  expect(app.layout("id:ac-approved")).toMatchObject({ x: 20, y: 1134, width: 860, height: 167 });
  expect(app.viewStyle("id:ac-approved")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:ac-approved-icon")).toMatchObject({ x: 41, y: 1158, width: 16, height: 16 });
  expect(app.layout("id:ac-approved-status")).toMatchObject({ x: 770, y: 1155, width: 89, height: 22 });
  expect(app.accessibility("id:ac-approved-status")!.name).toBe("Approved");
  expect(app.viewStyle("id:ac-approved-status")!.backgroundColor).toBe("#156f571f");
  expect(app.shows("id:ac-approved-actions")).toBe(false);
  expect(app.layout("id:ac-approved-param-grace")).toMatchObject({ x: 41, y: 1244, width: 818, height: 36 });
  expect(app.texts("id:ac-approved-param-grace-value")).toEqual(["10s"]);
  expect(app.shows("id:ac-approved-param-grace-input")).toBe(false);

  // Rejected: neutral Declined badge, muted icon, no actions, default edge.
  expect(app.layout("id:ac-rejected")).toMatchObject({ x: 20, y: 1315, width: 860, height: 119 });
  expect(app.viewStyle("id:ac-rejected")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:ac-rejected-icon")).toMatchObject({ x: 41, y: 1339, width: 16, height: 16 });
  expect(app.layout("id:ac-rejected-status")).toMatchObject({ x: 770, y: 1336, width: 89, height: 22 });
  expect(app.accessibility("id:ac-rejected-status")!.name).toBe("Declined");

  // Zh card: localized title, badge, labels and buttons.
  expect(app.layout("id:ac-zh")).toMatchObject({ x: 20, y: 1448, width: 860, height: 186 });
  expect(app.layout("id:ac-zh-title")).toMatchObject({ x: 65, y: 1469, width: 50, height: 23 });
  expect(app.texts("id:ac-zh-title")).toEqual(["执行终端命令"]);
  expect(app.layout("id:ac-zh-risk")).toMatchObject({ x: 821, y: 1469, width: 38, height: 22 });
  expect(app.accessibility("id:ac-zh-risk")!.name).toBe("高风险");
  expect(app.layout("id:ac-zh-actions")).toMatchObject({ x: 41, y: 1571, width: 818, height: 42 });
  expect(app.layout("id:ac-zh-decline")).toMatchObject({ x: 735, y: 1585, width: 41, height: 28 });
  expect(app.layout("id:ac-zh-approve")).toMatchObject({ x: 784, y: 1585, width: 75, height: 28 });
  expect(app.accessibility("id:ac-zh-decline")!.label).toBe("暂缓");
  expect(app.accessibility("id:ac-zh-approve")!.label).toBe("允许执行");
});

test("ToneApprovalCard edits parameters, toggles session approval, validates reject reasons and resets on pending", async () => {
  const app = await open("./entries/approval-card.tsx", { colorScheme: "light", width: 900, height: 3200, platform: "linux" });
  await app.waitFor("text:Run shell command", { timeout: 3000 });
  await app.wait(300);

  // Editable parameter keeps focus while the parent replaces the parameters array on each keystroke.
  await app.type("id:ac-main-param-command-input", " abc");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.endsWith("cmd tone migrate --apply abc"), { timeout: 2000 });
  await app.type("id:ac-main-param-command-input", " def");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.endsWith("cmd tone migrate --apply abc def"), { timeout: 2000 });
  expect(app.layout("id:ac-main-param-command-input")).toMatchObject({ x: 607, y: 204, width: 240, height: 32 });

  // Session checkbox routes approval to onApproveAlways; unchecked routes to onApprove.
  await app.press("id:ac-main-session-checkbox");
  await app.waitUntil(() => app.accessibility("id:ac-main-session-checkbox")?.checked === "true", { timeout: 2000 });
  await app.press("id:ac-main-approve");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.startsWith("approved 0 · always 1 · rejected 0"), { timeout: 2000 });
  await app.press("id:ac-main-session-checkbox");
  await app.waitUntil(() => app.accessibility("id:ac-main-session-checkbox")?.checked === "false", { timeout: 2000 });
  await app.press("id:ac-main-approve");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.startsWith("approved 1 · always 1 · rejected 0"), { timeout: 2000 });

  // Decline with requireRejectReason opens the reject panel and hides the actions row.
  await app.press("id:ac-main-decline");
  await app.waitFor("id:ac-main-reject", { timeout: 2000 });
  expect(app.layout("id:ac-main-reject")).toMatchObject({ x: 41, y: 315, width: 818, height: 64 });
  expect(app.layout("id:ac-main-reject-row")).toMatchObject({ x: 41, y: 327, width: 818, height: 52 });
  expect(app.layout("id:ac-main-reject-input")).toMatchObject({ x: 51, y: 337, width: 638, height: 32 });
  expect(app.layout("id:ac-main-reject-buttons")).toMatchObject({ x: 697, y: 339, width: 152, height: 28 });
  expect(app.layout("id:ac-main-reject-cancel")).toMatchObject({ x: 697, y: 339, width: 69, height: 28 });
  expect(app.layout("id:ac-main-reject-confirm")).toMatchObject({ x: 772, y: 339, width: 77, height: 28 });
  expect(app.shows("id:ac-main-actions")).toBe(false);
  expect(app.accessibility("id:ac-main-reject-input")!.label).toBe("Reason for declining");
  expect(app.accessibility("id:ac-main-reject-confirm")!.disabled).toBe(true);

  // Submitting empty triggers the role=alert validation message and never calls onReject.
  await app.submit("id:ac-main-reject-input");
  await app.waitFor("id:ac-main-reject-error", { timeout: 2000 });
  expect(app.layout("id:ac-main-reject-error")).toMatchObject({ x: 41, y: 385, width: 818, height: 19 });
  expect(app.accessibility("id:ac-main-reject-error")!.role).toBe("alert");
  expect(app.texts("id:ac-main-reject-error")).toEqual(["Please enter a reason before declining."]);
  expect(app.texts("id:ac-log")[0]).toContain("rejected 0");
  expect(app.accessibility("id:ac-main-reject-confirm")!.disabled).toBe(true);

  // Typing a reason enables Confirm and clears the validation error; submitting forwards the trimmed reason.
  await app.type("id:ac-main-reject-input", "Too risky after 18:00");
  await app.waitUntil(() => app.accessibility("id:ac-main-reject-confirm")?.disabled === false, { timeout: 2000 });
  expect(app.shows("id:ac-main-reject-error")).toBe(false);
  await app.press("id:ac-main-reject-confirm");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.includes("rejected 1 · last Too risky after 18:00"), { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:ac-main-reject"), { timeout: 2000 });
  expect(app.shows("id:ac-main-actions")).toBe(true);

  // Reopening starts clean; Cancel closes without calling onReject.
  await app.press("id:ac-main-decline");
  await app.waitFor("id:ac-main-reject", { timeout: 2000 });
  expect(app.accessibility("id:ac-main-reject-confirm")!.disabled).toBe(true);
  await app.press("id:ac-main-reject-cancel");
  await app.waitUntil(() => !app.shows("id:ac-main-reject"), { timeout: 2000 });
  expect(app.shows("id:ac-main-actions")).toBe(true);
  expect(app.texts("id:ac-log")[0]).toContain("rejected 1");

  // Status transitions: approved hides actions/session and shows the success badge; returning to pending resets session and reject state.
  await app.press("id:ac-main-session-checkbox");
  await app.waitFor("id:ac-main-session", { timeout: 2000 });
  expect(app.accessibility("id:ac-main-session-checkbox")!.checked).toBe("true");
  await app.press("id:ac-main-decline");
  await app.waitFor("id:ac-main-reject", { timeout: 2000 });
  await app.press("id:ac-set-approved");
  await app.waitUntil(() => app.shows("id:ac-main-status"), { timeout: 2000 });
  expect(app.viewStyle("id:ac-main")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.accessibility("id:ac-main-status")!.name).toBe("Approved");
  expect(app.shows("id:ac-main-actions")).toBe(false);
  expect(app.shows("id:ac-main-session")).toBe(false);
  await app.press("id:ac-set-rejected");
  await app.waitUntil(() => app.accessibility("id:ac-main-status")?.name === "Declined", { timeout: 2000 });
  await app.press("id:ac-set-pending");
  await app.waitUntil(() => !app.shows("id:ac-main-status"), { timeout: 2000 });
  expect(app.viewStyle("id:ac-main")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.shows("id:ac-main-actions")).toBe(true);
  expect(app.shows("id:ac-main-session")).toBe(true);
  expect(app.accessibility("id:ac-main-session-checkbox")!.checked).toBe("false");
  expect(app.shows("id:ac-main-reject")).toBe(false);

  // Critical card approves through onApprove (counted) with its destructive button.
  await app.press("id:ac-critical-approve");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.startsWith("approved 2 · always 1 · rejected 1"), { timeout: 2000 });

  // Zh reject panel: localized label/placeholder/buttons, validation copy and reason forwarding.
  await app.press("id:ac-zh-decline");
  await app.waitFor("id:ac-zh-reject", { timeout: 2000 });
  expect(app.accessibility("id:ac-zh-reject-input")!.label).toBe("暂缓或拒绝原因");
  expect(app.accessibility("id:ac-zh-reject-cancel")!.label).toBe("取消");
  expect(app.accessibility("id:ac-zh-reject-confirm")!.label).toBe("确认暂缓");
  await app.submit("id:ac-zh-reject-input");
  await app.waitFor("id:ac-zh-reject-error", { timeout: 2000 });
  expect(app.texts("id:ac-zh-reject-error")).toEqual(["请填写暂缓原因后再提交"]);
  await app.type("id:ac-zh-reject-input", "稍后");
  await app.waitUntil(() => app.accessibility("id:ac-zh-reject-confirm")?.disabled === false, { timeout: 2000 });
  await app.press("id:ac-zh-reject-confirm");
  await app.waitUntil(() => app.texts("id:ac-log")[0]!.includes("rejected 2 · last 稍后"), { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:ac-zh-reject"), { timeout: 2000 });
  expect(app.texts("id:ac-log")[0]).toBe("approved 2 · always 1 · rejected 2 · last 稍后 · cmd tone migrate --apply abc def");
});

test("ToneApprovalCard follows dark tokens and stacks the reject panel and parameter inputs on narrow cards", async () => {
  const app = await open("./entries/approval-card.tsx", { colorScheme: "light", width: 900, height: 3200, platform: "linux" });
  await app.waitFor("text:Run shell command", { timeout: 3000 });
  await app.wait(300);

  // Dark tokens: risk edges, critical ring/mix background, default card border, title ink.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:ac-main")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:ac-main")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:ac-low")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:ac-medium")!.borderColors![0]).toBe("#3f3f44ff");
  const critical = app.viewStyle("id:ac-critical")!;
  expect(critical.backgroundColor).toBe("#2c1a1c9f");
  expect(critical.borderColors![0]).toBe("#cb3c41ff");
  expect(critical.boxShadow!.length).toBe(2);
  expect(critical.boxShadow![1]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 1, color: "#e5484d57" });
  expect(app.viewStyle("id:ac-approved")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:ac-main-title >> text:Run shell command >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:ac-main-scope-0 >> text:· shell.exec >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:ac-main-param-timeout-value >> text:30s >> nth=0")!.color).toBe("#fafafaff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:ac-main")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.viewStyle("id:ac-main")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:ac-critical")!.backgroundColor).toBe("#fef9f9ff");
  expect(app.spanStyle("id:ac-main-title >> text:Run shell command >> nth=0")!.color).toBe("#09090bff");

  // Narrow 390pt card: header wraps badges to a second line, title truncates, parameter input drops below its key, reject panel stacks.
  const narrow = await open("./entries/approval-card-narrow.tsx", { colorScheme: "light", width: 390, height: 900, platform: "linux" });
  await narrow.waitFor("text:Run shell command across every production workspace", { timeout: 3000 });
  await narrow.wait(300);
  expect(narrow.layout("id:acn")).toMatchObject({ x: 16, y: 16, width: 358, height: 373 });
  const narrowCard = narrow.viewStyle("id:acn")!;
  expect(narrowCard.backgroundColor).toBe("#fef9f9ff");
  expect(narrowCard.borderColors![0]).toBe("#ce2d32ff");
  expect(narrowCard.boxShadow!.length).toBe(3);
  expect(narrow.layout("id:acn-header")).toMatchObject({ x: 37, y: 37, width: 316, height: 53 });
  expect(narrow.layout("id:acn-header-left")).toMatchObject({ x: 37, y: 37, width: 316, height: 23 });
  expect(narrow.layout("id:acn-icon")).toMatchObject({ x: 37, y: 40, width: 16, height: 16 });
  expect(narrow.layout("id:acn-title")).toMatchObject({ x: 61, y: 37, width: 292, height: 23 });
  expect(narrow.layout("id:acn-header-right")).toMatchObject({ x: 37, y: 68, width: 89, height: 22 });
  expect(narrow.layout("id:acn-risk")).toMatchObject({ x: 37, y: 68, width: 89, height: 22 });
  expect(narrow.layout("id:acn-scope")).toMatchObject({ x: 37, y: 102, width: 316, height: 66 });
  expect(narrow.layout("id:acn-scope-0")).toMatchObject({ x: 37, y: 102, width: 316, height: 19 });
  expect(narrow.layout("id:acn-scope-1")).toMatchObject({ x: 37, y: 125, width: 316, height: 20 });
  expect(narrow.layout("id:acn-scope-2")).toMatchObject({ x: 37, y: 149, width: 316, height: 19 });
  expect(narrow.layout("id:acn-params")).toMatchObject({ x: 37, y: 180, width: 316, height: 112 });
  expect(narrow.layout("id:acn-param-command")).toMatchObject({ x: 37, y: 180, width: 316, height: 76 });
  expect(narrow.layout("id:acn-param-command-left")).toMatchObject({ x: 49, y: 188, width: 292, height: 20 });
  expect(narrow.layout("id:acn-param-command-key")).toMatchObject({ x: 49, y: 188, width: 51, height: 20 });
  expect(narrow.layout("id:acn-param-command-description")).toMatchObject({ x: 106, y: 188, width: 122, height: 20 });
  expect(narrow.layout("id:acn-param-command-input")).toMatchObject({ x: 49, y: 216, width: 292, height: 32 });
  expect(narrow.layout("id:acn-param-timeout")).toMatchObject({ x: 37, y: 256, width: 316, height: 36 });
  expect(narrow.layout("id:acn-param-timeout-left")).toMatchObject({ x: 49, y: 265, width: 262, height: 19 });
  expect(narrow.layout("id:acn-param-timeout-value")).toMatchObject({ x: 319, y: 265, width: 22, height: 19 });
  expect(narrow.layout("id:acn-session")).toMatchObject({ x: 37, y: 292, width: 316, height: 34 });
  expect(narrow.layout("id:acn-session-checkbox")).toMatchObject({ x: 37, y: 306, width: 316, height: 20 });
  expect(narrow.layout("id:acn-actions")).toMatchObject({ x: 37, y: 326, width: 316, height: 42 });
  expect(narrow.layout("id:acn-decline")).toMatchObject({ x: 171, y: 340, width: 77, height: 28 });
  expect(narrow.layout("id:acn-approve")).toMatchObject({ x: 256, y: 340, width: 97, height: 28 });

  // Narrow reject panel: column layout with full-width input above the end-aligned buttons.
  await narrow.press("id:acn-decline");
  await narrow.waitFor("id:acn-reject", { timeout: 2000 });
  expect(narrow.layout("id:acn")).toMatchObject({ x: 16, y: 16, width: 358, height: 431 });
  expect(narrow.layout("id:acn-reject")).toMatchObject({ x: 37, y: 326, width: 316, height: 100 });
  expect(narrow.layout("id:acn-reject-row")).toMatchObject({ x: 37, y: 338, width: 316, height: 88 });
  expect(narrow.layout("id:acn-reject-input")).toMatchObject({ x: 47, y: 348, width: 296, height: 32 });
  expect(narrow.layout("id:acn-reject-buttons")).toMatchObject({ x: 47, y: 388, width: 296, height: 28 });
  expect(narrow.layout("id:acn-reject-cancel")).toMatchObject({ x: 191, y: 388, width: 69, height: 28 });
  expect(narrow.layout("id:acn-reject-confirm")).toMatchObject({ x: 266, y: 388, width: 77, height: 28 });
  await narrow.submit("id:acn-reject-input");
  await narrow.waitFor("id:acn-reject-error", { timeout: 2000 });
  expect(narrow.layout("id:acn-reject-error")).toMatchObject({ x: 37, y: 432, width: 316, height: 20 });
  expect(narrow.accessibility("id:acn-reject-error")!.role).toBe("alert");
});
