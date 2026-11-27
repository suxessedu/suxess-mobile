import React, { useRef } from "react";
import {
  Text,
  StyleSheet,
  Animated,
  Pressable,
  View,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../constants/colors";

const LIP_HEIGHT = 5;

/**
 * Duolingo-style 3D Tactile Button:
 * - Centered 5px deeper-tone 3D bottom lip (no clunky diagonal box offset)
 * - Subtle glossy top specular shine bar
 * - Physically depresses straight into its 3D base on press with spring bounce
 */
const NeubrutalistButton = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  style,
  textStyle,
  variant = "primary", // 'primary' (gold), 'secondary' (white), 'success' (green), 'blue', 'danger' (coral)
  icon,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled || loading) return;
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 65,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    Animated.spring(pressAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 32,
      bounciness: 10,
    }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LIP_HEIGHT],
  });

  let faceBg = COLORS.brand;
  let lipBg = COLORS.brandDark;
  let textColor = COLORS.brandInk;
  let borderWidth = 0;
  let borderColor = "transparent";
  let showGloss = true;

  if (disabled) {
    faceBg = "#E5E7EB";
    lipBg = "#CBD5E1";
    textColor = "#9CA3AF";
    showGloss = false;
  } else if (variant === "secondary") {
    faceBg = COLORS.surface;
    lipBg = COLORS.cardLip;
    textColor = COLORS.textPrimary;
    borderWidth = 2;
    borderColor = COLORS.border;
    showGloss = false;
  } else if (variant === "success") {
    faceBg = COLORS.green;
    lipBg = COLORS.greenDark;
    textColor = "#FFFFFF";
  } else if (variant === "blue") {
    faceBg = COLORS.blue;
    lipBg = COLORS.blueDark;
    textColor = "#FFFFFF";
  } else if (variant === "danger") {
    faceBg = COLORS.coral;
    lipBg = COLORS.coralDark;
    textColor = "#FFFFFF";
  }

  return (
    <View style={[styles.outerWrapper, style]}>
      {/* 3D Bottom Lip Base */}
      <View
        style={[
          styles.lipLayer,
          {
            backgroundColor: lipBg,
          },
        ]}
      />

      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        disabled={disabled || loading}
      >
        <Animated.View
          style={[
            styles.buttonFace,
            {
              backgroundColor: faceBg,
              borderWidth,
              borderColor,
              transform: [{ translateY }],
            },
          ]}
        >
          {showGloss && <View pointerEvents="none" style={styles.glossHighlight} />}

          {loading ? (
            <ActivityIndicator size="small" color={textColor} />
          ) : (
            <View style={styles.contentRow}>
              {icon && <View style={styles.iconContainer}>{icon}</View>}
              <Text style={[styles.titleText, { color: textColor }, textStyle]}>
                {title}
              </Text>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    position: "relative",
    paddingBottom: LIP_HEIGHT,
    marginVertical: 6,
  },
  lipLayer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: LIP_HEIGHT,
    bottom: 0,
    borderRadius: 18,
  },
  buttonFace: {
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
    overflow: "hidden",
  },
  glossHighlight: {
    position: "absolute",
    top: 3,
    left: 14,
    right: 14,
    height: 6,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    marginRight: 9,
  },
  titleText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
});

export default NeubrutalistButton;
