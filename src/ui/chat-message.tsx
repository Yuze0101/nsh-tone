/**
 * ToneChatMessage — Tone UI's conversation message on NSH Views, Text,
 * ToneBadge, ToneAlert, ToneButton and ToneCopyButton (bucket B).
 *
 * Three roles: `system` (centred subtle note pill), `user` (end-aligned
 * header + max-w-xl subtle bubble + footer) and `assistant` (header, optional
 * meta slot, ink content with an inline pulsing streaming caret, aborted
 * badge, destructive error alert with Retry, citations and a footer with copy,
 * Regenerate, actions and a far-end tabular timestamp).
 *
 * NSH deviations are documented in `docs-site/src/content/api/chat-message.*.md`:
 * there are no `note`/`article` roles (roots are plain Views, optional
 * `accessibilityLabel`), mount/footer motion is static, the caret pulses with
 * `animate-pulse`, and the bundled icon subset uses `refresh-cw` where Tone
 * draws `rotate-ccw`.
 */
import {
  locale as nshLocale,
  reduceMotion,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { read, type Live } from "../looks/common";
import {
  chatMessageLook,
  type ToneChatMessageRole,
  type ToneChatMessageStatus,
} from "../looks/chat-message";
import { ToneAlert } from "./alert";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneCopyButton } from "./copy-button";

export type { ToneChatMessageRole, ToneChatMessageStatus };

export interface ToneChatMessageProps {
  /** Message role: `"user"`, `"assistant"` (default when omitted at runtime) or `"system"`. */
  role: ToneChatMessageRole;
  /** Message content: a string (styled) or custom JSX rendered as given. */
  content: string | JSX.Element;
  /** Optional sender display name above the header/bubble. */
  author?: string | JSX.Element;
  /** Optional avatar element rendered alongside the header. */
  avatar?: JSX.Element;
  /** Optional metadata slot (e.g. reasoning panel, tool trace) above assistant content. */
  meta?: JSX.Element;
  /** Optional citations/sources slot below assistant content. */
  citations?: JSX.Element;
  /** Optional timestamp (tabular, muted, 13pt). */
  timestamp?: string;
  /** Streaming state: assistant content shows the pulsing caret and hides the footer/error. */
  streaming?: Live<boolean | undefined>;
  /** Lifecycle status for aborted or failed generations (default `"normal"`). */
  status?: Live<ToneChatMessageStatus | undefined>;
  /** Optional error copy shown when `status === "error"` or provided directly (default localized). */
  error?: string | JSX.Element;
  /** Retry callback: inline Retry in the error alert, Regenerate in the footer otherwise. */
  onRetry?: () => void;
  /** Trailing action slot in the footer. */
  actions?: JSX.Element;
  /** When given, a ghost sm ToneCopyButton is rendered in the footer. */
  copyText?: string;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name on the root (NSH addition; Tone has no wrapper attribute). */
  accessibilityLabel?: string | null;
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Extra root style over the role layout. */
  style?: Live<ViewStyle | undefined>;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
}

const hasNode = (node: unknown): boolean =>
  node !== undefined && node !== null && node !== false && node !== "";

