/**
 * Suxess Design System Tokens
 * Single source of truth for colors, radii, spacing, Nunito typography,
 * and the 3 shared spring presets + 3 durations.
 */

export const COLORS = {
  // Brand Core (Preserved from Suxess theme)
  cream: "#FFFDF7",
  bg: "#FFFDF7",
  surface: "#FFFFFF",
  surfaceMuted: "#F4F1E6",

  // Primary Yellow
  yellow: "#FFC300",
  yellowEdge: "#CC9900",
  yellowTint: "#FFF6D6",
  yellowBorder: "#EBD078",
  yellowSoft: "#FFE999",

  // Brand Green
  green: "#2EB85C",
  greenEdge: "#218843",
  greenTint: "#E8F8EE",
  greenBorder: "#A9E0BC",
  greenSoft: "#B8ECC9",
  limeSpine: "#A3E635",

  // Brand Purple
  purple: "#B968FF",
  purpleEdge: "#883AD1",
  purpleTint: "#F3E8FF",
  purpleBorder: "#D5B3FF",
  purpleSoft: "#DEC4FF",

  // Brand Blue
  blue: "#1CB0F6",
  blueEdge: "#1182BA",
  blueTint: "#E3F5FE",
  blueBorder: "#A6DDFB",
  blueSoft: "#B8E6FD",

  // Semantic Danger / Warning
  danger: "#EF4444",
  dangerEdge: "#B91C1C",
  dangerTint: "#FEECEC",
  dangerBorder: "#F8B4B4",

  warning: "#F59E0B",
  warningEdge: "#B45309",
  warningTint: "#FEF3C7",
  warningBorder: "#FCD34D",

  // High-Contrast Ink & Flat Borders (WCAG AA/AAA verified on cream & pastel tints)
  ink: "#14171A",
  inkSoft: "#3F464E",
  inkMuted: "#6B6B63",
  placeholder: "#949287",

  border: "#E5E1D3",
  borderStrong: "#CFCAB8",
  white: "#FFFFFF",

  // Legacy compatibility aliases for services/contexts
  brand: "#FFC300",
  brandDark: "#CC9900",
  brandInk: "#14171A",
  primary: "#FFC300",
  primaryLight: "#FFF6D6",
  background: "#FFFDF7",
  textPrimary: "#14171A",
  textSecondary: "#6B6B63",
  textPlaceholder: "#949287",
  surfaceAlt: "#F4F1E6",
  cardLip: "#CFCAB8",
  success: "#218843",
  error: "#EF4444",
};

export const TONES = {
  yellow: {
    bg: COLORS.yellowTint,
    border: COLORS.yellowBorder,
    edge: COLORS.yellowEdge,
    accent: COLORS.yellow,
    accentSecondary: "#FFD84D",
    ink: COLORS.ink,
    subInk: "#5C4700",
  },
  green: {
    bg: COLORS.greenTint,
    border: COLORS.greenBorder,
    edge: COLORS.greenEdge,
    accent: COLORS.green,
    accentSecondary: "#6EE094",
    ink: COLORS.ink,
    subInk: "#165B2D",
  },
  purple: {
    bg: COLORS.purpleTint,
    border: COLORS.purpleBorder,
    edge: COLORS.purpleEdge,
    accent: COLORS.purple,
    accentSecondary: "#D7A6FF",
    ink: COLORS.ink,
    subInk: "#531E85",
  },
  blue: {
    bg: COLORS.blueTint,
    border: COLORS.blueBorder,
    edge: COLORS.blueEdge,
    accent: COLORS.blue,
    accentSecondary: "#7DD4FC",
    ink: COLORS.ink,
    subInk: "#0C577C",
  },
  cream: {
    bg: COLORS.surfaceMuted,
    border: COLORS.border,
    edge: COLORS.borderStrong,
    accent: COLORS.yellow,
    accentSecondary: COLORS.borderStrong,
    ink: COLORS.ink,
    subInk: COLORS.inkMuted,
  },
};

export const RADII = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 22,
  xl: 26,
  pill: 999,
};

export const SPACE = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 30,
  xxl: 42,
};

export const FONTS = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
  extraBold: "Nunito_800ExtraBold",
  black: "Nunito_900Black",
};

export const TYPE = {
  hero: {
    fontFamily: FONTS.black,
    fontSize: 30,
    lineHeight: 36,
    color: COLORS.ink,
  },
  h1: {
    fontFamily: FONTS.black,
    fontSize: 24,
    lineHeight: 30,
    color: COLORS.ink,
  },
  h2: {
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.ink,
  },
  h3: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.ink,
  },
  body: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.inkSoft,
  },
  bodyBold: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.ink,
  },
  caption: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
  },
  overline: {
    fontFamily: FONTS.black,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: COLORS.inkMuted,
  },
};

// Strictly ONLY 3 shared spring presets and 3 durations across the entire app
export const SPRINGS = {
  snappy: {
    damping: 19,
    stiffness: 340,
    mass: 0.75,
  },
  smooth: {
    damping: 24,
    stiffness: 190,
    mass: 0.95,
  },
  bouncy: {
    damping: 12,
    stiffness: 250,
    mass: 0.8,
  },
};

export const DURATIONS = {
  fast: 160,
  normal: 280,
  slow: 400,
};

export const EDGE_DEPTH = 4;
