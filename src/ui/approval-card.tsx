/**
 * ToneApprovalCard — Tone UI's agent action-approval card on NSH Views,
 * ToneCard surface styles, ToneIcon, ToneBadge, ToneButton, ToneCheckbox,
 * ToneInput and `nsh/base` Collapsible (bucket B).
 *
 * Renders a raised card (20pt padding) with a risk-colored edge/ring/mix
 * background while pending, a shield + 15pt/600 title header, risk and
 * accepted/declined badges, mono scope lines, divided subtle parameter rows
 * (editable pending rows become sm end-aligned mono inputs), an optional
 * session-allow checkbox, a requiring-reason reject panel and the
 * Decline/Approve footer actions (critical risk approves with the destructive
 * variant). Returning to pending resets the session/reject state.
 *
 * NSH deviations are documented in `docs-site/src/content/api/approval-card.*.md`:
 * the bundled icon subset draws `triangle-alert` where Tone uses ShieldAlert,
 * reject reason Escape cancelling/auto-focus is unavailable (ToneInput owns
 * keys and exposes no ref), panel reveals use Collapsible layout springs, and
 * badges use the bundled 14pt icon size.
 */
import { effect, locale as nshLocale, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Collapsible } from "nsh/base";
import {
  approvalCardLook,
  cardStyle,
  read,
  type ToneApprovalRiskLevel,
  type ToneApprovalStatus,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneCheckbox } from "./checkbox";
import { ToneInput } from "./input";

export type { ToneApprovalRiskLevel, ToneApprovalStatus };

export interface ToneApprovalParameter {
  /** Parameter name shown in the mono key slot. */
  key: string;
  /** Current value; non-editable (or non-pending) rows show it as mono text. */
  value: string;
  /** Editable while pending with `onParameterChange`: renders a sm mono input. */
  editable?: boolean;
  /** Optional muted helper beside the key. */
  description?: string;
}

