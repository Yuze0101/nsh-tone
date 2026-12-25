/**
 * ToneQrCode — Tone UI's QR code on NSH (bucket C: TS encoder + Canvas).
 *
 * A zero-dependency ISO/IEC 18004 byte-mode encoder (versions 1–10, ECC
 * L/M/Q/H, Reed–Solomon interleaving, BCH format/version info, eight-mask
 * penalty scoring) turns `value` (or Tone's site URL when empty) into a
 * matrix. The matrix is drawn on an NSH `Canvas` (no SVG) inside a light
 * paper frame: three finder eyes plus data modules in rounded, dots or
 * square style, a quiet zone of 4 modules by default (at least 2), and an
 * optional center logo in a badge (ECC upgrades to H; the center cutout is
 * at most 22% of the matrix width so recovery stays scannable). With
 * `invertOnDark` off (default) the frame stays on light tokens even in dark
 * mode so cameras can scan it.
 *
 * An optional caption and a compact export button sit beneath the frame.
 * NSH has no browser download: pressing the button serializes the code to a
 * standalone SVG string (`serializeQrCodeSvg`) and hands it to `onExport`, or
 * copies it to the clipboard when no handler is given. Payloads beyond V10
 * byte capacity render a role="alert" danger panel (title, byte/limit detail
 * and 20pt glyph) and report an Error to `onError` instead of truncating.
 */
