/**
 * ToneSheet — Tone UI's edge sheet on `nsh/base` `Sheet`.
 *
 * A panel attached to a screen edge (bottom by default; top/left/right too)
 * over the Tone scrim: `sheetPanelStyle` popover paper with inner corners
 * rounded, a grabber pill on bottom sheets, a title/description header with
 * a ghost close button, body content and a trailing footer row. Wraps the
 * base sheet's modal semantics: focus trap and return, Escape/back/backdrop
 * cancel, swipe-to-close on bottom sheets, optional detents and screen-reader
 * dialog naming.
 */
import { signal, Text, View, windowSize, type JSX, type ViewStyle } from "nsh";
import {
  Sheet,
  type OpenChangeReason,
  type SheetDetent,
} from "nsh/base";
import {
  dialogTextStyle,
  dialogTitleStyle,
  read,
  sheetGrabberHitStyle,
  sheetGrabberStyle,
  sheetPanelStyle,
  toneColor,
  type Live,
  type ToneSheetSide,
} from "../looks";
import { ToneButton } from "./button";

export type { ToneSheetSide };
export type ToneSheetDetent = SheetDetent;

export interface ToneSheetProps {
  /** Controlled visibility. Without it the sheet owns it (start closed unless `defaultOpen`). */
  open?: boolean;
  /** Open at first while `open` is not set. */
  defaultOpen?: boolean;
  /** The edge the panel slides from (default `"bottom"`). */
  side?: ToneSheetSide;
  /** Header title; also the sheet's accessible name unless `accessibilityLabel` is set. */
  title?: string;
  /** Supporting copy under the title. */
  description?: string;
  /** Sheet body between the header and the footer. */
  children?: JSX.Element;
  /** Footer content in a trailing-aligned row (Cancel/Confirm actions). Stays visible at every detent. */
  footer?: JSX.Element;
  /** Show the header close button (default true). */
  showClose?: boolean;
  /** Accessible name of the close button (default `"Close"`). */
  closeLabel?: string;
  /** Show the grabber pill (default true on bottom sheets). */
  showGrabber?: boolean;
  /** Accessible name of the grabber (default `"Sheet handle"`). */
  grabberLabel?: string;
  /** Width of a left/right sheet in points (default 360, capped to the window minus 48). */
  width?: number;
  /** Escape and the Android back button close it (default true). */
  closeOnEscape?: boolean;
  /** A press on the backdrop closes it (default true). */
  closeOnBackdropPress?: boolean;
  /** Swiping a bottom sheet down closes it (default false). */
  closeOnSwipe?: boolean;
  /** Initial keyboard focus goes to the first control (default true). */
  autoFocus?: boolean;
  /** Rest heights for a bottom sheet (none: as tall as its content). */
  detents?: SheetDetent[];
  /** Controlled rest detent. */
  detent?: SheetDetent;
  /** Initial detent (default the smallest). */
  defaultDetent?: SheetDetent;
  /** The user moved the sheet to another detent. */
  onDetentChange?: (e: { detent: SheetDetent }) => void;
  /** It finished appearing. */
  onOpen?: () => void;
  /** It went away. */
  onClose?: () => void;
  /** The user tried to dismiss it (Escape, back, backdrop press, swipe). */
  onCancel?: () => void;
  /** It closed, or the app asked to close it; follow with `open` when controlled. */
  onOpenChange?: (e: { open: boolean; reason: OpenChangeReason }) => void;
  accessibilityLabel?: string | null;
  /** Sheet root id; panel content `${testID}-content`, title `-title`, close `-close`, footer `-footer`. */
  testID?: string;
  /** Extra panel style over `sheetPanelStyle`. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra backdrop style over `tone-scrim`. */
  backdropStyle?: ViewStyle;
  /** Extra footer style. */
  footerStyle?: ViewStyle;
  /** Extra grabber touch-area style. */
  grabberStyle?: ViewStyle;
}

/**
 * ToneSheet: an edge sheet with Tone's paper panel, scrim, grabber pill,
 * header/body/footer slots and close button, wrapping `nsh/base` `Sheet`.
 */
export function ToneSheet(props: ToneSheetProps) {
  const internalOpen = signal(props.defaultOpen ?? false);
  const open = () => (props.open !== undefined ? props.open : internalOpen());
  const side = (): ToneSheetSide => props.side ?? "bottom";
  const horizontal = () => side() === "left" || side() === "right";
  const showClose = () => props.showClose ?? true;
  const showGrabber = () => props.showGrabber ?? side() === "bottom";

  const requestClose = () => {
    if (props.open === undefined) internalOpen.set(false);
    props.onOpenChange?.({ open: false, reason: "cancel" });
  };

  const panelStyle = (): ViewStyle => {
    const s = side();
    const width = Math.min(props.width ?? 360, Math.max(240, windowSize().width - 48));
    return {
      ...sheetPanelStyle(s),
      ...(horizontal() ? { width, maxWidth: "90%" } : {}),
      ...(read(props.style) ?? {}),
    };
  };

  const hasHeader = () => props.title !== undefined || props.description !== undefined || showClose();

  return (
    <Sheet
      testID={props.testID}
      open={open()}
      side={side()}
      closeOnEscape={props.closeOnEscape}
      closeOnBackdropPress={props.closeOnBackdropPress}
      closeOnSwipe={props.closeOnSwipe}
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
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      popupStyle={panelStyle()}
      popupClass={props.class}
      backdropStyle={{ backgroundColor: toneColor("tone-scrim"), ...props.backdropStyle }}
      grabber={showGrabber()}
      grabberStyle={{ ...sheetGrabberHitStyle(), ...props.grabberStyle }}
      grabberContent={<View style={sheetGrabberStyle()} />}
      grabberAccessibilityLabel={props.grabberLabel ?? "Sheet handle"}
      footer={
        props.footer !== undefined ? (
          <View
            testID={props.testID ? `${props.testID}-footer` : undefined}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8, ...props.footerStyle }}
          >
            {props.footer}
          </View>
        ) : undefined
      }
    >
      <View testID={props.testID ? `${props.testID}-content` : undefined} style={{ gap: 12 }}>
        {hasHeader() ? (
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <View style={{ flexGrow: 1, flexShrink: 1, gap: 4 }}>
              {props.title !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-title` : undefined} style={dialogTitleStyle()}>
                  {props.title}
                </Text>
              ) : null}
              {props.description !== undefined ? (
                <Text testID={props.testID ? `${props.testID}-description` : undefined} style={dialogTextStyle()}>
                  {props.description}
                </Text>
              ) : null}
            </View>
            {showClose() ? (
              <ToneButton
                testID={props.testID ? `${props.testID}-close` : undefined}
                variant="ghost"
                size="icon-sm"
                icon="x"
                accessibilityLabel={props.closeLabel ?? "Close"}
                onPress={requestClose}
              />
            ) : null}
          </View>
        ) : null}
        {props.children}
      </View>
    </Sheet>
  );
}

export default ToneSheet;