export interface ToneApprovalCardProps {
  /** Action title (15pt/600, single-line truncated). */
  title: string;
  /** Scope lines (mono 13pt secondary, one truncated line each). */
  scope?: ReadonlyArray<string>;
  /** Risk level: low / medium / high / critical drive edge, icon and badge. */
  riskLevel?: ToneApprovalRiskLevel;
  /** Parameter rows (key / value / editable / description). */
  parameters?: ReadonlyArray<ToneApprovalParameter>;
  /** Called with `(key, nextValue)` while an editable pending input changes. */
  onParameterChange?: (key: string, value: string) => void;
  /** Lifecycle status (default `"pending"`). */
  status?: ToneApprovalStatus;
  /** Approve callback (also after choosing "always allow" when no onApproveAlways is given). */
  onApprove?: () => void;
  /** Always-allow callback; when given (or allowSessionToggle) the session checkbox shows. */
  onApproveAlways?: () => void;
  /** Decline callback; receives a trimmed reason when `requireRejectReason` is on. */
  onReject?: (reason?: string) => void;
  /** Show the session-allow checkbox while pending even without `onApproveAlways`. */
  allowSessionToggle?: boolean;
  /** Override the session-allow checkbox label. */
  alwaysApproveLabel?: string;
  /** Require a non-empty reason through the reject panel before calling `onReject`. */
  requireRejectReason?: boolean;
  /** Override the reject reason placeholder. */
  rejectReasonPlaceholder?: string;
  /** Override the approve button label. */
  approveLabel?: string;
  /** Override the decline button label. */
  rejectLabel?: string;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Accessible label on the root (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Extra root style merged over the card surface. */
  style?: ViewStyle;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
}

export function ToneApprovalCard(props: ToneApprovalCardProps) {
  const alwaysSession = signal(false);
  const rejecting = signal(false);
  const rejectReason = signal("");
  const rejectValidationError = signal(false);
  const look = approvalCardLook({
    riskLevel: () => read(props.riskLevel),
    status: () => read(props.status),
    style: () => read(props.style),
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = () => String(props.locale ?? nshLocale() ?? "en");
  const isZh = () => resolvedLocale().trim().toLowerCase().startsWith("zh");
  const status = () => read(props.status) ?? "pending";
  const risk = () => read(props.riskLevel);
  const requireReject = () => !!read(props.requireRejectReason);
  const scopeLines = () => read(props.scope) ?? [];
  const params = () => read(props.parameters) ?? [];
  interface ParamDef {
    key: string;
    description?: string;
    editable: boolean;
  }
  const paramDefs = (): ReadonlyArray<ParamDef> =>
    (read(props.parameters) ?? []).map((p) => ({
      key: p.key,
      description: p.description,
      editable: !!p.editable,
    }));
  const paramSignature = (defs: ReadonlyArray<ParamDef>) =>
    JSON.stringify(defs.map((d) => [d.key, d.description ?? "", d.editable]));
  const rowDefs = signal<ReadonlyArray<ParamDef>>(paramDefs());
  let prevParamSig = paramSignature(rowDefs());
  const paramValue = (key: string) => params().find((p) => p.key === key)?.value ?? "";

  let prevStatus = status();
  effect(() => {
    const next = status();
    if (next === "pending" && prevStatus !== "pending") {
      alwaysSession.set(false);
      rejecting.set(false);
      rejectReason.set("");
      rejectValidationError.set(false);
    }
    prevStatus = next;
  });

  // Keep the parameter rows stable while values change (so an editable input
  // keeps focus while typing); only rebuild the rows when the structure changes.
  effect(() => {
    const defs = paramDefs();
    const sig = paramSignature(defs);
    if (sig !== prevParamSig) {
      prevParamSig = sig;
      rowDefs.set(defs);
    }
  });

  const rootStyle = (): ViewStyle => cardStyle({ variant: "raised", style: () => look.cardStyle });

  const riskLabel = () => {
    const level = risk();
    const zh = isZh();
    if (level === "low") return zh ? "低风险" : "Low risk";
    if (level === "medium") return zh ? "中风险" : "Medium risk";
    if (level === "high") return zh ? "高风险" : "High risk";
    return zh ? "高危操作" : "Critical";
  };

  const submitRejectReason = () => {
    const trimmed = rejectReason().trim();
    if (requireReject() && !trimmed) {
      rejectValidationError.set(true);
      return;
    }
    props.onReject?.(trimmed || undefined);
    rejecting.set(false);
    rejectReason.set("");
    rejectValidationError.set(false);
  };

  const closeReject = () => {
    rejecting.set(false);
    rejectReason.set("");
    rejectValidationError.set(false);
  };

  const handleRejectPress = () => {
    if (requireReject()) {
      rejecting.set(true);
    } else {
      props.onReject?.();
    }
  };

  const handleApprovePress = () => {
    if (alwaysSession() && props.onApproveAlways) props.onApproveAlways();
    else props.onApprove?.();
  };

  const showSessionOption = () =>
    status() === "pending" && (!!read(props.allowSessionToggle) || Boolean(props.onApproveAlways));

  const headerView = () => (
    <View testID={base("header")} style={look.headerStyle}>
      <View testID={base("header-left")} style={look.headerLeftStyle}>
        <View style={look.iconBoxStyle}>
          <ToneIcon testID={base("icon")} name={look.headerIcon} size={16} tint={look.headerIconTint} />
        </View>
        <Text testID={base("title")} style={look.titleStyle}>
          {props.title}
        </Text>
      </View>
      <View testID={base("header-right")} style={look.headerRightStyle}>
        {risk() ? (
          <ToneBadge
            testID={base("risk")}
            tone={look.riskBadgeTone}
            icon={
              risk() === "low"
                ? "shield-check"
                : risk() === "critical"
                  ? "triangle-alert"
                  : undefined
            }
            label={riskLabel()}
          />
        ) : null}
        {status() !== "pending" ? (
          <ToneBadge
            testID={base("status")}
            tone={status() === "approved" ? "success" : "neutral"}
            icon={status() === "approved" ? "check" : "circle-x"}
            label={
              status() === "approved"
                ? isZh()
                  ? "已批准"
                  : "Approved"
                : isZh()
                  ? "已拒绝"
                  : "Declined"
            }
          />
        ) : null}
      </View>
    </View>
  );

  const scopeView = () => {
    const lines = scopeLines();
    if (lines.length === 0) return null;
    return (
      <View testID={base("scope")} style={look.scopeStyle}>
        {lines.map((line, i) => (
          <Text testID={base(`scope-${i}`)} style={look.scopeLineStyle}>
            {`· ${line}`}
          </Text>
        ))}
      </View>
    );
  };

  const paramRow = (def: ParamDef, index: number) => {
    const editable = def.editable && status() === "pending" && props.onParameterChange !== undefined;
    return (
      <View testID={base(`param-${def.key}`)} style={look.paramRowStyle(index === 0)}>
        <View testID={base(`param-${def.key}-left`)} style={look.paramLeftStyle}>
          <Text testID={base(`param-${def.key}-key`)} style={look.paramKeyStyle}>
            {def.key}
          </Text>
          {def.description ? (
            <Text testID={base(`param-${def.key}-description`)} style={look.paramDescriptionStyle}>
              {def.description}
            </Text>
          ) : null}
        </View>
        {editable ? (
          <ToneInput
            testID={base(`param-${def.key}-input`)}
            size="sm"
            value={paramValue(def.key)}
            accessibilityLabel={def.key}
            wrapperStyle={look.paramInputWrapStyle}
            style={look.paramInputStyle}
            onChange={(e) => props.onParameterChange?.(def.key, e.value)}
          />
        ) : (
          <Text testID={base(`param-${def.key}-value`)} style={look.paramValueStyle}>
            {paramValue(def.key)}
          </Text>
        )}
      </View>
    );
  };

  const paramsView = () => {
    const list = rowDefs();
    if (list.length === 0) return null;
    return (
      <View testID={base("params")} style={look.paramsStyle}>
        {list.map((def, i) => paramRow(def, i))}
      </View>
    );
  };

  const sessionContent = (
    <View testID={base("session")} style={look.sessionWrapStyle}>
      <ToneCheckbox
        testID={base("session-checkbox")}
        checked={alwaysSession()}
        onCheckedChange={(checked) => alwaysSession.set(checked)}
        label={
          props.alwaysApproveLabel ??
          (isZh() ? "本次会话内始终允许同类操作" : "Always allow for this session")
        }
      />
    </View>
  );

  const rejectContent = (
    <View testID={base("reject")} style={look.rejectWrapStyle}>
      <View testID={base("reject-row")} style={look.rejectRowStyle}>
        <ToneInput
          testID={base("reject-input")}
          size="sm"
          value={rejectReason()}
          accessibilityLabel={isZh() ? "暂缓或拒绝原因" : "Reason for declining"}
          invalid={rejectValidationError()}
          wrapperStyle={look.rejectInputWrapStyle}
          placeholder={
            props.rejectReasonPlaceholder ??
            (isZh() ? "请说明暂缓或修改建议（必填）..." : "Reason or guidance (required)...")
          }
          onChange={(e) => {
            rejectReason.set(e.value);
            if (rejectValidationError() && e.value.trim()) rejectValidationError.set(false);
          }}
          onSubmit={() => submitRejectReason()}
        />
        <View testID={base("reject-buttons")} style={look.rejectButtonsStyle}>
          <ToneButton
            testID={base("reject-cancel")}
            variant="ghost"
            size="sm"
            label={isZh() ? "取消" : "Cancel"}
            onPress={closeReject}
          />
          <ToneButton
            testID={base("reject-confirm")}
            variant="destructive"
            size="sm"
            disabled={!rejectReason().trim()}
            label={isZh() ? "确认暂缓" : "Confirm"}
            onPress={submitRejectReason}
          />
        </View>
      </View>
      {rejectValidationError() ? (
        <Text testID={base("reject-error")} role="alert" style={look.rejectErrorStyle}>
          {isZh() ? "请填写暂缓原因后再提交" : "Please enter a reason before declining."}
        </Text>
      ) : null}
    </View>
  );

  const actionsContent = (
    <View testID={base("actions")} style={look.actionsRowStyle}>
      <ToneButton
        testID={base("decline")}
        variant="secondary"
        size="sm"
        label={props.rejectLabel ?? (isZh() ? "暂缓" : "Decline")}
        onPress={handleRejectPress}
      />
      <ToneButton
        testID={base("approve")}
        variant={risk() === "critical" ? "destructive" : "primary"}
        size="sm"
        icon="check"
        label={props.approveLabel ?? (isZh() ? "允许执行" : "Approve")}
        onPress={handleApprovePress}
      />
    </View>
  );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={rootStyle()}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
    >
      <View testID={base("body")} style={look.bodyStyle}>
        {headerView()}
        {scopeView()}
        {paramsView()}
        <Collapsible
          open={status() === "pending" && (!!read(props.allowSessionToggle) || Boolean(props.onApproveAlways))}
          reveal
          content={sessionContent}
        >
          <></>
        </Collapsible>
        <Collapsible
          open={status() === "pending" && rejecting() && requireReject()}
          reveal
          content={rejectContent}
        >
          <></>
        </Collapsible>
        <Collapsible
          open={status() === "pending" && !rejecting()}
          reveal
          content={actionsContent}
        >
          <></>
        </Collapsible>
      </View>
    </View>
  );
}

export const ApprovalCard = ToneApprovalCard;
export type ApprovalCardProps = ToneApprovalCardProps;
export type ApprovalParameter = ToneApprovalParameter;
export type ApprovalRiskLevel = ToneApprovalRiskLevel;
export type ApprovalStatus = ToneApprovalStatus;
export default ToneApprovalCard;
