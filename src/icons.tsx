/**
 * NSH Tone icons: `ToneIcon` (59 Lucide icons on the 24 × 24 grid, stroked at
 * Tone's 1.5 line weight) and the 24 `ToneIcon*` named components (25 exports
 * with `ToneIcon`). Drawn natively on a `Canvas` with `Path2D`, tinted by a
 * theme colour (default `tone-ink`, reactive to theme/appearance changes).
 *
 * Sizes: 12 / 14 / 16 / 20 / 24 (`xs` / `sm` / `md` / `lg` / `xl`).
 * Lucide subset data: `generated/lucide-icons.ts` (Lucide v1.61.0, ISC).
 */
import { Canvas, Path2D, type ViewStyle } from "nsh";
import { toneColor } from "./theme";
import {
  LUCIDE_ICONS,
  type LucideElement,
  type LucideName,
} from "./generated/lucide-icons";
import {
  TONE_NATIVE_ICON_MAP,
  type ToneNativeIconKey,
} from "./generated/icon-map";
export {
  LUCIDE_ICON_NAMES,
  LUCIDE_VERSION,
  type LucideName,
} from "./generated/lucide-icons";
export {
  TONE_NATIVE_ICON_MAP,
  TONE_NAMED_ICON_SUFFIXES,
  type ToneNativeIconKey,
  type ToneNamedIconSuffix,
} from "./generated/icon-map";

export const TONE_ICON_STROKE = 1.5;
export const TONE_ICON_SIZES = { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 } as const;
export type ToneIconSize = keyof typeof TONE_ICON_SIZES;
export type ToneIconName = LucideName;

export interface ToneIconProps {
  /** A Lucide icon name from the bundled subset. */
  name: ToneIconName;
  /** Points, or a size token: `xs` 12, `sm` 14, `md` 16 (default), `lg` 20, `xl` 24. */
  size?: number | ToneIconSize;
  /** Stroke width in the 24-grid (default 1.5, Tone's line weight). */
  strokeWidth?: number;
  /** Keep `strokeWidth` in screen points at every size (Lucide's absoluteStrokeWidth). */
  absoluteStrokeWidth?: boolean;
  /** Stroke colour; unset reads the `tone-ink` theme token reactively. */
  tint?: string;
  style?: ViewStyle;
  testID?: string;
}

export function resolveToneIconSize(size?: number | ToneIconSize): number {
  if (typeof size === "number") return size;
  if (size && size in TONE_ICON_SIZES) return TONE_ICON_SIZES[size as ToneIconSize];
  return TONE_ICON_SIZES.md;
}

/** SVG points list ("x,y x,y …") to numbers. */
function points(list: string): number[] {
  return list.trim().split(/[\s,]+/).map(Number);
}

/** Draws one Lucide element as its SVG does: stroked, never filled. */
function drawElement(cx: any, el: LucideElement): void {
  switch (el.tag) {
    case "path":
      cx.stroke(new Path2D(el.d));
      return;
    case "circle":
      cx.beginPath();
      cx.arc(el.cx, el.cy, el.r, 0, Math.PI * 2);
      break;
    case "ellipse":
      cx.beginPath();
      cx.ellipse(el.cx, el.cy, el.rx, el.ry, 0, 0, Math.PI * 2);
      break;
    case "rect":
      cx.beginPath();
      cx.roundRect(el.x, el.y, el.width, el.height, el.rx ?? 0);
      break;
    case "line":
      cx.beginPath();
      cx.moveTo(el.x1, el.y1);
      cx.lineTo(el.x2, el.y2);
      break;
    case "polyline":
    case "polygon": {
      const p = points(el.points);
      cx.beginPath();
      cx.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) cx.lineTo(p[i], p[i + 1]);
      if (el.tag === "polygon") cx.closePath();
      break;
    }
  }
  cx.stroke();
}

/** Fits `size` into a Canvas `style` without overriding the caller's sizing. */
function canvasStyle(size: number, style?: ViewStyle): ViewStyle {
  return { width: size, height: size, pointerEvents: "none", ...style };
}

