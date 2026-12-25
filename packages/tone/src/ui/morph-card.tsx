/**
 * ToneMorphCard — Tone UI's shared-element morphing card on NSH.
 *
 * A `.tone-card` trigger (title, optional mono meta, summary, optional badge)
 * opens into a centered floating dialog over the Tone scrim. The expansion
 * is a two-phase NSH `sharedBounds` move inside the Dialog layout root: a
 * full-card source clone sits exactly on the measured trigger for one frame,
 * then the panel takes over with the same `sharedBounds` key and the gentle
 * spring (320/34/1) so the card's bounds and corners glide into the panel
 * while its content crossfades. Reverse on close. When source and target
 * aspect ratios diverge past 1.25x the card switches to the clip/scale
 * guardrail (0.96 → 1 enter over 220ms, 0.97 exit over 110ms) so content is
 * never stretched; reduced motion fades 120ms and instant cuts.
 *
 * The dialog is NSH's base `Dialog` (modal focus trap/return, Escape and back
 * report `onCancel`, role dialog named by the title), so views beyond the
 * dialog stay outside the accessibility tree while it is up. The trigger
 * card stays mounted as an invisible placeholder to keep its layout height
 * and restore focus when the dialog closes. Scrim presses, the 28pt ghost
 * close button and Escape/back close it.
 */
import {
  cleanup,
  effect,
  locale as nshLocale,
  signal,
  Text,
  untracked,
  View,
  windowSize,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, Dialog } from "nsh/base";
import {
  MORPH_CARD_ENTER_PHASE_MS,
  MORPH_CARD_EXIT_MS,
  MORPH_CARD_GENTLE_SPRING,
  MORPH_CARD_SPRING_SETTLE_MS,
  morphCardLook,
  read,
  resolveMorphCardMode,
  type Live,
  type MorphCardRect,
  type ToneMorphCardMaxWidth,
  type ToneMorphCardMode,
  type ToneMorphCardPhase,
} from "../looks";
import { ToneIcon } from "../icons";

export type {
  ToneMorphCardMaxWidth,
  ToneMorphCardMode,
  ToneMorphCardPhase,
  MorphCardRect,
};

export type ToneMorphCardContent = string | JSX.Element;

export interface ToneMorphCardProps {
  /** Unique key for this card's shared bounds (scope is per component instance). */
  id: string;
  /** Card and dialog title; also the dialog's accessible name unless overridden. */
  title: string;
  /** Optional mono tabular metadata under the title, e.g. a date or version. */
  meta?: string;
  /** Preview content on the trigger card (string styled 14pt muted, or custom JSX). */
  summary: ToneMorphCardContent;
  /** Expanded content in the dialog body (string styled 14pt secondary, or custom JSX). */
  detail: ToneMorphCardContent;
  /** Optional trailing badge on the card header and dialog header. */
  badge?: ToneMorphCardContent;
  /** Controlled visibility. Without it the card manages its own open state. */
  open?: Live<boolean | undefined>;
  /** Called when the card opens or closes (trigger, close button, scrim, Escape/back). */
  onOpenChange?: (open: boolean) => void;
  /** Expanded panel maximum width: 384 / 448 / 512 / 576pt (default `md`). */
  maxWidth?: Live<ToneMorphCardMaxWidth | undefined>;
  /** Copy locale (`zh*` → 关闭, otherwise Close); defaults to NSH's locale. */
  locale?: Live<string | undefined>;
  /** Force RTL direction (NSH addition); when unset inferred from an RTL locale. */
  rtl?: Live<boolean | undefined>;
  className?: string;
  class?: string;
  /** Extra style merged over the root wrapper (the card fills its width). */
  style?: Live<ViewStyle | undefined>;
  /** Reader label override for the trigger and dialog. */
  accessibilityLabel?: string | null;
  /**
   * Test ID: trigger card `${testID}`, wrapper `${testID}-root`, dialog
   * `${testID}-dialog`, layer `${testID}-layer`, backdrop `${testID}-backdrop`,
   * source clone `${testID}-source`, panel `${testID}-panel`, panel header
   * `${testID}-panel-header`, panel title/meta/badge `${testID}-panel-title` /
   * `-panel-meta` / `-panel-badge`, close `${testID}-close`, detail
   * `${testID}-detail`, trigger header/title/meta/badge/summary
   * `${testID}-header` / `-title` / `-meta` / `-badge` / `-summary`.
   */
  testID?: string;
}

let morphCardSeq = 0;

