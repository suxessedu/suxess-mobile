import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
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
  tone = "cream", // 'yellow' | 'green' | 'purple' | 'blue' | 'cream' | 'danger'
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

  let bg = COLORS.surfaceMuted;
  let border = COLORS.border;
  let textColor = COLORS.inkSoft;
  let accent = COLORS.yellow;

  if (tone === "danger") {
    bg = COLORS.dangerTint;
    border = COLORS.dangerBorder;
    textColor = COLORS.dangerEdge;
    accent = COLORS.danger;
  } else if (selected) {
    const t = TONES[tone === "cream" ? "yellow" : tone] || TONES.yellow;
    bg = t.accent;
    border = t.edge;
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
          borderBottomWidth: isTappable ? 3 : 2,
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

  if (!isTappable) return content;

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
        onPress();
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
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 2,
  },
  chipSm: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  label: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  labelSm: {
    fontSize: 11,
  },
});

export default Chip;
