import React from "react";
import { Text, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, TONES, FONTS, RADII, SPRINGS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticSelect } from "../../utils/haptics";

const Chip = ({
  label,
  icon,
  tone = "cream", // 'yellow' | 'green' | 'purple' | 'blue' | 'cream' | 'danger' | 'white'
  selected = false,
  onPress,
  size = "md", // 'sm' | 'md'
  style,
}) => {
  const scale = useSharedValue(1);
  const isTappable = typeof onPress === "function";

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  let bg = COLORS.surfaceSoft;
  let border = COLORS.border;
  let textColor = COLORS.inkSoft;
  let accent = COLORS.yellow;

  if (tone === "white") {
    bg = COLORS.white;
    border = COLORS.border;
    textColor = COLORS.ink;
    accent = COLORS.green;
  } else if (tone === "danger") {
    bg = COLORS.dangerTint;
    border = COLORS.dangerBorder;
    textColor = COLORS.dangerEdge;
    accent = COLORS.danger;
  } else if (selected) {
    const t = TONES[tone === "cream" ? "yellow" : tone] || TONES.yellow;
    bg = t.accent;
    border = t.accent;
    textColor = tone === "cream" || tone === "yellow" ? COLORS.ink : COLORS.white;
    accent = COLORS.white;
  } else if (TONES[tone]) {
    bg = TONES[tone].bg;
    border = TONES[tone].border;
    textColor = TONES[tone].subInk;
    accent = TONES[tone].accent;
  }

  const content = (
    <Animated.View
      style={[
        styles.chip,
        size === "sm" && styles.chipSm,
        {
          backgroundColor: bg,
          borderColor: border,
        },
        animStyle,
        style,
      ]}
    >
      {icon ? (
        <SuxessIcon
          name={icon}
          size={size === "sm" ? 13 : 15}
          color={textColor}
          accentColor={accent}
          style={{ marginRight: 5 }}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          size === "sm" && styles.labelSm,
          { color: textColor },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Animated.View>
  );

  if (!isTappable) {
    return content;
  }

  return (
    <Pressable
      onPressIn={() => {
        scale.value = withSpring(0.95, SPRINGS.snappy);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticSelect();
        onPress?.();
      }}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSm: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  labelSm: {
    fontSize: 11.5,
  },
});

export default Chip;
