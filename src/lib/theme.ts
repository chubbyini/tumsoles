/**
 * Warm minimalist Lagos luxury design tokens for Tumssoles.
 */
export const THEME_TOKENS = {
  canvas: "#FAF7F2",
  surface: "#F3ECE2",
  border: "#E5DDD2",
  espresso: "#1F1915",
  cocoa: "#6B5B50",
  leather: "#8C5A3C",
  whatsapp: "#1E6B47",
} as const;

export type ThemeTokenKey = keyof typeof THEME_TOKENS;
