import React from "react";
import Svg, { Rect, Circle, Path, G } from "react-native-svg";
import { COLORS } from "../../theme/tokens";

/**
 * Koko — The Suxess Book-with-"S" Mascot:
 * Deep green hardcover, bright lime/yellow spine, crisp white page block,
 * signature golden "S" crest in the center, and expressive eyes.
 */
export const KokoBookSvg = ({ mood = "happy", x = 44, y = 26, scale = 1 }) => (
  <G transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Hardcover Back Lip */}
    <Rect
      x="6"
      y="8"
      width="80"
      height="86"
      rx="14"
      fill={COLORS.greenEdge}
      stroke={COLORS.ink}
      strokeWidth="3.2"
    />
    {/* Crisp White Page Block (Bottom + Right Edge) */}
    <Rect
      x="10"
      y="72"
      width="74"
      height="18"
      rx="7"
      fill={COLORS.white}
      stroke={COLORS.ink}
      strokeWidth="2.8"
    />
    <Path
      d="M18 78H76M18 83H72"
      stroke={COLORS.borderStrong}
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Main Green Front Cover */}
    <Rect
      x="6"
      y="4"
      width="76"
      height="72"
      rx="13"
      fill={COLORS.green}
      stroke={COLORS.ink}
      strokeWidth="3.2"
    />
    {/* Signature Lime-Yellow Spine Strip (matching Suxess logo) */}
    <Path
      d="M6 17C6 9.8 11.8 4 19 4H24V76H19C11.8 76 6 70.2 6 63V17Z"
      fill={COLORS.limeSpine}
      stroke={COLORS.ink}
      strokeWidth="3"
    />
    {/* Golden Bookmark Ribbon */}
    <Path
      d="M62 76V94L68 89L74 94V76Z"
      fill={COLORS.yellow}
      stroke={COLORS.ink}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Koko Expressive Eyes */}
    <Circle cx="41" cy="24" r="6" fill={COLORS.white} stroke={COLORS.ink} strokeWidth="2.5" />
    <Circle cx="63" cy="24" r="6" fill={COLORS.white} stroke={COLORS.ink} strokeWidth="2.5" />
    <Circle cx={mood === "curious" ? "43" : "42"} cy="24" r="2.7" fill={COLORS.ink} />
    <Circle cx={mood === "curious" ? "65" : "64"} cy="24" r="2.7" fill={COLORS.ink} />
    {/* Koko Smile */}
    {mood === "curious" ? (
      <Circle cx="52" cy="33" r="3" fill={COLORS.ink} />
    ) : (
      <Path
        d="M47 32C49 35.5 55 35.5 57 32"
        stroke={COLORS.ink}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
    )}
    {/* Bold Golden "S" Emblem on Cover */}
    <Path
      d="M59 43C59 39.5 55.5 38 51.5 38C47 38 44 40.2 44 43.2C44 46.5 47.5 47.6 52 48.8C56.8 50 60 51.6 60 55.5C60 59.5 56.2 62 51 62C46.2 62 43 59.8 42.5 56.5"
      stroke={COLORS.yellow}
      strokeWidth="5.5"
      strokeLinecap="round"
      fill="none"
    />
  </G>
);

const SuxessIllustration = ({ variant = "welcome", size = 148 }) => {
  const height = Math.round(size * 0.82);

  switch (variant) {
    case "welcome":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          {/* Brand yellow halo & floating accents */}
          <Circle cx="90" cy="78" r="56" fill={COLORS.yellowTint} stroke={COLORS.yellowBorder} strokeWidth="2.5" />
          <Circle cx="148" cy="34" r="14" fill={COLORS.purpleSoft} />
          <Rect x="20" y="30" width="22" height="22" rx="7" transform="rotate(-14 20 30)" fill={COLORS.blueSoft} />
          {/* Koko Mascot */}
          <KokoBookSvg mood="happy" x="44" y="26" scale={1.02} />
          {/* Verified Shield Badge */}
          <Path
            d="M138 78L154 84V97C154 107 147 114 138 118C129 114 122 107 122 97V84L138 78Z"
            fill={COLORS.yellow}
            stroke={COLORS.ink}
            strokeWidth="3"
          />
          <Path
            d="M132 97L136.5 101.5L145 92.5"
            stroke={COLORS.ink}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "empty-requests":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="78" r="54" fill={COLORS.yellowTint} />
          <Rect x="24" y="42" width="18" height="18" rx="6" transform="rotate(-12 24 42)" fill={COLORS.purpleSoft} />
          <KokoBookSvg mood="curious" x="40" y="24" scale={0.98} />
          <Circle cx="132" cy="98" r="21" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3" />
          <Path
            d="M132 89V107M123 98H141"
            stroke={COLORS.ink}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "empty-browse":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Rect x="24" y="30" width="132" height="90" rx="30" fill={COLORS.blueTint} />
          <KokoBookSvg mood="curious" x="42" y="24" scale={0.96} />
          {/* Magnifying lens */}
          <Circle cx="130" cy="86" r="18" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3.2" />
          <Circle cx="130" cy="86" r="9" fill={COLORS.white} />
          <Path d="M143 99L153 109" stroke={COLORS.ink} strokeWidth="5" strokeLinecap="round" />
        </Svg>
      );

    case "empty-chat":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="78" r="52" fill={COLORS.greenTint} />
          <KokoBookSvg mood="happy" x="30" y="32" scale={0.92} />
          {/* Speech Bubble */}
          <Rect x="98" y="24" width="60" height="42" rx="14" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3" />
          <Path d="M108 66L100 78L120 66" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3" strokeLinejoin="round" />
          <Circle cx="116" cy="45" r="4" fill={COLORS.ink} />
          <Circle cx="128" cy="45" r="4" fill={COLORS.ink} />
          <Circle cx="140" cy="45" r="4" fill={COLORS.ink} />
        </Svg>
      );

    case "verification":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="54" fill={COLORS.greenTint} />
          <KokoBookSvg mood="happy" x="34" y="26" scale={0.96} />
          <Path
            d="M132 54L154 63V83C154 101 144 114 132 120C120 114 110 101 110 83V63L132 54Z"
            fill={COLORS.yellow}
            stroke={COLORS.ink}
            strokeWidth="3.2"
          />
          <Path
            d="M124 86L130 92L141 80"
            stroke={COLORS.ink}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "celebrate":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="78" r="54" fill={COLORS.yellowTint} />
          <Circle cx="32" cy="38" r="8" fill={COLORS.green} />
          <Rect x="140" y="30" width="16" height="16" rx="5" transform="rotate(20 140 30)" fill={COLORS.purple} />
          <Circle cx="148" cy="100" r="7" fill={COLORS.blue} />
          <KokoBookSvg mood="happy" x="44" y="26" scale={1} />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.yellowTint} />
          <KokoBookSvg mood="happy" x="44" y="26" scale={0.96} />
        </Svg>
      );
  }
};

export default SuxessIllustration;
