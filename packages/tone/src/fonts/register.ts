/**
 * Runtime font registration for embedded WOFF2 base64 data.
 *
 * NSH refuses asset imports from outside the app directory, so a TSX nshm
 * cannot ship fonts through `.woff2` imports. Feature modules embed the
 * WOFF2 bytes as base64 in generated modules and register them at load with
 * NSH's `registerFont(Uint8Array)`; NSH lays out text with them once ready.
 */
import { registerFont } from "nsh";

type FromBase64 = (source: string) => Uint8Array;

/** Decodes base64 to bytes with `Uint8Array.fromBase64` when available, else `atob`. */
export function decodeFontBase64(b64: string): Uint8Array {
  const fromBase64 = (Uint8Array as unknown as { fromBase64?: FromBase64 }).fromBase64;
  if (typeof fromBase64 === "function") return fromBase64(b64);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Registers one embedded WOFF2 font and resolves to its family name. */
export function registerEmbeddedFont(b64: string): Promise<string> {
  let bytes: Uint8Array;
  try {
    bytes = decodeFontBase64(b64);
  } catch (e) {
    return Promise.reject(e);
  }
  return registerFont(bytes).then((font) => font.family);
}

/** Registers every embedded font in `data`, resolving to their family names. */
export function registerEmbeddedFonts(data: Record<string, string>): Promise<string[]> {
  const entries = Object.values(data);
  return Promise.all(entries.map((b64) => registerEmbeddedFont(b64)));
}
