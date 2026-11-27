/**
 * Suxess Design System Tokens — Airy Modern Editorial (Fluentify + Deen Connect Pattern)
 * Preserves Suxess brand colors (Yellow, Green, Purple, Blue, Warm Cream)
 * with sleek full-pill actions, soft 1px hairline borders, and subtle ambient washes.
 */

export const COLORS = {
  // Airy Warm Canvas & Crisp Surfaces
  cream: "#FAF9F5",
  bg: "#FAF9F5",
  surface: "#FFFFFF",
  surfaceMuted: "#F2F0E8",
  surfaceSoft: "#F6F5F0",

  // Primary Brand Yellow
  yellow: "#FFC300",
  yellowEdge: "#D9A400",
  yellowTint: "#FFF8DB",
  yellowBorder: "#F3E19B",
  yellowSoft: "#FFEC9E",

  // Brand Green (Deen Connect active / Verified / Book CTA)
  green: "#2EB85C",
  greenEdge: "#1F9246",
  greenTint: "#EAF8EF",
  greenBorder: "#CBEBD6",
  greenSoft: "#C2F0D1",
  limeSpine: "#A3E635",

  // Brand Purple (Fluentify accent / Suxess Assured)
  purple: "#8B5CF6",
  purpleEdge: "#6D28D9",
  purpleTint: "#F3EEFF",
  purpleBorder: "#DFD2FE",
  purpleSoft: "#E4D7FF",

  // Brand Blue
  blue: "#1CB0F6",
  blueEdge: "#0E8AC8",
  blueTint: "#EAF7FE",
  blueBorder: "#CBE9FC",
  blueSoft: "#C4E9FD",

  // Semantic Danger / Warning
  danger: "#EF4444",
  dangerEdge: "#DC2626",
  dangerTint: "#FEF2F2",
  dangerBorder: "#FECACA",

  warning: "#F59E0B",
  warningEdge: "#B45309",
  warningTint: "#FEF3C7",
  warningBorder: "#FDE68A",

  // Editorial Ink & Hairline Borders
  ink: "#15171A",
  inkSoft: "#4A5058",
  inkMuted: "#767B82",
  placeholder: "#9CA0A6",

  border: "#EAE7DC",
  borderStrong: "#DCD7C8",
  white: "#FFFFFF",

  // Legacy compatibility aliases
  brand: "#FFC300",
  brandDark: "#D9A400",
  brandInk: "#15171A",
  primary: "#FFC300",
  primaryLight: "#FFF8DB",
  background: "#FAF9F5",
  textPrimary: "#15171A",
  textSecondary: "#767B82",
  textPlaceholder: "#9CA0A6",
  surfaceAlt: "#F2F0E8",
  cardLip: "#EAE7DC",
  success: "#1F9246",
  error: "#EF4444",
};

export const TONES = {
  yellow: {
    bg: COLORS.yellowTint,
    border: COLORS.yellowBorder,
    edge: COLORS.yellowEdge,
    accent: COLORS.yellow,
    accentSecondary: "#FFE27A",
    ink: COLORS.ink,
    subInk: "#6E5200",
  },
  green: {
    bg: COLORS.greenTint,
    border: COLORS.greenBorder,
    edge: COLORS.greenEdge,
    accent: COLORS.green,
    accentSecondary: "#86E6A6",
    ink: COLORS.ink,
    subInk: "#186A34",
  },
  purple: {
    bg: COLORS.purpleTint,
    border: COLORS.purpleBorder,
    edge: COLORS.purpleEdge,
    accent: COLORS.purple,
    accentSecondary: "#C4B5FD",
    ink: COLORS.ink,
    subInk: "#5B21B6",
  },
  blue: {
    bg: COLORS.blueTint,
    border: COLORS.blueBorder,
    edge: COLORS.blueEdge,
    accent: COLORS.blue,
    accentSecondary: "#93DCFD",
    ink: COLORS.ink,
    subInk: "#0C6999",
  },
  cream: {
    bg: COLORS.surfaceSoft,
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
  lg: 24,
  xl: 28,
  pill: 999,
};

export const SPACE = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 30,
  xxl: 44,
};

export const FONTS = {
  body: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
  extraBold: "Nunito_800ExtraBold",
  black: "Nunito_900Black",
};

export const TYPE = {
  hero: {
    fontFamily: FONTS.extraBold,
    fontSize: 30,
    lineHeight: 36,
    color: COLORS.ink,
  },
  h1: {
    fontFamily: FONTS.extraBold,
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
    fontFamily: FONTS.bold,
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
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.inkMuted,
  },
  overline: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: COLORS.inkMuted,
  },
};

// Strictly 3 shared spring presets and 3 durations
export const SPRINGS = {
  snappy: {
    damping: 20,
    stiffness: 340,
    mass: 0.75,
  },
  smooth: {
    damping: 24,
    stiffness: 195,
    mass: 0.9,
  },
  bouncy: {
    damping: 14,
    stiffness: 240,
    mass: 0.8,
  },
};

export const DURATIONS = {
  fast: 160,
  normal: 260,
  slow: 400,
};

export const EDGE_DEPTH = 0;