export function ToneChatMessage(props: ToneChatMessageProps) {
  const look = chatMessageLook({
    role: () => read(props.role) as ToneChatMessageRole,
    style: () => read(props.style),
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => resolvedLocale().trim().toLowerCase().startsWith("zh");
  const status = () => (read(props.status) ?? "normal") as ToneChatMessageStatus;
  const streaming = () => Boolean(read(props.streaming));
  const role = () => (read(props.role) ?? "assistant") as ToneChatMessageRole;

  const caretView = () => (
    <View
      testID={base("caret")}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      class={reduceMotion() ? "" : "animate-pulse"}
      style={look.caretStyle}
    />
  );

  const systemView = () => {
    const content = props.content;
    return (
      <View testID={base("pill")} style={look.systemPillStyle}>
        {typeof content === "string" ? (
          <Text testID={base("pill-text")} style={look.systemTextStyle}>
            {content}
          </Text>
        ) : (
          content
        )}
      </View>
    );
  };

  const userHeaderView = () => {
    const author = props.author;
    const avatar = props.avatar;
    if (!hasNode(author) && !hasNode(avatar)) return null;
    return (
      <View testID={base("header")} style={look.userHeaderStyle}>
        {hasNode(author) ? (
          typeof author === "string" ? (
            <Text testID={base("author")} style={look.authorStyle}>
              {author}
            </Text>
          ) : (
            author
          )
        ) : null}
        {hasNode(avatar) ? (
          <View testID={base("avatar")} style={look.avatarWrapStyle}>
            {avatar}
          </View>
        ) : null}
      </View>
    );
  };

  const userFooterView = () => {
    const copyText = props.copyText;
    const actions = props.actions;
    const timestamp = props.timestamp;
    if (!copyText && !hasNode(actions) && !timestamp) return null;
    return (
      <View testID={base("footer")} style={look.userFooterStyle}>
        {copyText ? (
          <ToneCopyButton
            testID={base("copy")}
            text={copyText}
            label={isZh() ? "复制" : "Copy"}
            copiedLabel={isZh() ? "已复制" : "Copied"}
            errorLabel={isZh() ? "复制失败" : "Copy failed"}
            variant="ghost"
            size="sm"
          />
        ) : null}
        {hasNode(actions) ? (
          <View testID={base("actions")} style={look.actionsSlotStyle}>
            {actions}
          </View>
        ) : null}
        {timestamp ? (
          <Text testID={base("timestamp")} style={look.timestampStyle}>
            {timestamp}
          </Text>
        ) : null}
      </View>
    );
  };

  const userView = () => {
    const content = props.content;
    return (
      <>
        {userHeaderView()}
        <View testID={base("bubble")} style={look.userBubbleStyle}>
          {typeof content === "string" ? (
            <Text testID={base("bubble-text")} style={look.userBubbleTextStyle}>
              {content}
            </Text>
          ) : (
            content
          )}
        </View>
        {userFooterView()}
      </>
    );
  };

  const assistantHeaderView = () => {
    const author = props.author;
    const avatar = props.avatar;
    if (!hasNode(author) && !hasNode(avatar)) return null;
    return (
      <View testID={base("header")} style={look.assistantHeaderStyle}>
        {hasNode(avatar) ? (
          <View testID={base("avatar")} style={look.avatarWrapStyle}>
            {avatar}
          </View>
        ) : null}
        {hasNode(author) ? (
          typeof author === "string" ? (
            <Text testID={base("author")} style={look.authorStyle}>
              {author}
            </Text>
          ) : (
            author
          )
        ) : null}
      </View>
    );
  };

  const assistantContentView = () => {
    const content = props.content;
    if (typeof content === "string") {
      return (
        <Text
          testID={base("content-text")}
          accessibilityLabel={streaming() ? content : undefined}
          style={look.assistantTextStyle}
        >
          {content}
          {streaming() ? caretView() : null}
        </Text>
      );
    }
    return (
      <>
        {content}
        {streaming() ? (
          <View testID={base("caret-wrap")} style={look.caretWrapStyle}>
            {caretView()}
          </View>
        ) : null}
      </>
    );
  };

  const assistantErrorView = () => {
    const error = props.error;
    return (
      <ToneAlert tone="destructive" locale={resolvedLocale()} testID={base("error")}>
        <View testID={base("error-row")} style={look.errorRowStyle}>
          {typeof error === "string" ? (
            <Text testID={base("error-text")} style={look.errorTextStyle}>
              {error}
            </Text>
          ) : hasNode(error) ? (
            error!
          ) : (
            <Text testID={base("error-text")} style={look.errorTextStyle}>
              {isZh() ? "生成失败，请重试。" : "Generation failed. Please retry."}
            </Text>
          )}
          {props.onRetry ? (
            <ToneButton
              testID={base("retry")}
              variant="secondary"
              size="sm"
              icon="refresh-cw"
              label={isZh() ? "重试" : "Retry"}
              onPress={props.onRetry}
            />
          ) : null}
        </View>
      </ToneAlert>
    );
  };

  const assistantFooterView = () => {
    const copyText = props.copyText;
    const actions = props.actions;
    const timestamp = props.timestamp;
    const onRetry = props.onRetry;
    if (streaming()) return null;
    if (!copyText && !hasNode(actions) && !timestamp && !onRetry) return null;
    const hasError = status() === "error" || hasNode(props.error);
    return (
      <View testID={base("footer")} style={look.assistantFooterStyle}>
        {copyText ? (
          <ToneCopyButton
            testID={base("copy")}
            text={copyText}
            label={isZh() ? "复制" : "Copy"}
            copiedLabel={isZh() ? "已复制" : "Copied"}
            errorLabel={isZh() ? "复制失败" : "Copy failed"}
            variant="ghost"
            size="sm"
          />
        ) : null}
        {onRetry && !hasError ? (
          <ToneButton
            testID={base("regenerate")}
            variant="ghost"
            size="sm"
            icon="refresh-cw"
            label={isZh() ? "重新生成" : "Regenerate"}
            onPress={onRetry}
          />
        ) : null}
        {hasNode(actions) ? (
          <View testID={base("actions")} style={look.actionsSlotStyle}>
            {actions}
          </View>
        ) : null}
        {timestamp ? (
          <Text testID={base("timestamp")} style={look.assistantTimestampStyle}>
            {timestamp}
          </Text>
        ) : null}
      </View>
    );
  };

  const assistantView = () => {
    const meta = props.meta;
    const citations = props.citations;
    const st = status();
    const busy = streaming();
    const hasError = st === "error" || hasNode(props.error);
    return (
      <>
        {assistantHeaderView()}
        {hasNode(meta) ? (
          <View testID={base("meta")} style={look.metaStyle}>
            {meta}
          </View>
        ) : null}
        <View testID={base("content")} style={look.contentStyle}>
          {assistantContentView()}
        </View>
        {st === "aborted" && !busy ? (
          <View testID={base("aborted-wrap")} style={look.abortedWrapStyle}>
            <ToneBadge
              testID={base("aborted")}
              tone="neutral"
              label={isZh() ? "已中止生成" : "Generation stopped"}
            />
          </View>
        ) : null}
        {hasError && !busy ? assistantErrorView() : null}
        {hasNode(citations) && !busy ? (
          <View testID={base("citations")} style={look.citationsStyle}>
            {citations}
          </View>
        ) : null}
        {assistantFooterView()}
      </>
    );
  };

  const bodyView = () => {
    const r = role();
    if (r === "system") return systemView();
    if (r === "user") return userView();
    return assistantView();
  };

  const busyState = () => (role() === "assistant" && streaming() ? { busy: true } : undefined);

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      accessibilityState={busyState()}
    >
      {bodyView()}
    </View>
  );
}

export const ChatMessage = ToneChatMessage;
export type ChatMessageProps = ToneChatMessageProps;
export type ChatMessageRole = ToneChatMessageRole;
export type ChatMessageStatus = ToneChatMessageStatus;
export default ToneChatMessage;
