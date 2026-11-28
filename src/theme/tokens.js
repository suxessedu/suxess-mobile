/**
 * Suxess Design System Tokens — Pure White Airy Editorial
 * Pure white background (#FFFFFF) with featherlight borderless tinted surfaces,
 * sleek full-pill actions, and Suxess brand accents.
 */

export const COLORS = {
  // Pure Crisp White Canvas & Featherlight Card Surfaces
  cream: "#FFFFFF",
  bg: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceCard: "#F6F8FB",
  surfaceMuted: "#F1F4F9",
  surfaceSoft: "#F5F7FA",

  // Primary Brand Yellow
  yellow: "#FFC300",
  yellowEdge: "#D9A400",
  yellowTint: "#FFFBEB",
  yellowBorder: "#FDE68A",
  yellowSoft: "#FEF08A",

  // Brand Green
  green: "#2EB85C",
  greenEdge: "#1F9246",
  greenTint: "#EFFBF3",
  greenBorder: "#D1F4DE",
  greenSoft: "#BBF7D0",
  limeSpine: "#86EFAC",

  // Brand Purple
  purple: "#8B5CF6",
  purpleEdge: "#6D28D9",
  purpleTint: "#F5F2FF",
  purpleBorder: "#E4DCFF",
  purpleSoft: "#DDD6FE",

  // Brand Blue
  blue: "#1CB0F6",
  blueEdge: "#0E8AC8",
  blueTint: "#EFF8FF",
  blueBorder: "#D1ECFF",
  blueSoft: "#BAE6FD",

  // Semantic Danger / Warning
  danger: "#EF4444",
  dangerEdge: "#DC2626",
  dangerTint: "#FEF2F2",
  dangerBorder: "#FECACA",

  warning: "#F59E0B",
  warningEdge: "#B45309",
  warningTint: "#FEF3C7",
  warningBorder: "#FDE68A",

  // Editorial Ink & Subtle Hairlines (used only for text inputs / dividers)
  ink: "#15171A",
  inkSoft: "#4B5563",
  inkMuted: "#717A86",
  placeholder: "#9CA3AF",

  border: "#EEF0F4",
  borderStrong: "#E2E6ED",
  white: "#FFFFFF",

  // Legacy compatibility aliases
  brand: "#FFC300",
  brandDark: "#D9A400",
  brandInk: "#15171A",
  primary: "#FFC300",
  primaryLight: "#FFFBEB",
  background: "#FFFFFF",
  textPrimary: "#15171A",
  textSecondary: "#717A86",
  textPlaceholder: "#9CA3AF",
  surfaceAlt: "#F5F7FA",
  cardLip: "#EEF0F4",
  success: "#1F9246",
  error: "#EF4444",
};

export const TONES = {
  yellow: {
    bg: "#FFFBEB",
    border: "transparent",
    edge: COLORS.yellowEdge,
    accent: COLORS.yellow,
    accentSecondary: "#FDE68A",
    ink: COLORS.ink,
    subInk: "#856200",
  },
  green: {
    bg: "#EFFBF3",
    border: "transparent",
    edge: COLORS.greenEdge,
    accent: COLORS.green,
    accentSecondary: "#A7F3D0",
    ink: COLORS.ink,
    subInk: "#186A34",
  },
  purple: {
    bg: "#F5F2FF",
    border: "transparent",
    edge: COLORS.purpleEdge,
    accent: COLORS.purple,
    accentSecondary: "#DDD6FE",
    ink: COLORS.ink,
    subInk: "#5B21B6",
  },
  blue: {
    bg: "#EFF8FF",
    border: "transparent",
    edge: COLORS.blueEdge,
    accent: COLORS.blue,
    accentSecondary: "#BAE6FD",
    ink: COLORS.ink,
    subInk: "#0C6999",
  },
  cream: {
    bg: "#F6F8FB",
    border: "transparent",
    edge: COLORS.borderStrong,
    accent: COLORS.blue,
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