export function ToneMorphCard(props: ToneMorphCardProps) {
  const instanceId = ++morphCardSeq;
  const sharedKey = `tone-morph-${instanceId}-${props.id}`;
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const look = morphCardLook({
    maxWidth: props.maxWidth,
    locale: uiLocale,
    rtl: props.rtl,
    style: props.style,
  });

  const internalOpen = signal(false);
  const open = () => {
    const controlled = read(props.open);
    return controlled !== undefined ? controlled : internalOpen();
  };

  let initiallyOpen = false;
  untracked(() => {
    initiallyOpen = open();
  });
  const phase = signal<ToneMorphCardPhase>(initiallyOpen ? "open" : "closed");
  const rect = signal<MorphCardRect>({ x: 0, y: 0, width: 0, height: 0 });
  const clip = signal(false);

  let triggerRef: ViewRef | null = null;
  let closeRef: ViewRef | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let runSeq = 0;
  let prevOpen = initiallyOpen;

  const closed = () => phase() === "closed";
  const sharedMode = () => !look.reduced && !clip();

  const isControlled = () => read(props.open) !== undefined;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const beginOpen = () => {
    const run = ++runSeq;
    clearTimer();
    const start = (measured: { pagePosition: { x: number; y: number }; bounds: { size: { width: number; height: number } } } | null) => {
      if (run !== runSeq || !open()) return;
      const measuredRect: MorphCardRect = measured
        ? {
            x: Number(measured.pagePosition.x ?? 0),
            y: Number(measured.pagePosition.y ?? 0),
            width: Number(measured.bounds.size.width ?? 0),
            height: Number(measured.bounds.size.height ?? 0),
          }
        : { x: 0, y: 0, width: 0, height: 0 };
      rect.set(measuredRect);
      const win = windowSize() as { width?: number; height?: number } | null | undefined;
      const mode = resolveMorphCardMode(
        measuredRect.width,
        measuredRect.height,
        Number(win?.width ?? 0),
        Number(win?.height ?? 0),
        look.maxWidth,
      );
      clip.set(mode === "clip");
      if (look.instant) {
        phase.set("open");
        return;
      }
      phase.set("pre");
      timer = setTimeout(() => {
        timer = undefined;
        if (run !== runSeq || !open()) return;
        phase.set("open");
      }, MORPH_CARD_ENTER_PHASE_MS);
    };
    const node = triggerRef;
    if (node) {
      node.measure().then(
        (measured) => start(measured as never),
        () => start(null),
      );
    } else {
      start(null);
    }
  };

  const beginClose = () => {
    const run = ++runSeq;
    clearTimer();
    if (phase() === "closed") return;
    const state = look.motionState;
    if (state.instant) {
      phase.set("closed");
      return;
    }
    const sharedClosing = !clip() && !state.reduced;
    const wait = sharedClosing ? MORPH_CARD_SPRING_SETTLE_MS : MORPH_CARD_EXIT_MS;
    const finish = () => {
      if (run !== runSeq || open()) return;
      phase.set("closing");
      timer = setTimeout(() => {
        timer = undefined;
        if (run !== runSeq || open()) return;
        phase.set("closed");
      }, wait);
    };
    if (sharedClosing && rect().width <= 0 && rect().height <= 0) {
      const node = triggerRef;
      if (node) {
        node.measure().then(
          (measured) => {
            if (run !== runSeq || open()) return;
            if (measured) {
              rect.set({
                x: Number(measured.pagePosition.x ?? 0),
                y: Number(measured.pagePosition.y ?? 0),
                width: Number(measured.bounds.size.width ?? 0),
                height: Number(measured.bounds.size.height ?? 0),
              });
            }
            finish();
          },
          () => finish(),
        );
      } else {
        finish();
      }
    } else {
      finish();
    }
  };

  // Drive open/close transitions from the current visibility, whether it was
  // changed by a press here or by a controlled `open` prop.
  effect(() => {
    const want = open();
    if (want === prevOpen) return;
    prevOpen = want;
    untracked(() => {
      if (want) beginOpen();
      else beginClose();
    });
  });

  // Keep the close button focused once the expanded panel exists (the source
  // clone phase has no focusable control for the modal's autoFocus to take).
  effect(() => {
    if (phase() !== "open") return;
    let alive = true;
    const focusTimer = setTimeout(() => {
      if (alive && phase() === "open") closeRef?.focus();
    }, 0);
    cleanup(() => {
      alive = false;
      clearTimeout(focusTimer);
    });
  });

  cleanup(() => {
    runSeq++;
    clearTimer();
  });

  const requestOpen = () => {
    if (open() || phase() !== "closed") return;
    if (!isControlled()) internalOpen.set(true);
    props.onOpenChange?.(true);
  };

  const requestClose = () => {
    if (!open() || phase() === "closing") return;
    if (!isControlled()) internalOpen.set(false);
    props.onOpenChange?.(false);
  };

  const renderBadge = (testID?: string) =>
    props.badge !== undefined ? (
      <View testID={testID} style={{ flexShrink: 0 }}>
        {typeof props.badge === "string" ? (
          <Text style={look.badgeTextStyle}>{props.badge}</Text>
        ) : (
          props.badge
        )}
      </View>
    ) : null;

  // The trigger's card content; `named` assigns the trigger's testIDs.
  const cardContent = (named: boolean) => (
    <>
      <View testID={named ? id("header") : undefined} style={look.cardHeaderStyle}>
        <View style={look.infoStackStyle}>
          <Text testID={named ? id("title") : undefined} style={look.titleStyle}>
            {props.title}
          </Text>
          {props.meta !== undefined ? (
            <Text testID={named ? id("meta") : undefined} style={look.metaStyle}>
              {props.meta}
            </Text>
          ) : null}
        </View>
        {renderBadge(named ? id("badge") : undefined)}
      </View>
      <View testID={named ? id("summary") : undefined} style={look.summaryWrapStyle}>
        {typeof props.summary === "string" ? (
          <Text style={look.summaryStyle}>{props.summary}</Text>
        ) : (
          props.summary
        )}
      </View>
    </>
  );

  const sourceClone = () => (
    <View
      testID={id("source")}
      sharedBounds={sharedKey}
      sharedTransition={MORPH_CARD_GENTLE_SPRING}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      focusable={false}
      style={look.sourceStyle(rect())}
    >
      {cardContent(false)}
    </View>
  );

  const panel = () => (
    <View
      testID={id("panel")}
      accessible={false}
      focusable={false}
      onPress={() => {}}
      sharedBounds={sharedMode() ? sharedKey : undefined}
      sharedTransition={sharedMode() ? MORPH_CARD_GENTLE_SPRING : undefined}
      style={{ ...look.panelStyle, ...look.panelMotionStyle(phase(), sharedMode()) }}
    >
      <View testID={id("panel-header")} style={look.panelHeaderStyle}>
        <View style={look.infoStackStyle}>
          <Text testID={id("panel-title")} style={look.panelTitleStyle}>
            {props.title}
          </Text>
          {props.meta !== undefined ? (
            <Text testID={id("panel-meta")} style={look.panelMetaStyle}>
              {props.meta}
            </Text>
          ) : null}
        </View>
        <View testID={id("panel-actions")} style={look.panelTrailingStyle}>
          {renderBadge(id("panel-badge"))}
          <Button
            testID={id("close")}
            ref={(node: ViewRef) => {
              closeRef = node;
            }}
            accessibilityLabel={look.closeLabel}
            onPress={requestClose}
            style={look.closeButtonStyle}
            hoverStyle={look.closeHoverStyle}
            activeStyle={look.closeActiveStyle}
            focusVisibleStyle={look.closeFocusVisibleStyle}
            hitSlop={look.closeHitSlop}
          >
            <ToneIcon
              name="x"
              size={look.closeGlyphSize}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.closeGlyphTint}
            />
          </Button>
        </View>
      </View>
      <View
        testID={id("detail")}
        style={{ ...look.detailStyle, ...look.detailMotionStyle(phase(), sharedMode()) }}
      >
        {typeof props.detail === "string" ? (
          <Text style={look.detailTextStyle}>{props.detail}</Text>
        ) : (
          props.detail
        )}
      </View>
    </View>
  );

  const onScrimPress = () => {
    if (phase() !== "closing") requestClose();
  };

  return (
    <>
      <View testID={id("root")} class={[props.className, props.class].filter(Boolean).join(" ") || undefined} style={look.rootStyle}>
        <View
          testID={props.testID}
          ref={(node: ViewRef) => {
            triggerRef = node;
          }}
          role={closed() ? "button" : undefined}
          focusable={closed()}
          accessible={closed() ? undefined : false}
          accessibilityLabel={props.accessibilityLabel ?? undefined}
          accessibilityState={closed() ? { hasPopup: true, expanded: false } : undefined}
          accessibilityElementsHidden={!closed()}
          importantForAccessibility={closed() ? undefined : "no-hide-descendants"}
          onPress={closed() ? requestOpen : undefined}
          style={closed() ? look.cardStyle : look.placeholderStyle}
          hoverStyle={closed() ? look.triggerHoverStyle : undefined}
          activeStyle={closed() ? look.triggerActiveStyle : undefined}
          focusVisibleStyle={closed() ? look.triggerFocusVisibleStyle : undefined}
        >
          {cardContent(true)}
        </View>
      </View>
      <If when={phase() !== "closed"}>
        {() => (
          <Dialog
            testID={id("dialog")}
            open
            animation="none"
            role="dialog"
            accessibilityLabel={props.accessibilityLabel ?? props.title}
            closeOnEscape={false}
            closeOnBackdropPress={false}
            closeOnSwipe={false}
            autoFocus={false}
            onCancel={requestClose}
            style={look.dialogStyle}
          >
            <View testID={id("layer")} style={look.layerStyle}>
              <View
                testID={id("backdrop")}
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                focusable={false}
                onPress={onScrimPress}
                style={{ ...look.scrimStyle, ...look.scrimMotionStyle(phase()) }}
              />
              <If when={sharedMode() && (phase() === "pre" || phase() === "closing")}>
                {() => sourceClone()}
              </If>
              <If when={!(sharedMode() && (phase() === "pre" || phase() === "closing"))}>
                {() => panel()}
              </If>
            </View>
          </Dialog>
        )}
      </If>
    </>
  );
}

export const MorphCard = ToneMorphCard;
export type MorphCardProps = ToneMorphCardProps;
export type MorphCardContent = ToneMorphCardContent;
export type MorphCardMaxWidth = ToneMorphCardMaxWidth;
export type MorphCardMode = ToneMorphCardMode;
export type MorphCardPhase = ToneMorphCardPhase;

export default ToneMorphCard;
