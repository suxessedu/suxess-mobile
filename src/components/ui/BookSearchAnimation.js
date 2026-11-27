import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect, Path, Circle } from "react-native-svg";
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

const BOOK_WIDTH = 216;
const BOOK_HEIGHT = 138;
const PAGE_W = 86;
const PAGE_H = 110;

/**
 * Single animated page that flips smoothly across the open book spine (Right -> Left).
 */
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
    // Flip from right side (+PAGE_W/2) across spine (0) to left side (-PAGE_W/2)
    const tx = interpolate(progress.value, [0, 0.5, 1], [PAGE_W * 0.5, 0, -PAGE_W * 0.5]);
    const sx = interpolate(progress.value, [0, 0.48, 0.52, 1], [1, 0.06, 0.06, 1]);
    const liftY = interpolate(progress.value, [0, 0.5, 1], [0, -14, 0]);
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
        <SuxessIcon name={iconName} size={13} color={COLORS.ink} accentColor={COLORS.white} />
      </View>
      <View style={styles.pageLineLong} />
      <View style={styles.pageLineMid} />
      <View style={[styles.pageLineShort, { backgroundColor: accentColor }]} />
    </Animated.View>
  );
};

/**
 * Floating Subject / Match Spark rising gently above the open book.
 */
const FloatingSpark = ({ delay, offsetX, bg, border, icon }) => {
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
      { translateY: interpolate(progress.value, [0, 1], [10, -48]) },
      { scale: interpolate(progress.value, [0, 0.3, 1], [0.6, 1, 0.85]) },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.sparkPill,
        { backgroundColor: bg, borderColor: border },
        animStyle,
      ]}
    >
      <SuxessIcon name={icon} size={15} color={COLORS.ink} accentColor={COLORS.yellow} />
    </Animated.View>
  );
};

/**
 * Suxess Signature Opening Book + Flipping Pages Search Animation
 * Inspired by the Suxess Book-with-"S" logo & Koko mascot.
 */
const BookSearchAnimation = ({ mode = "parent" }) => {
  const reduceMotion = useReducedMotion();
  const bookOpen = useSharedValue(reduceMotion ? 1 : 0.72);
  const eyeShift = useSharedValue(0);
  const floatBook = useSharedValue(0);

  useEffect(() => {
    bookOpen.value = withSpring(1, SPRINGS.bouncy);

    if (reduceMotion) return;

    eyeShift.value = withRepeat(
      withSequence(
        withTiming(3.5, { duration: DURATIONS.slow }),
        withTiming(-3.5, { duration: DURATIONS.slow })
      ),
      -1,
      true
    );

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

  const pupilStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: eyeShift.value }],
  }));

  return (
    <View style={styles.stage}>
      {/* Yellow Ring Halo matching Suxess Crest */}
      <View style={styles.haloCircle} />

      {/* Floating Discovery Sparks */}
      <FloatingSpark
        delay={0}
        offsetX={-58}
        bg={COLORS.yellowTint}
        border={COLORS.yellowEdge}
        icon={mode === "tutor" ? "parent" : "tutor"}
      />
      <FloatingSpark
        delay={550}
        offsetX={0}
        bg={COLORS.greenTint}
        border={COLORS.greenEdge}
        icon="shield"
      />
      <FloatingSpark
        delay={1100}
        offsetX={58}
        bg={COLORS.purpleTint}
        border={COLORS.purpleEdge}
        icon={mode === "tutor" ? "exam-prep" : "star"}
      />

      <Animated.View style={[styles.bookAssembly, bookWrapStyle]}>
        {/* Koko's Peeking Eyes Above the Open Book Spine */}
        <View style={styles.kokoHead}>
          <View style={styles.eyeSocket}>
            <Animated.View style={[styles.pupil, pupilStyle]} />
          </View>
          <View style={styles.eyeSocket}>
            <Animated.View style={[styles.pupil, pupilStyle]} />
          </View>
        </View>

        {/* Open Green Hardcover Base */}
        <View style={styles.hardcoverBase}>
          {/* Left Static Page Stack */}
          <View style={styles.leftPageBase}>
            <View style={[styles.staticLine, { width: "68%" }]} />
            <View style={[styles.staticLine, { width: "82%" }]} />
            <View style={[styles.staticLine, { width: "54%" }]} />
            <View style={styles.sCrestBadge}>
              <Text style={styles.sCrestText}>S</Text>
            </View>
          </View>

          {/* Lime-Green Center Spine */}
          <View style={styles.centerSpine} />

          {/* Right Static Page Stack */}
          <View style={styles.rightPageBase}>
            <View style={[styles.staticLine, { width: "75%" }]} />
            <View style={[styles.staticLine, { width: "60%" }]} />
            <View style={[styles.staticLine, { width: "80%" }]} />
          </View>

          {/* Animated Flipping Pages */}
          <FlippingPage delay={0} accentColor={COLORS.yellow} iconName="maths" />
          <FlippingPage delay={280} accentColor={COLORS.greenSoft} iconName="shield" />
          <FlippingPage delay={560} accentColor={COLORS.blueSoft} iconName="english" />
        </View>

        {/* Golden Bookmark Ribbon */}
        <Svg width={24} height={26} viewBox="0 0 24 26" style={styles.bookmark}>
          <Path
            d="M4 0H20V24L12 18L4 24V0Z"
            fill={COLORS.yellow}
            stroke={COLORS.ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    width: 260,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  haloCircle: {
    position: "absolute",
    width: 224,
    height: 224,
    borderRadius: 112,
    backgroundColor: COLORS.yellowTint,
    borderWidth: 3,
    borderColor: COLORS.yellowBorder,
  },
  sparkPill: {
    position: "absolute",
    top: 30,
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  bookAssembly: {
    alignItems: "center",
    marginTop: 18,
    zIndex: 5,
  },
  kokoHead: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.green,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 6,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 3,
    borderBottomWidth: 0,
    borderColor: COLORS.ink,
    marginBottom: -3,
    zIndex: 8,
  },
  eyeSocket: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.white,
    borderWidth: 2.2,
    borderColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  pupil: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.ink,
  },
  hardcoverBase: {
    width: BOOK_WIDTH,
    height: BOOK_HEIGHT,
    backgroundColor: COLORS.green,
    borderRadius: RADII.lg,
    borderWidth: 3.5,
    borderBottomWidth: 8,
    borderColor: COLORS.ink,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  leftPageBase: {
    flex: 1,
    height: PAGE_H,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 10,
    justifyContent: "space-between",
  },
  rightPageBase: {
    flex: 1,
    height: PAGE_H,
    backgroundColor: COLORS.cream,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 10,
    gap: 10,
  },
  centerSpine: {
    width: 12,
    height: PAGE_H + 6,
    backgroundColor: COLORS.limeSpine,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: 4,
    zIndex: 6,
  },
  staticLine: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.border,
  },
  sCrestBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 4,
  },
  sCrestText: {
    fontFamily: FONTS.black,
    fontSize: 20,
    color: COLORS.yellow,
    lineHeight: 23,
  },
  flipPage: {
    position: "absolute",
    width: PAGE_W,
    height: PAGE_H,
    backgroundColor: COLORS.white,
    borderRadius: 9,
    borderWidth: 2.2,
    borderColor: COLORS.ink,
    padding: 10,
    justifyContent: "center",
    gap: 8,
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
    width: "85%",
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.borderStrong,
  },
  pageLineMid: {
    width: "65%",
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.border,
  },
  pageLineShort: {
    width: "48%",
    height: 6,
    borderRadius: 3,
  },
  bookmark: {
    marginTop: -3,
  },
});

export default BookSearchAnimation;
