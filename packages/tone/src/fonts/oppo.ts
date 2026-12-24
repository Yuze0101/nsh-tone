/**
 * CJK feature: OPPO Sans 4.0 (OPPO, free commercial license).
 * Import for its side effects: `import "nsh-tone/fonts/oppo";`.
 */
import { TONE_OPPO_FONT_DATA } from "../generated/fonts/cjk-oppo";
import { registerEmbeddedFonts } from "./register";

export const TONE_CJK_FONT_FEATURE = "oppo" as const;
export const TONE_OPPO_FAMILY = "OPPO Sans 4.0" as const;
export const TONE_OPPO_FILES = ["cjk/oppo"] as const;
export const TONE_OPPO_LICENSES = ["fonts/licenses/LICENSE-OPPO-Sans.txt"] as const;
export const TONE_OPPO_FONT_READY: Promise<string[]> = registerEmbeddedFonts(TONE_OPPO_FONT_DATA);
