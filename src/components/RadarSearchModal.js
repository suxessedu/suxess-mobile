import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Modal, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withDelay,
  withSequence,
  withTiming,
  withSpring,
  useReducedMotion,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS, DURATIONS } from "../theme/tokens";
import SuxessIcon from "./icons/SuxessIcon";
import CelebrationOverlay from "./ui/CelebrationOverlay";
import Button from "./ui/Button";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const RADAR_SIZE = SCREEN_WIDTH * 0.76;

const RadarRing = ({ delay }) => {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 0.5 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: DURATIONS.slow * 5 }),
        -1,
        false
      )
    );
  }, [reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: (1 - progress.value) * 0.7,
    transform: [{ scale: 0.25 + progress.value * 0.95 }],
  }));

  return <Animated.View style={[styles.radarRing, animStyle]} />;
};

const TutorPin = ({ top, left, delay, toneBg, toneBorder, iconColor }) => {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, SPRINGS.bouncy));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.tutorPin,
        { top, left, backgroundColor: toneBg, borderColor: toneBorder },
        animStyle,
      ]}
    >
      <SuxessIcon name="tutor" size={16} color={iconColor} accentColor={COLORS.yellow} />
    </Animated.View>
  );
};

const RadarSearchModal = ({
  visible,
  studentName = "Student",
  subject = "Tutor",
  isApiReady = false,
  onCancel,
  onReadyToNavigate,
}) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isMatchLocked, setIsMatchLocked] = useState(false);
  const hasTriggeredRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const floatY = useSharedValue(0);

  const statusMessages = [
    "Scanning verified tutors near you...",
    "Matching subject depth and availability...",
    "Checking credentials and lesson ratings...",
    `Ranking top matches for ${subject}...`,
    "Top matching tutors ready!",
  ];

  useEffect(() => {
    if (!visible || reduceMotion) return;
    floatY.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: DURATIONS.slow * 2.5 }),
        withTiming(0, { duration: DURATIONS.slow * 2.5 })
      ),
      -1,
      true
    );
  }, [visible, reduceMotion]);

  useEffect(() => {
    if (!visible) {
      setStatusIndex(0);
      setMinTimeElapsed(false);
      setIsMatchLocked(false);
      hasTriggeredRef.current = false;
      return;
    }

    const interval = setInterval(() => {
      setStatusIndex((prev) =>
        prev < statusMessages.length - 2 ? prev + 1 : prev
      );
    }, 1050);

    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 3100);

    return () => {
      clearInterval(interval);
      clearTimeout(minTimer);
    };
  }, [visible, subject]);

  useEffect(() => {
    if (visible && minTimeElapsed && isApiReady && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      setStatusIndex(statusMessages.length - 1);
      setIsMatchLocked(true);

      const navTimer = setTimeout(() => {
        onReadyToNavigate?.();
      }, 950);

      return () => clearTimeout(navTimer);
    }
  }, [visible, minTimeElapsed, isApiReady]);

  const avatarAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  if (!visible) return null;

  const initial = studentName ? studentName.charAt(0).toUpperCase() : "S";

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={onCancel}>
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          {!isMatchLocked && (
            <Button title="Cancel" variant="secondary" size="sm" onPress={onCancel} />
          )}
        </View>

        <View style={styles.radarContainer}>
          {!isMatchLocked ? (
            <>
              <RadarRing delay={0} />
              <RadarRing delay={650} />
              <RadarRing delay={1300} />

              <TutorPin
                top={RADAR_SIZE * 0.16}
                left={RADAR_SIZE * 0.2}
                delay={700}
                toneBg={COLORS.greenTint}
                toneBorder={COLORS.greenEdge}
                iconColor={COLORS.greenEdge}
              />
              <TutorPin
                top={RADAR_SIZE * 0.22}
                left={RADAR_SIZE * 0.72}
                delay={1400}
                toneBg={COLORS.purpleTint}
                toneBorder={COLORS.purpleEdge}
                iconColor={COLORS.purpleEdge}
              />
              <TutorPin
                top={RADAR_SIZE * 0.7}
                left={RADAR_SIZE * 0.18}
                delay={2100}
                toneBg={COLORS.blueTint}
                toneBorder={COLORS.blueEdge}
                iconColor={COLORS.blueEdge}
              />
              <TutorPin
                top={RADAR_SIZE * 0.66}
                left={RADAR_SIZE * 0.7}
                delay={1100}
                toneBg={COLORS.yellowTint}
                toneBorder={COLORS.yellowEdge}
                iconColor={COLORS.ink}
              />

              <Animated.View style={[styles.centerBadge, avatarAnim]}>
                <Text style={styles.initialText}>{initial}</Text>
              </Animated.View>
            </>
          ) : (
            <CelebrationOverlay size={96} />
          )}
        </View>

        <View style={styles.statusArea}>
          <Text style={styles.searchingTitle}>
            {isMatchLocked ? "Tutors Matched!" : "Finding Your Tutor"}
          </Text>
          <Text style={styles.statusText}>{statusMessages[statusIndex]}</Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACE.lg,
  },
  topBar: {
    width: "100%",
    paddingHorizontal: SPACE.lg,
    alignItems: "flex-end",
    minHeight: 48,
  },
  radarContainer: {
    width: RADAR_SIZE,
    height: RADAR_SIZE,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  radarRing: {
    position: "absolute",
    width: RADAR_SIZE,
    height: RADAR_SIZE,
    borderRadius: RADAR_SIZE / 2,
    borderWidth: 2.5,
    borderColor: COLORS.yellowEdge,
    backgroundColor: COLORS.yellowTint,
  },
  tutorPin: {
    position: "absolute",
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    borderWidth: 2,
    borderBottomWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  centerBadge: {
    width: 76,
    height: 76,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.yellow,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: COLORS.yellowEdge,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  initialText: {
    fontFamily: FONTS.black,
    fontSize: 30,
    color: COLORS.ink,
  },
  statusArea: {
    paddingHorizontal: SPACE.xl,
    alignItems: "center",
    marginBottom: SPACE.xl,
    minHeight: 84,
  },
  searchingTitle: {
    fontFamily: FONTS.black,
    fontSize: 24,
    color: COLORS.ink,
    marginBottom: 8,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.inkMuted,
    textAlign: "center",
    lineHeight: 22,
  },
});

export default RadarSearchModal;