/**
 * A Tone icon: a stroked Lucide glyph drawn natively (Canvas + Path2D),
 * default 16pt (md), stroke 1.5, tinted by a theme token or an explicit colour.
 */
export function ToneIcon(props: ToneIconProps) {
  const size = resolveToneIconSize(props.size);
  const strokeWidth = props.strokeWidth ?? TONE_ICON_STROKE;
  return (
    <Canvas
      testID={props.testID}
      style={canvasStyle(size, props.style)}
      draw={(cx: any, { width }: { width: number }) => {
        const elements = LUCIDE_ICONS[props.name] as readonly LucideElement[] | undefined;
        if (!elements) return;
        const tint = props.tint ?? toneColor("tone-ink");
        const effective = props.absoluteStrokeWidth ? (strokeWidth * 24) / size : strokeWidth;
        cx.scale(width / 24, width / 24);
        cx.strokeStyle = tint;
        cx.lineWidth = effective;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        for (const el of elements) drawElement(cx, el);
      }}
    />
  );
}

/** `ToneIcon` props without `name`, for the 24 named components. */
export type ToneNamedIconProps = Omit<ToneIconProps, "name">;

/** A `data:image/svg+xml` URL of an icon (for native menu item `icon` slots). */
export function toneIconSvgDataUri(
  name: ToneIconName,
  options: { strokeWidth?: number; tint?: string } = {}
): string {
  const elements = (LUCIDE_ICONS[name] as readonly LucideElement[] | undefined) ?? [];
  const body = elements
    .map((el) => {
      const { tag, ...attributes } = el as Record<string, unknown> & { tag: string };
      const written = Object.entries(attributes)
        .map(([key, value]) => `${key}="${String(value)}"`)
        .join(" ");
      return `<${tag} ${written}/>`;
    })
    .join("");
  const stroke = options.strokeWidth ?? TONE_ICON_STROKE;
  const tint = options.tint ?? "currentColor";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${tint}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Resolves a Tone native icon key (`bell`, `warning`, …) to its bundled Lucide name. */
export function toneIconNameFor(nativeKey: ToneNativeIconKey): ToneIconName {
  return TONE_NATIVE_ICON_MAP[nativeKey].lucide as ToneIconName;
}

// ---- 24 named ToneIcon* components (with `ToneIcon`: 25 icon exports) ----

export function ToneIconBell(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="bell" {...props} />;
}
export function ToneIconTrash(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="trash" {...props} />;
}
export function ToneIconSend(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="send" {...props} />;
}
export function ToneIconSearch(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="search" {...props} />;
}
export function ToneIconSettings(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="settings" {...props} />;
}
export function ToneIconRefresh(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="refresh-cw" {...props} />;
}
export function ToneIconCheck(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="check" {...props} />;
}
export function ToneIconCopy(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="copy" {...props} />;
}
export function ToneIconSparkles(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="cpu" {...props} />;
}
export function ToneIconSunMoon(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="sun-moon" {...props} />;
}
export function ToneIconLock(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="lock" {...props} />;
}
export function ToneIconMenu(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="menu" {...props} />;
}
export function ToneIconHeart(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="heart" {...props} />;
}
export function ToneIconBookmark(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="bookmark" {...props} />;
}
export function ToneIconFolder(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="folder" {...props} />;
}
export function ToneIconTerminal(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="terminal" {...props} />;
}
export function ToneIconDownload(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="download" {...props} />;
}
export function ToneIconUpload(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="upload" {...props} />;
}
export function ToneIconEye(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="eye" {...props} />;
}
export function ToneIconZap(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="zap" {...props} />;
}
export function ToneIconShield(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="shield-check" {...props} />;
}
export function ToneIconPlus(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="plus" {...props} />;
}
export function ToneIconArrowRight(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="arrow-right" {...props} />;
}
export function ToneIconLayers(props: ToneNamedIconProps = {}) {
  return <ToneIcon name="layers" {...props} />;
}
