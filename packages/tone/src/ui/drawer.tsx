/**
 * ToneDrawer — Tone UI's bottom drawer on `nsh/base` `Sheet` with the look
 * from `looks/drawer.ts`.
 *
 * A mobile-first bottom panel over the Tone scrim: rounded top corners,
 * grabber handle, optional 36pt icon tile + title/description header with a
 * ghost close button, a scrollable body (long content scrolls inside the
 * panel under an 88% default height cap) and a fixed trailing footer row.
 * `nsh/base` owns modal focus trap/return, Escape/back/backdrop cancel, drag
 * and swipe-down dismissal and detents; Tone defaults to swipe-to-close on
 * the drawer, adjustable detents, and reports cancel/close through
 * `onCancel`/`onOpenChange`.
 */
import { Scroll, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  Sheet,
  type OpenChangeReason,
  type SheetDetent,
} from "nsh/base";
import {
  dialogTextStyle,
  dialogTitleStyle,
  drawerLook,
  read,
  sheetGrabberHitStyle,
  sheetGrabberStyle,
  toneColor,
  type Live,
  type ToneDrawerMaxHeight,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";

export type { ToneDrawerMaxHeight };
export type ToneDrawerDetent = SheetDetent;
export type { OpenChangeReason };

export interface ToneDrawerProps {
  /** Controlled visibility. Without it the drawer owns it (start closed unless `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** Header title; also the drawer's accessible name unless `accessibilityLabel` is set. */
  title?: string;
  /** Supporting copy under the title. */
  description?: string;
  /** Leading Lucide icon in a 36pt neutral tile before the title/description. */
  icon?: ToneIconName;
  /** Drawer body between the header and the footer. Scrolls inside the panel by default. */
  children?: JSX.Element;
  /** Footer content in a trailing-aligned row (Cancel/Confirm actions). Stays visible at every detent. */
  footer?: JSX.Element;
  /** Show the header close button (default true). */
  showClose?: boolean;
  /** Accessible name of the close button (default `"Close"`). */
  closeLabel?: string;
  /** Show the grabber pill (default true on drawers). */
  showGrabber?: boolean;
  /** Accessible name of the grabber (default `"Drawer handle"`). */
  grabberLabel?: string;
  /** Escape and the Android back button close it (default true). */
  closeOnEscape?: boolean;
  /** A press on the backdrop closes it (default true). */
  closeOnBackdropPress?: boolean;
  /** Swiping the drawer down closes it (default **true** for drawers). */
  closeOnSwipe?: boolean;
  /** Initial keyboard focus goes to the first control (default true). */
  autoFocus?: boolean;
  /** Rest heights for the drawer (none: as tall as its content up to `maxHeight`). */
  detents?: SheetDetent[];
  /** Controlled rest detent. */
  detent?: SheetDetent;
  /** Initial detent (default the smallest). */
  defaultDetent?: SheetDetent;
  /** The user moved the drawer to another detent (drag or grabber). */
  onDetentChange?: (event: { detent: SheetDetent }) => void;
  /** Panel height cap in points or a percentage of the window (default `"88%"`). */
  maxHeight?: ToneDrawerMaxHeight;
  /** Wrap `children` in a vertical scroll viewport that shrinks inside the panel (default true). */
  scrollable?: boolean;
  /** It finished appearing. */
  onOpen?: () => void;
  /** It went away. */
  onClose?: () => void;
  /** The user tried to dismiss it (Escape, back, backdrop press, swipe). */
  onCancel?: () => void;
  /** It closed, or the app asked to close it; follow with `open` when controlled. */
  onOpenChange?: (event: { open: boolean; reason: OpenChangeReason }) => void;
  /** Accessible name (defaults to `title`, then `"Drawer"`). */
  accessibilityLabel?: string | null;
  testID?: string;
  /** Extra panel style over `sheetPanelStyle("bottom")` + drawer look. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra backdrop style over `tone-scrim`. */
  backdropStyle?: ViewStyle;
  /** Extra footer style. */
  footerStyle?: ViewStyle;
  /** Extra grabber touch-area style. */
  grabberStyle?: ViewStyle;
  /** Extra body style (scroll viewport when scrollable, body column otherwise). */
  bodyStyle?: ViewStyle;
}

/**
 * ToneDrawer: a bottom drawer with top-rounded paper, grabber, optional icon
 * tile header, scrollable body and fixed footer, wrapping `nsh/base` `Sheet`.
 */
export function ToneDrawer(props: ToneDrawerProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const showClose = () => props.showClose ?? true;
  const showGrabber = () => props.showGrabber ?? true;
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const look = drawerLook({
    maxHeight: () => props.maxHeight,
    icon: () => props.icon !== undefined,
    style: props.style,
  });

  const requestClose = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };

  const hasHeader = () =>
    props.title !== undefined || props.description !== undefined || props.icon !== undefined || showClose();

  return (
    <Sheet
      testID={props.testID}
      open={open()}
      side="bottom"
      closeOnEscape={props.closeOnEscape}
      closeOnBackdropPress={props.closeOnBackdropPress}
      closeOnSwipe={props.closeOnSwipe ?? true}
      autoFocus={props.autoFocus}
      detents={props.detents}
      detent={props.detent}
      defaultDetent={props.defaultDetent}
      onDetentChange={props.onDetentChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onOpenChange={(e) => {
        if (props.open === undefined) internalOpen.set(e.open);
        props.onOpenChange?.(e);
      }}
      accessibilityLabel={props.accessibilityLabel ?? props.title ?? "Drawer"}
      popupStyle={look.panelStyle}
      popupClass={props.class}
      backdropStyle={{ backgroundColor: toneColor("tone-scrim"), ...props.backdropStyle }}
      grabber={showGrabber()}
      grabberStyle={{ ...sheetGrabberHitStyle(), ...props.grabberStyle }}
      grabberContent={<View style={sheetGrabberStyle()} />}
      grabberAccessibilityLabel={props.grabberLabel ?? "Drawer handle"}
      footer={
        props.footer !== undefined ? (
          <View testID={id("footer")} style={{ ...look.footerStyle, ...props.footerStyle }}>
            {props.footer}
          </View>
        ) : undefined
      }
    >
      <View testID={id("content")} style={look.contentStyle}>
        {hasHeader() ? (
          <View testID={id("header")} style={look.headerStyle}>
            {props.icon !== undefined ? (
              <View testID={id("icon")} style={look.iconTileStyle}>
                <ToneIcon name={props.icon} size={18} tint={look.iconTint} />
              </View>
            ) : null}
            <View testID={id("copy")} style={look.copyStyle}>
              {props.title !== undefined ? (
                <Text testID={id("title")} style={dialogTitleStyle()}>
                  {props.title}
                </Text>
              ) : null}
              {props.description !== undefined ? (
                <Text testID={id("description")} style={dialogTextStyle()}>
                  {props.description}
                </Text>
              ) : null}
            </View>
            {showClose() ? (
              <ToneButton
                testID={id("close")}
                variant="ghost"
                size="icon-sm"
                icon="x"
                accessibilityLabel={props.closeLabel ?? "Close"}
                onPress={requestClose}
              />
            ) : null}
          </View>
        ) : null}
        {props.children !== undefined ? (
          props.scrollable !== false ? (
            <Scroll
              testID={id("body")}
              scrollbar={false}
              style={{ ...look.bodyScrollStyle, ...props.bodyStyle }}
              contentStyle={look.bodyContentStyle}
            >
              {props.children}
            </Scroll>
          ) : (
            <View testID={id("body")} style={{ ...look.bodyStyle, ...props.bodyStyle }}>
              {props.children}
            </View>
          )
        ) : null}
      </View>
    </Sheet>
  );
}

export default ToneDrawer;
