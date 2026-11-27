import React, { useState } from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

const AVATAR_PALETTES = [
  { bg: COLORS.yellowTint, border: COLORS.yellowBorder, ink: COLORS.ink },
  { bg: COLORS.greenTint, border: COLORS.greenBorder, ink: COLORS.greenEdge },
  { bg: COLORS.purpleTint, border: COLORS.purpleBorder, ink: COLORS.purpleEdge },
  { bg: COLORS.blueTint, border: COLORS.blueBorder, ink: COLORS.blueEdge },
];

const Avatar = ({
  name = "User",
  uri,
  size = 48,
  shape = "circle", // 'circle' | 'rounded'
  verified = false,
  editable = false,
  onPress,
  style,
}) => {
  const [imgError, setImgError] = useState(false);
  const cleanName = (name || "U").trim();
  const initial = cleanName.charAt(0).toUpperCase();
  const paletteIndex = cleanName.charCodeAt(0) % AVATAR_PALETTES.length;
  const palette = AVATAR_PALETTES[paletteIndex];
  const radius = shape === "circle" ? size / 2 : Math.round(size * 0.28);
  const showPhoto = Boolean(uri) && !imgError;

  const inner = (
    <View style={[{ width: size, height: size, position: "relative" }, style]}>
      <View
        style={[
          styles.face,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: palette.bg,
            borderColor: palette.border,
          },
        ]}
      >
        {showPhoto ? (
          <Image
            source={{ uri }}
            style={{ width: "100%", height: "100%", borderRadius: radius }}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <Text
            style={{
              fontFamily: FONTS.extraBold,
              fontSize: Math.round(size * 0.42),
              color: palette.ink,
            }}
          >
            {initial}
          </Text>
        )}
      </View>

      {editable ? (
        <View style={styles.cameraBadge}>
          <SuxessIcon
            name="camera"
            size={Math.max(12, Math.round(size * 0.22))}
            color={COLORS.ink}
            accentColor={COLORS.white}
          />
        </View>
      ) : verified ? (
        <View
          style={[
            styles.verifiedBadge,
            {
              width: Math.max(18, Math.round(size * 0.34)),
              height: Math.max(18, Math.round(size * 0.34)),
              borderRadius: Math.max(9, Math.round(size * 0.17)),
            },
          ]}
        >
          <SuxessIcon
            name="check"
            size={Math.max(10, Math.round(size * 0.2))}
            color={COLORS.white}
            accentColor={COLORS.greenSoft}
          />
        </View>
      ) : null}
    </View>
  );

  if (typeof onPress === "function") {
    return (
      <Pressable
        onPress={() => {
          hapticTap();
          onPress();
        }}
      >
        {inner}
      </Pressable>
    );
  }

  return inner;
};

const styles = StyleSheet.create({
  face: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  verifiedBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.yellow,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Avatar;
