/**
 * ToneStatusView — Tone UI's borderless status / empty well on NSH Views,
 * Text, Canvas and ToneButton.
 *
 * Renders Tone's `.tone-status-view` (see `statusViewLook`): a centred column
 * on `tone-bg-subtle` with 16pt continuous corners and 24/40pt padding (16/24
 * compact). Steps present a 96×64 architectural illustration drawn on NSH
 * Canvas (six status presets; `illustration={false}` or `compact` shows a
 * 22pt glyph in a 36×36 box instead), an optional mono code, a 15pt/600 title,
 * a 14pt/400 muted description, an optional copyable trace-ID button (mono
 * chip, clipboard + check for 1.5s) and centred secondary/primary actions.
 * Titles, descriptions, codes and accessible names are localized (zh* →
 * Chinese) and every colour comes from theme tokens.
 */
import {
  cleanup,
  Clipboard,
  Canvas,
  signal,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import { read, statusViewLook, type Live } from "../looks";
import {
  drawStatusIllustration,
  STATUS_ILLUSTRATION_HEIGHT,
  STATUS_ILLUSTRATION_WIDTH,
  type StatusIllustrationVariant,
} from "../looks/status-illustration";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type ToneStatusKind = "empty" | "404" | "403" | "500" | "offline" | "rate-limited";
export type ToneStatusRole = "alert" | "region" | "status" | "none";
export type ToneStatusIllustration = StatusIllustrationVariant;

export interface ToneStatusAction {
  /** Button label. */
  label: string;
  /** Press handler. */
  onClick: () => void;
  /** Optional leading glyph (bundled Lucide name, or JSX rendered before the label). */
  icon?: ToneIconName | JSX.Element;
}

export interface ToneStatusViewProps {
  /** Built-in status preset. */
  status: ToneStatusKind;
  /** Override the preset title (localized default per status). */
  title?: string;
  /** Override the preset description; pass `""` to hide it. */
  description?: string;
  /** Override the preset code badge (empty omits the code unless set). */
  code?: string;
  /** Optional request trace ID; renders a copyable mono chip. */
  traceId?: string;
  /** Override the 96×64 illustration, or `false` for the compact icon glyph. */
  illustration?: ToneStatusIllustration | false;
  /** Primary action (filled ToneButton, sm, after the secondary action). */
  primaryAction?: ToneStatusAction;
  /** Secondary action (raised ToneButton, sm). */
  secondaryAction?: ToneStatusAction;
  /** Denser padding and the compact icon glyph instead of an illustration. */
  compact?: boolean;
  /** Override the accessibility role (`alert`, `region`, `status`, or `none`). */
  role?: ToneStatusRole;
  /** Copy locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name; defaults to the title for `region` role. */
  accessibilityLabel?: string | null;
  /** Extra style on the root well (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; illustration `-illustration` (`-illustration-wrap`), compact icon `-icon`, code `-code`, title `-title`, description `-description`, trace `-trace` (`-trace-label`, `-trace-value`, `-trace-icon`), actions `-actions`, buttons `-primary` / `-secondary`. */
  testID?: string;
}

interface StatusMeta {
  code: string;
  illustration: StatusIllustrationVariant;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  /** Compact-mode glyph from the bundled Lucide subset. */
  icon: ToneIconName;
}

const STATUS_META: Record<ToneStatusKind, StatusMeta> = {
  empty: {
    code: "EMPTY",
    illustration: "empty",
    titleZh: "暂无记录",
    titleEn: "No records yet",
    descZh: "创建第一条条目或调整筛选条件以查看内容。",
    descEn: "Create your first item or adjust filters to see results.",
    icon: "file-text",
  },
  "404": {
    code: "404",
    illustration: "not-found",
    titleZh: "页面不存在或已被移除",
    titleEn: "Resource not found",
    descZh: "请核对访问路径，或返回工作区首页继续。",
    descEn: "Verify the path or return to your workspace overview.",
    icon: "search",
  },
  "403": {
    code: "403",
    illustration: "forbidden",
    titleZh: "无权访问该资源",
    titleEn: "Access restricted",
    descZh: "当前账号缺少所需工作区权限，请联系管理员授权。",
    descEn: "Your role does not include access to this resource.",
    icon: "lock",
  },
  "500": {
    code: "500",
    illustration: "error",
    titleZh: "服务响应异常",
    titleEn: "Internal service error",
    descZh: "请求未能正常完成，可携带 Trace ID 重试或排查日志。",
    descEn: "Something went wrong on our side. Retry or share the Trace ID.",
    icon: "triangle-alert",
  },
  offline: {
    code: "OFFLINE",
    illustration: "offline",
    titleZh: "网络连接已断开",
    titleEn: "You are offline",
    descZh: "检查本地网络或代理配置，连接恢复后将自动同步。",
    descEn: "Check your connection. Local edits will sync once back online.",
    icon: "plug",
  },
  "rate-limited": {
    code: "429",
    illustration: "rate-limited",
    titleZh: "请求频率已达上限",
    titleEn: "Rate limit exceeded",
    descZh: "请稍候数秒后重试，或升级工作区并发配额。",
    descEn: "Wait a moment before retrying or review your workspace quota.",
    icon: "clock",
  },
};

const VIOLATION_STATUSES: ReadonlyArray<ToneStatusKind> = ["500", "403", "offline", "rate-limited"];

export function ToneStatusView(props: ToneStatusViewProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");
  const look = statusViewLook({ compact: () => props.compact, style: props.style });

  const copied = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  cleanup(clearTimer);

  const copyTrace = () => {
    const trace = props.traceId;
    if (!trace) return;
    Promise.resolve()
      .then(() => Clipboard.writeText(trace))
      .then((result) => {
        if (result === "failed") return;
        clearTimer();
        copied.set(true);
        timer = setTimeout(() => {
          timer = undefined;
          copied.set(false);
        }, 1500);
      })
      .catch(() => undefined);
  };

  const meta = () => STATUS_META[props.status] ?? STATUS_META.empty;
  const displayTitle = () => props.title ?? (isZh() ? meta().titleZh : meta().titleEn);
  const displayDesc = () => props.description ?? (isZh() ? meta().descZh : meta().descEn);
  const displayCode = (): string | undefined =>
    props.code ?? (props.status === "empty" ? undefined : meta().code);
  const resolvedIllustration = (): StatusIllustrationVariant | null => {
    if (props.illustration === false) return null;
    if (props.illustration !== undefined) return props.illustration;
    return props.compact ? null : meta().illustration;
  };
  const resolvedRole = (): ToneStatusRole =>
    props.role ??
    (VIOLATION_STATUSES.includes(props.status)
      ? "alert"
      : props.status === "404"
        ? "region"
        : "status");
  const resolvedLabel = (): string | undefined => {
    if (props.accessibilityLabel !== undefined) return props.accessibilityLabel ?? undefined;
    return resolvedRole() === "region" ? displayTitle() : undefined;
  };

  const renderIllustration = (variant: StatusIllustrationVariant) => (
    <View testID={base("illustration-wrap")} style={look.illustrationWrapStyle}>
      <Canvas
        testID={base("illustration")}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.illustrationStyle}
        draw={(cx: any, { width, height }: { width: number; height: number }) => {
          cx.save();
          cx.scale(width / STATUS_ILLUSTRATION_WIDTH, height / STATUS_ILLUSTRATION_HEIGHT);
          drawStatusIllustration(cx, variant);
          cx.restore();
        }}
      />
    </View>
  );

  const renderPrimary = () => {
    const action = props.primaryAction!;
    if (action.icon === undefined) {
      return (
        <ToneButton
          testID={base("primary")}
          variant="primary"
          size="sm"
          label={action.label}
          onPress={() => action.onClick()}
        />
      );
    }
    const iconNode =
      typeof action.icon === "string" ? (
        <ToneIcon
          name={action.icon as ToneIconName}
          size={look.primaryGlyphSize}
          strokeWidth={1.5}
          absoluteStrokeWidth
          tint={look.primaryGlyphTint}
        />
      ) : (
        action.icon
      );
    return (
      <ToneButton
        testID={base("primary")}
        variant="primary"
        size="sm"
        accessibilityLabel={action.label}
        onPress={() => action.onClick()}
      >
        <View style={look.primaryRowStyle}>
          {iconNode}
          <Text style={look.primaryLabelStyle}>{action.label}</Text>
        </View>
      </ToneButton>
    );
  };

  const renderRoot = () => {
    const illustration = resolvedIllustration();
    const code = displayCode();
    const desc = displayDesc();
    const trace = props.traceId;
    const showActions = props.primaryAction !== undefined || props.secondaryAction !== undefined;
    return (
      <View
        testID={props.testID}
        role={resolvedRole()}
        accessibilityLabel={resolvedLabel()}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle}
      >
        {illustration !== null ? (
          renderIllustration(illustration)
        ) : (
          <View
            testID={base("icon")}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.iconWrapStyle}
          >
            <ToneIcon
              name={meta().icon}
              size={look.iconSize}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.iconTint}
            />
          </View>
        )}
        {code !== undefined && code !== "" ? (
          <Text testID={base("code")} style={look.codeStyle}>
            {code}
          </Text>
        ) : null}
        <Text testID={base("title")} style={look.titleStyle}>
          {displayTitle()}
        </Text>
        {desc !== "" ? (
          <Text testID={base("description")} style={look.descriptionStyle}>
            {desc}
          </Text>
        ) : null}
        {trace ? (
          <View testID={base("trace-wrap")} style={look.traceWrapStyle}>
            <ToneButton
              testID={base("trace")}
              variant="secondary"
              size="xs"
              style={look.traceButtonStyle}
            accessibilityLabel={
              copied()
                ? isZh()
                  ? `已复制 Trace ID：${trace}`
                  : `Trace ID copied: ${trace}`
                : isZh()
                  ? `复制 Trace ID：${trace}`
                  : `Copy trace ID: ${trace}`
            }
            onPress={copyTrace}
          >
              <View style={look.traceRowStyle}>
                <Text testID={base("trace-label")} style={look.traceLabelStyle}>
                  trace:
                </Text>
                <Text testID={base("trace-value")} style={look.traceValueStyle}>
                  {trace}
                </Text>
                <ToneIcon
                  testID={base("trace-icon")}
                  name={copied() ? "check" : "copy"}
                  size={look.traceIconSize}
                  strokeWidth={1.5}
                  absoluteStrokeWidth
                  tint={look.traceIconTint(copied())}
                />
              </View>
            </ToneButton>
          </View>
        ) : null}
        {showActions ? (
          <View testID={base("actions")} style={look.actionsStyle}>
            {props.secondaryAction ? (
              <ToneButton
                testID={base("secondary")}
                variant="secondary"
                size="sm"
                label={props.secondaryAction.label}
                onPress={() => props.secondaryAction!.onClick()}
              />
            ) : null}
            {props.primaryAction ? renderPrimary() : null}
          </View>
        ) : null}
      </View>
    );
  };

  return <>{renderRoot()}</>;
}

export const StatusView = ToneStatusView;
export type StatusKind = ToneStatusKind;
export type StatusViewProps = ToneStatusViewProps;
export default ToneStatusView;
