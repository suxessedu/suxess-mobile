import React from "react";
import Svg, { Rect, Circle, Path, G } from "react-native-svg";
import { COLORS } from "../../theme/tokens";

/**
 * Featherlight Borderless Suxess Book-with-"S" Emblem:
 * Soft layered pastel & brand-green shapes, crisp white pages, and a sleek golden "S".
 * Zero heavy dark outlines, zero cartoon eyes.
 */
export const BrandBookEmblem = ({ x = 44, y = 26, scale = 1 }) => (
  <G transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Soft Ambient Shadow Pill */}
    <Rect x="10" y="76" width="72" height="14" rx="7" fill={COLORS.greenBorder} opacity={0.45} />
    {/* Crisp White Page Block */}
    <Rect x="12" y="66" width="70" height="18" rx="7" fill={COLORS.white} />
    <Path
      d="M20 73H74M20 78H68"
      stroke={COLORS.borderStrong}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Soft Green Cover */}
    <Rect x="8" y="8" width="72" height="64" rx="14" fill={COLORS.green} />
    {/* Soft Mint Spine */}
    <Path
      d="M8 22C8 14.3 14.3 8 22 8H25V72H22C14.3 72 8 65.7 8 58V22Z"
      fill={COLORS.limeSpine}
    />
    {/* Sleek Golden Bookmark */}
    <Path d="M62 72V88L67.5 83.5L73 88V72Z" fill={COLORS.yellow} />
    {/* Refined Thin Golden "S" Emblem */}
    <Path
      d="M58 29C58 25.5 54.5 24 50.5 24C46 24 43 26.2 43 29.2C43 32.5 46.5 33.8 51 35C55.8 36.2 59 38 59 42C59 46 55.2 48.5 50 48.5C45.2 48.5 42 46.2 41.5 43"
      stroke={COLORS.yellow}
      strokeWidth="4.2"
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
          <Circle cx="90" cy="76" r="54" fill={COLORS.yellowTint} />
          <Circle cx="146" cy="34" r="12" fill={COLORS.purpleTint} />
          <Rect x="22" y="32" width="20" height="20" rx="7" transform="rotate(-14 22 32)" fill={COLORS.blueTint} />
          <BrandBookEmblem x="44" y="24" scale={1} />
          <Path
            d="M138 78L153 84V96C153 105 146 112 138 116C130 112 123 105 123 96V84L138 78Z"
            fill={COLORS.yellow}
          />
          <Path
            d="M132.5 96.5L136.5 100.5L144.5 92"
            stroke={COLORS.ink}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "empty-requests":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.surfaceCard} />
          <Circle cx="34" cy="44" r="10" fill={COLORS.purpleTint} />
          <BrandBookEmblem x="42" y="24" scale={0.96} />
          <Circle cx="132" cy="96" r="19" fill={COLORS.yellow} />
          <Path
            d="M132 88V104M124 96H140"
            stroke={COLORS.ink}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "empty-browse":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.blueTint} />
          <BrandBookEmblem x="40" y="24" scale={0.95} />
          <Circle cx="130" cy="88" r="17" fill={COLORS.white} />
          <Circle cx="130" cy="88" r="11" stroke={COLORS.blue} strokeWidth="2.6" fill="none" />
          <Path d="M140 98L149 107" stroke={COLORS.blue} strokeWidth="3.5" strokeLinecap="round" />
        </Svg>
      );

    case "empty-chat":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.greenTint} />
          <BrandBookEmblem x="32" y="28" scale={0.9} />
          <Rect x="98" y="28" width="56" height="38" rx="14" fill={COLORS.yellow} />
          <Path d="M108 66L101 76L119 66" fill={COLORS.yellow} />
          <Circle cx="115" cy="47" r="3.2" fill={COLORS.ink} />
          <Circle cx="126" cy="47" r="3.2" fill={COLORS.ink} />
          <Circle cx="137" cy="47" r="3.2" fill={COLORS.ink} />
        </Svg>
      );

    case "verification":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.greenTint} />
          <BrandBookEmblem x="36" y="26" scale={0.95} />
          <Path
            d="M132 58L152 66V84C152 100 143 112 132 118C121 112 112 100 112 84V66L132 58Z"
            fill={COLORS.yellow}
          />
          <Path
            d="M125 87L130.5 92.5L140 81.5"
            stroke={COLORS.ink}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.yellowTint} />
          <BrandBookEmblem x="44" y="26" scale={0.96} />
        </Svg>
      );
  }
};

export default SuxessIllustration;
