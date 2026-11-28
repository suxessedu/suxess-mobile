import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withDelay,
  withSequence,
  withTiming,
  withSpring,
  interpolate,
  Easing,
  useReducedMotion,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPRINGS, DURATIONS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";

const BOOK_WIDTH = 204;
const BOOK_HEIGHT = 128;
const PAGE_W = 84;
const PAGE_H = 104;

const FlippingPage = ({ delay, accentColor, iconName }) => {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 0.2 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, {
          duration: DURATIONS.slow * 2.2,
          easing: Easing.inOut(Easing.cubic),
        }),
        -1,
        false
      )
    );
  }, [reduceMotion, delay]);

  const pageStyle = useAnimatedStyle(() => {
    const tx = interpolate(progress.value, [0, 0.5, 1], [PAGE_W * 0.5, 0, -PAGE_W * 0.5]);
    const sx = interpolate(progress.value, [0, 0.48, 0.52, 1], [1, 0.06, 0.06, 1]);
    const liftY = interpolate(progress.value, [0, 0.5, 1], [0, -12, 0]);
    const opacity = interpolate(progress.value, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);

    return {
      opacity,
      transform: [
        { translateX: tx },
        { translateY: liftY },
        { scaleX: sx },
      ],
    };
  });

  return (
    <Animated.View style={[styles.flipPage, pageStyle]}>
      <View style={[styles.pageBadge, { backgroundColor: accentColor }]}>
        <SuxessIcon name={iconName} size={12} color={COLORS.ink} accentColor={COLORS.white} />
      </View>
      <View style={styles.pageLineLong} />
      <View style={styles.pageLineMid} />
      <View style={[styles.pageLineShort, { backgroundColor: accentColor }]} />
    </Animated.View>
  );
};

const FloatingSpark = ({ delay, offsetX, bg, icon }) => {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 0.5 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: DURATIONS.slow * 4 }),
        -1,
        false
      )
    );
  }, [reduceMotion, delay]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.2, 0.8, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: offsetX },
      { translateY: interpolate(progress.value, [0, 1], [10, -44]) },
      { scale: interpolate(progress.value, [0, 0.3, 1], [0.65, 1, 0.88]) },
    ],
  }));

  return (
    <Animated.View style={[styles.sparkPill, { backgroundColor: bg }, animStyle]}>
      <SuxessIcon name={icon} size={15} color={COLORS.ink} accentColor={COLORS.yellow} />
    </Animated.View>
  );
};

/**
 * Airy, Borderless Open Suxess "S" Book + Flipping Pages Search Animation
 * Zero heavy dark strokes, zero mascot faces.
 */
const BookSearchAnimation = ({ mode = "parent" }) => {
  const reduceMotion = useReducedMotion();
  const bookOpen = useSharedValue(reduceMotion ? 1 : 0.78);
  const floatBook = useSharedValue(0);

  useEffect(() => {
    bookOpen.value = withSpring(1, SPRINGS.bouncy);

    if (reduceMotion) return;

    floatBook.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: DURATIONS.slow * 2.5 }),
        withTiming(0, { duration: DURATIONS.slow * 2.5 })
      ),
      -1,
      true
    );
  }, [reduceMotion]);

  const bookWrapStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: bookOpen.value },
      { translateY: floatBook.value },
    ],
  }));

  return (
    <View style={styles.stage}>
      <View style={styles.haloCircle} />

      <FloatingSpark
        delay={0}
        offsetX={-54}
        bg={COLORS.yellowTint}
        icon={mode === "tutor" ? "parent" : "tutor"}
      />
      <FloatingSpark
        delay={550}
        offsetX={0}
        bg={COLORS.greenTint}
        icon="shield"
      />
      <FloatingSpark
        delay={1100}
        offsetX={54}
        bg={COLORS.blueTint}
        icon={mode === "tutor" ? "exam-prep" : "star"}
      />

      <Animated.View style={[styles.bookAssembly, bookWrapStyle]}>
        <View style={styles.softCoverBase}>
          {/* Left Page */}
          <View style={styles.leftPageBase}>
            <View style={[styles.staticLine, { width: "68%" }]} />
            <View style={[styles.staticLine, { width: "80%" }]} />
            <View style={styles.sCrestBadge}>
              <Text style={styles.sCrestText}>S</Text>
            </View>
          </View>

          {/* Soft Mint Spine */}
          <View style={styles.centerSpine} />

          {/* Right Page */}
          <View style={styles.rightPageBase}>
            <View style={[styles.staticLine, { width: "75%" }]} />
            <View style={[styles.staticLine, { width: "58%" }]} />
            <View style={[styles.staticLine, { width: "78%" }]} />
          </View>

          {/* Featherlight Flipping Pages */}
          <FlippingPage delay={0} accentColor={COLORS.yellowTint} iconName="maths" />
          <FlippingPage delay={280} accentColor={COLORS.greenTint} iconName="shield" />
          <FlippingPage delay={560} accentColor={COLORS.blueTint} iconName="english" />
        </View>

        <Svg width={20} height={20} viewBox="0 0 20 20" style={styles.bookmark}>
          <Path d="M3 0H17V19L10 14L3 19V0Z" fill={COLORS.yellow} />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    width: 248,
    height: 228,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  haloCircle: {
    position: "absolute",
    width: 212,
    height: 212,
    borderRadius: 106,
    backgroundColor: COLORS.surfaceCard,
  },
  sparkPill: {
    position: "absolute",
    top: 24,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  bookAssembly: {
    alignItems: "center",
    marginTop: 10,
    zIndex: 5,
  },
  softCoverBase: {
    width: BOOK_WIDTH,
    height: BOOK_HEIGHT,
    backgroundColor: COLORS.green,
    borderRadius: RADII.lg,
    padding: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  leftPageBase: {
    flex: 1,
    height: PAGE_H,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    padding: 10,
    justifyContent: "space-between",
  },
  rightPageBase: {
    flex: 1,
    height: PAGE_H,
    backgroundColor: "#FAFBFE",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    padding: 10,
    gap: 10,
  },
  centerSpine: {
    width: 8,
    height: PAGE_H + 4,
    backgroundColor: COLORS.limeSpine,
    borderRadius: 4,
    zIndex: 6,
  },
  staticLine: {
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceMuted,
  },
  sCrestBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.greenTint,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  sCrestText: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.greenEdge,
    lineHeight: 21,
  },
  flipPage: {
    position: "absolute",
    width: PAGE_W,
    height: PAGE_H,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    justifyContent: "center",
    gap: 7,
    zIndex: 10,
  },
  pageBadge: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  pageLineLong: {
    width: "82%",
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceMuted,
  },
  pageLineMid: {
    width: "62%",
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.border,
  },
  pageLineShort: {
    width: "46%",
    height: 5,
    borderRadius: 3,
  },
  bookmark: {
    marginTop: -2,
  },
});

export default BookSearchAnimation;
