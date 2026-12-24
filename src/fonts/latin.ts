/**
 * Default Latin fonts bundled with `nsh-tone` (D-004): imported for its side
 * effects by `nsh-tone`'s entry, registering all three families with NSH.
 *
 * - Instrument Sans (display) — Latin wght variable + italic, OFL-1.1
 * - Inter Variable (sans) — Latin subset variable + italic, OFL-1.1
 * - IBM Plex Mono (mono) — 400 / 500 / 600, OFL-1.1
 */
import { TONE_LATIN_FONT_DATA } from "../generated/fonts/latin";
import { registerEmbeddedFonts } from "./register";

export const TONE_LATIN_FONT_FEATURE = "latin" as const;
export const TONE_LATIN_FONT_FILES = [
  "latin/instrument-sans",
  "latin/instrument-sans-italic",
  "latin/inter-variable",
  "latin/inter-variable-italic",
  "mono/ibm-plex-mono-regular",
  "mono/ibm-plex-mono-medium",
  "mono/ibm-plex-mono-semibold",
] as const;
export const TONE_LATIN_LICENSES = [
  "fonts/licenses/OFL-InstrumentSans.txt",
  "fonts/licenses/OFL-Inter.txt",
  "fonts/licenses/OFL-IBMPlexMono.txt",
] as const;
/** Resolves to the registered Latin family names (`Instrument Sans`, `Inter Variable`, `IBM Plex Mono`). */
export const TONE_LATIN_FONTS_READY: Promise<string[]> = registerEmbeddedFonts(TONE_LATIN_FONT_DATA);
