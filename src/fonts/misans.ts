/**
 * CJK feature: MiSans VF (Xiaomi, free commercial license).
 * Import for its side effects: `import "nsh-tone/fonts/misans";`.
 */
import { TONE_MISANS_FONT_DATA } from "../generated/fonts/cjk-misans";
import { registerEmbeddedFonts } from "./register";

export const TONE_CJK_FONT_FEATURE = "misans" as const;
export const TONE_MISANS_FAMILY = "MiSans VF" as const;
export const TONE_MISANS_FILES = ["cjk/misans"] as const;
export const TONE_MISANS_LICENSES = [
  "fonts/licenses/LICENSE-MiSans.txt",
  "fonts/licenses/LICENSE-MiSans.pdf",
] as const;
export const TONE_MISANS_FONT_READY: Promise<string[]> = registerEmbeddedFonts(TONE_MISANS_FONT_DATA);
