import React from "react";
import Svg, { Rect, Circle, Path, G } from "react-native-svg";
import { COLORS } from "../../theme/tokens";

/**
 * Custom Flat Geometric Brand Illustrations (Zero stock grey icons, zero Duolingo mascot clone).
 * Uses Suxess Yellow, Green, Purple, Blue, and Ink shapes.
 */
const SuxessIllustration = ({ variant = "welcome", size = 148 }) => {
  const height = Math.round(size * 0.82);

  switch (variant) {
    case "welcome":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          {/* Soft backdrop pills */}
          <Rect x="16" y="88" width="148" height="44" rx="22" fill={COLORS.yellowTint} />
          <Circle cx="146" cy="34" r="18" fill={COLORS.purpleSoft} />
          <Rect x="22" y="28" width="26" height="26" rx="8" transform="rotate(-14 22 28)" fill={COLORS.blueSoft} />
          {/* Open Knowledge Book Base */}
          <Path d="M36 96C36 88 43 84 52 84H88V122H48C41 122 36 117 36 110V96Z" fill={COLORS.blue} />
          <Path d="M144 96C144 88 137 84 128 84H92V122H132C139 122 144 117 144 110V96Z" fill={COLORS.green} />
          {/* Golden Mortarboard & Spark Crest */}
          <Path d="M90 24L138 46L90 68L42 46L90 24Z" fill={COLORS.ink} />
          <Path d="M64 57V75C64 84 76 90 90 90C104 90 116 84 116 75V57L90 69L64 57Z" fill={COLORS.yellow} />
          <Path d="M128 50V74" stroke={COLORS.yellow} strokeWidth="5" strokeLinecap="round" />
          <Circle cx="128" cy="77" r="5.5" fill={COLORS.purple} />
          {/* Verified Shield Badge */}
          <Path d="M142 78L158 84V97C158 107 151 114 142 118C133 114 126 107 126 97V84L142 78Z" fill={COLORS.green} />
          <Path d="M136 97L140.5 101.5L149 92.5" stroke={COLORS.white} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case "empty-requests":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="78" r="54" fill={COLORS.yellowTint} />
          <Rect x="54" y="26" width="76" height="94" rx="16" transform="rotate(6 92 73)" fill={COLORS.purpleSoft} />
          <Rect x="46" y="24" width="76" height="94" rx="16" fill={COLORS.surface} stroke={COLORS.ink} strokeWidth="3.5" />
          <Rect x="60" y="42" width="34" height="8" rx="4" fill={COLORS.yellow} />
          <Rect x="60" y="58" width="48" height="7" rx="3.5" fill={COLORS.borderStrong} />
          <Rect x="60" y="73" width="40" height="7" rx="3.5" fill={COLORS.borderStrong} />
          <Circle cx="124" cy="98" r="22" fill={COLORS.green} />
          <Path d="M124 89V107M115 98H133" stroke={COLORS.white} strokeWidth="4" strokeLinecap="round" />
        </Svg>
      );

    case "empty-browse":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Rect x="28" y="34" width="124" height="84" rx="28" fill={COLORS.blueTint} />
          <Circle cx="86" cy="74" r="34" fill={COLORS.surface} stroke={COLORS.ink} strokeWidth="3.5" />
          <Path d="M98 62L91 81L74 86L81 67L98 62Z" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="2.5" strokeLinejoin="round" />
          <Circle cx="86" cy="74" r="4" fill={COLORS.ink} />
          <Circle cx="134" cy="44" r="11" fill={COLORS.purple} />
          <Rect x="34" y="96" width="22" height="22" rx="7" fill={COLORS.green} />
        </Svg>
      );

    case "empty-chat":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="52" fill={COLORS.greenTint} />
          <Rect x="78" y="60" width="68" height="46" rx="16" fill={COLORS.blue} />
          <Path d="M126 106L136 118L114 106" fill={COLORS.blue} />
          <Rect x="34" y="34" width="74" height="50" rx="16" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3" />
          <Path d="M52 84L42 98L66 84" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3" strokeLinejoin="round" />
          <Circle cx="58" cy="59" r="4.5" fill={COLORS.ink} />
          <Circle cx="72" cy="59" r="4.5" fill={COLORS.ink} />
          <Circle cx="86" cy="59" r="4.5" fill={COLORS.ink} />
        </Svg>
      );

    case "verification":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="76" r="54" fill={COLORS.greenTint} />
          <Rect x="34" y="42" width="20" height="20" rx="6" transform="rotate(-15 34 42)" fill={COLORS.yellow} />
          <Circle cx="144" cy="48" r="10" fill={COLORS.purple} />
          <Path
            d="M90 22L134 40V76C134 104 115 125 90 134C65 125 46 104 46 76V40L90 22Z"
            fill={COLORS.green}
            stroke={COLORS.ink}
            strokeWidth="3.5"
          />
          <Circle cx="90" cy="76" r="22" fill={COLORS.yellow} />
          <Path
            d="M81 76.5L87.5 83L100 69.5"
            stroke={COLORS.ink}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "celebrate":
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="78" r="52" fill={COLORS.yellowTint} />
          <Circle cx="36" cy="40" r="8" fill={COLORS.green} />
          <Rect x="136" y="32" width="16" height="16" rx="5" transform="rotate(20 136 32)" fill={COLORS.purple} />
          <Circle cx="146" cy="98" r="7" fill={COLORS.blue} />
          <Rect x="30" y="96" width="14" height="14" rx="4" transform="rotate(-18 30 96)" fill={COLORS.yellow} />
          {/* Trophy Cup */}
          <Path d="M62 36H118V68C118 84 105 96 90 96C75 96 62 84 62 68V36Z" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="3.5" />
          <Rect x="82" y="96" width="16" height="18" fill={COLORS.ink} />
          <Rect x="66" y="112" width="48" height="12" rx="6" fill={COLORS.green} stroke={COLORS.ink} strokeWidth="3" />
          <Path d="M90 50L94.5 60L105.5 61.2L97.5 68.8L99.5 79.5L90 74.2L80.5 79.5L82.5 68.8L74.5 61.2L85.5 60L90 50Z" fill={COLORS.white} />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={height} viewBox="0 0 180 148">
          <Circle cx="90" cy="74" r="50" fill={COLORS.purpleTint} />
          <Rect x="54" y="42" width="72" height="64" rx="16" fill={COLORS.surface} stroke={COLORS.ink} strokeWidth="3.5" />
          <Rect x="68" y="58" width="44" height="8" rx="4" fill={COLORS.purple} />
          <Rect x="68" y="74" width="30" height="8" rx="4" fill={COLORS.yellow} />
        </Svg>
      );
  }
};

export default SuxessIllustration;