import {
  Canvas,
  Clipboard,
  computed,
  effect,
  locale as nshLocale,
  signal,
  Text,
  View,
  type CanvasRenderingContext2D,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import {
  drawQrCode,
  encodeQrMatrix,
  read,
  resolveQrCodeDownloadFilename,
  resolveQrCodeEcc,
  resolveQrCodeExportLabel,
  resolveQrCodeLabel,
  resolveQrCodeOverflowDetail,
  resolveQrCodeOverflowTitle,
  resolveQrCodeQuietZone,
  resolveQrCodeStyle,
  resolveQrCodeValue,
  qrCodeErrorMessage,
  qrCodeLook,
  serializeQrCodeSvg,
  type Live,
  type ToneQrCodeEccLevel,
  type ToneQrCodeStyle,
} from "../looks";

export type { ToneQrCodeEccLevel, ToneQrCodeStyle };

export interface ToneQrCodeProps {
  /** Text or URL encoded into the QR matrix (empty falls back to Tone's site URL). */
  value: string;
  /** Visual size in points (default 168). */
  size?: number;
  /** Module geometry (default `"rounded"`). */
  moduleStyle?: ToneQrCodeStyle;
  /** ISO/IEC 18004 error correction level (default `"H"` when `logo` is set, else `"M"`). */
  errorCorrectionLevel?: ToneQrCodeEccLevel;
  /** Quiet-zone width in modules (clamped to at least 2; default 4). */
  quietZone?: number;
  /** Follow the current theme on the frame; when false (default) keep light paper in dark mode for scanners. */
  invertOnDark?: boolean;
  /** Optional center emblem rendered inside a paper badge (upgrades ECC to H). */
  logo?: JSX.Element | JSX.Element[] | string | number | null;
  /** Optional caption shown beside the export button beneath the code. */
  caption?: JSX.Element | JSX.Element[] | string | number | null;
  /** Show the export button beneath the code. */
  downloadable?: boolean;
  /** Filename passed with the exported SVG (default `"tone-qr.svg"`). */
  downloadFilename?: string;
  /** Called with an Error when `value` exceeds ISO V10 byte capacity for the active ECC level. */
  onError?: (error: Error) => void;
  /** NSH extension: receives the serialized SVG and filename when the export button is pressed. */
  onExport?: (svg: string, filename: string) => void;
  /** Copy locale for labels and the overflow panel (`zh*` → Chinese; defaults to NSH locale). */
  locale?: string;
  /** Extra root style merged over the look. */
  style?: Live<ViewStyle | undefined>;
  className?: string;
  class?: string;
  /** Accessible name override for the code image (default `二维码：<value>` / `QR code for <value>`). */
  accessibilityLabel?: string | null;
  /** Accessible name alias. */
  ariaLabel?: string | null;
  /** Accessible name alias. */
  "aria-label"?: string;
  /** Extra reader description for the code image (NSH extension). */
  accessibilityDescription?: string | null;
  /** Root id; suffixes `-frame`, `-canvas`, `-logo-overlay`, `-logo`, `-caption-row`, `-caption`, `-download`, `-download-text`, `-error`, `-error-icon`, `-error-title`, `-error-detail`. */
  testID?: string;
}

/**
 * ToneQrCode: Canvas QR code with byte-mode encoder, three module styles,
 * light-paper dark-mode pinning, logo badge with ECC-H cutout, caption,
 * SVG export and localized overflow alert.
 */
export function ToneQrCode(props: ToneQrCodeProps) {
  const hovered = signal(false);
  const locale = () => String(props.locale ?? nshLocale() ?? "en");
  const hasLogo = (): boolean => props.logo !== undefined && props.logo !== null;
  const hasCaption = (): boolean => props.caption !== undefined && props.caption !== null;
  const hasFooter = (): boolean => hasCaption() || !!props.downloadable;
  const effectiveEcc = (): ToneQrCodeEccLevel => resolveQrCodeEcc(props.errorCorrectionLevel, hasLogo());
  const encoded = computed(() => encodeQrMatrix(resolveQrCodeValue(props.value), effectiveEcc()));

  const look = qrCodeLook({
    size: () => props.size,
    invertOnDark: () => props.invertOnDark,
    style: () => read(props.style),
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const accessibleName = () =>
    props.accessibilityLabel ??
    props.ariaLabel ??
    props["aria-label"] ??
    resolveQrCodeLabel(props.value, locale());

  effect(() => {
    const enc = encoded();
    if (!enc.ok) {
      const handler = props.onError;
      if (handler) handler(new Error(qrCodeErrorMessage(enc)));
    }
  });

  const doExport = () => {
    const enc = encoded();
    if (!enc.ok) return;
    const filename = resolveQrCodeDownloadFilename(props.downloadFilename);
    const pal = look.palette();
    const svg = serializeQrCodeSvg({
      matrix: enc.matrix,
      quietZone: resolveQrCodeQuietZone(props.quietZone),
      moduleStyle: resolveQrCodeStyle(props.moduleStyle),
      foreground: pal.ink,
      background: pal.paper,
      pixelSize: look.size(),
      logoBoxPx: hasLogo() ? look.logoBox() : undefined,
    });
    if (props.onExport) {
      props.onExport(svg, filename);
      return;
    }
    Promise.resolve()
      .then(() => Clipboard.writeText(svg))
      .catch(() => {});
  };

  const renderDownload = () => (
    <Button
      testID={base("download")}
      accessibilityLabel={resolveQrCodeExportLabel(locale())}
      hitSlop={look.downloadHitSlop}
      onPress={doExport}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      style={look.downloadStyle}
      hoverStyle={look.downloadHoverStyle}
      activeStyle={look.downloadActiveStyle}
      focusVisibleStyle={look.downloadFocusVisibleStyle}
    >
      <View style={look.downloadContentStyle}>
        <ToneIcon
          name="download"
          size={look.downloadIconSize}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.downloadIconTint(hovered())}
        />
        <Text testID={base("download-text")} style={look.downloadLabelStyle(hovered())}>
          {resolveQrCodeExportLabel(locale())}
        </Text>
      </View>
    </Button>
  );

  return (
    <View testID={props.testID} class={props.className ?? props.class} style={look.rootStyle}>
      <If when={!encoded().ok}>
        {() => {
          const enc = encoded();
          if (enc.ok) return null;
          return (
            <View testID={base("error")} role="alert" style={look.errorStyle}>
              <View style={look.errorContentStyle}>
                <View style={look.errorIconWrapStyle}>
                  <ToneIcon
                    testID={base("error-icon")}
                    name="circle-alert"
                    size={look.errorIconSize}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.errorIconTint}
                  />
                </View>
                <Text testID={base("error-title")} style={look.errorTitleStyle}>
                  {resolveQrCodeOverflowTitle(locale())}
                </Text>
                <Text testID={base("error-detail")} style={look.errorDetailStyle}>
                  {resolveQrCodeOverflowDetail(enc, locale())}
                </Text>
              </View>
            </View>
          );
        }}
      </If>
      <If when={encoded().ok}>
        {() => (
          <>
            <View testID={base("frame")} style={look.frameStyle}>
              <Canvas
                testID={base("canvas")}
                role="image"
                accessibilityLabel={accessibleName()}
                accessibilityDescription={props.accessibilityDescription ?? undefined}
                accessible={true}
                focusable={false}
                style={look.canvasStyle}
                draw={(cx: CanvasRenderingContext2D, canvasSize: { width: number; height: number }) => {
                  const enc = encoded();
                  if (!enc.ok) return;
                  drawQrCode(cx, canvasSize.width, canvasSize.height, {
                    matrix: enc.matrix,
                    quietZone: resolveQrCodeQuietZone(props.quietZone),
                    moduleStyle: resolveQrCodeStyle(props.moduleStyle),
                    ink: look.palette().ink,
                    hasLogo: hasLogo(),
                  });
                }}
              />
              <If when={hasLogo()}>
                {() => (
                  <View testID={base("logo-overlay")} style={look.logoOverlayStyle}>
                    <View testID={base("logo")} style={look.logoBadgeStyle}>
                      {props.logo}
                    </View>
                  </View>
                )}
              </If>
            </View>
            <If when={hasFooter()}>
              {() => (
                <View testID={base("caption-row")} style={look.captionRowStyle}>
                  <If when={hasCaption()}>
                    {() => (
                      <If
                        when={typeof props.caption === "string" || typeof props.caption === "number"}
                        else={
                          <View testID={base("caption")}>
                            {props.caption}
                          </View>
                        }
                      >
                        {() => (
                          <Text testID={base("caption")} style={look.captionTextStyle}>
                            {String(props.caption)}
                          </Text>
                        )}
                      </If>
                    )}
                  </If>
                  <If when={!!props.downloadable}>{() => renderDownload()}</If>
                </View>
              )}
            </If>
          </>
        )}
      </If>
    </View>
  );
}

export const QrCode = ToneQrCode;
export type QrCodeProps = ToneQrCodeProps;
export type QrCodeStyle = ToneQrCodeStyle;
export type QrCodeEccLevel = ToneQrCodeEccLevel;

export default ToneQrCode;
