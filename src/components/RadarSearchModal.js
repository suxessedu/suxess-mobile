import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import CelebrationBurst from "./CelebrationBurst";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const RADAR_SIZE = SCREEN_WIDTH * 0.75;

const RadarRing = ({ delay, isCompleted }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isCompleted) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [isCompleted]);

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 1.25],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.8, 0.35, 0],
  });

  return (
    <Animated.View
      style={[
        styles.radarRing,
        {
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
};

const TutorPin = ({ top, left, delay, isLocked }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      style={[
        styles.tutorPin,
        {
          top,
          left,
          opacity: opacityAnim,
          transform: [
            { scale: isLocked ? Animated.multiply(scaleAnim, 1.25) : scaleAnim },
          ],
          backgroundColor: isLocked ? COLORS.brand : COLORS.surface,
          borderColor: isLocked ? COLORS.borderStrong : COLORS.brand,
        },
      ]}
    >
      <Ionicons
        name="school"
        size={14}
        color={isLocked ? COLORS.brandInk : COLORS.textPrimary}
      />
    </Animated.View>
  );
};

const RadarSearchModal = ({
  visible,
  studentName = "Student",
  subject = "Tutor",
  isApiReady = false, // Controlled by parent API response
  onCancel,
  onReadyToNavigate, // Single source of truth callback
}) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isMatchLocked, setIsMatchLocked] = useState(false);
  const characterBounce = useRef(new Animated.Value(0)).current;
  const hasTriggeredRef = useRef(false);

  const statusMessages = [
    "Searching nearby verified tutors…",
    "Checking subject match & schedule…",
    "Reviewing credentials and ratings…",
    `Matching top candidates for ${subject}…`,
    "Top matching tutors found! 🎉",
  ];

  // Character subtle idle floating / breathing animation
  useEffect(() => {
    if (!visible) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(characterBounce, {
          toValue: -6,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(characterBounce, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [visible]);

  // Minimum duration timer (~3.2s)
  useEffect(() => {
    if (!visible) {
      setStatusIndex(0);
      setMinTimeElapsed(false);
      setIsMatchLocked(false);
      hasTriggeredRef.current = false;
      return;
    }

    const interval = setInterval(() => {
      setStatusIndex((prev) => {
        if (prev < statusMessages.length - 2) return prev + 1;
        return prev;
      });
    }, 1100);

    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 3200);

    return () => {
      clearInterval(interval);
      clearTimeout(minTimer);
    };
  }, [visible, subject]);

  // Single Source of Truth Navigation Check:
  // Trigger only when BOTH minimum animation time has elapsed AND backend API is ready!
  useEffect(() => {
    if (visible && minTimeElapsed && isApiReady && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      setStatusIndex(statusMessages.length - 1);
      setIsMatchLocked(true);

      // Short delay for celebration burst, then navigate
      const navTimer = setTimeout(() => {
        onReadyToNavigate?.();
      }, 1000);

      return () => clearTimeout(navTimer);
    }
  }, [visible, minTimeElapsed, isApiReady]);

  if (!visible) return null;

  const initial = studentName ? studentName.charAt(0).toUpperCase() : "S";

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={onCancel}>
      <SafeAreaView style={styles.container}>
        {/* Top Cancel */}
        <View style={styles.topBar}>
          {!isMatchLocked && (
            <TouchableOpacity onPress={onCancel} style={styles.cancelBtn} activeOpacity={0.7}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Center Radar Animation Area */}
        <View style={styles.radarContainer}>
          {!isMatchLocked ? (
            <>
              {/* Concentric Pulsing Radar Rings */}
              <RadarRing delay={0} isCompleted={isMatchLocked} />
              <RadarRing delay={600} isCompleted={isMatchLocked} />
              <RadarRing delay={1200} isCompleted={isMatchLocked} />

              {/* Staggered Discovered Tutor Pins */}
              <TutorPin top={RADAR_SIZE * 0.18} left={RADAR_SIZE * 0.22} delay={800} />
              <TutorPin top={RADAR_SIZE * 0.25} left={RADAR_SIZE * 0.72} delay={1600} />
              <TutorPin top={RADAR_SIZE * 0.72} left={RADAR_SIZE * 0.2} delay={2400} />
              <TutorPin top={RADAR_SIZE * 0.66} left={RADAR_SIZE * 0.7} delay={1200} />

              {/* Center Student Character Avatar */}
              <Animated.View
                style={[
                  styles.centerAvatar,
                  {
                    transform: [{ translateY: characterBounce }],
                  },
                ]}
              >
                <Text style={styles.initialText}>{initial}</Text>
                <View style={styles.characterEyeLeft} />
                <View style={styles.characterEyeRight} />
              </Animated.View>
            </>
          ) : (
            /* Match Found Celebration Confetti Burst */
            <CelebrationBurst />
          )}
        </View>

        {/* Status Text Area */}
        <View style={styles.statusArea}>
          <Text style={styles.searchingTitle}>
            {isMatchLocked ? "Tutors Matched!" : "Finding Best Match"}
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
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
  },
  topBar: {
    width: "100%",
    paddingHorizontal: 20,
    alignItems: "flex-end",
    height: 44,
  },
  cancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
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
    borderWidth: 2,
    borderColor: COLORS.brand,
    backgroundColor: "rgba(255, 195, 0, 0.08)",
  },
  tutorPin: {
    position: "absolute",
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  centerAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.brand,
    borderWidth: 3,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
    zIndex: 10,
    position: "relative",
  },
  initialText: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.brandInk,
  },
  characterEyeLeft: {
    position: "absolute",
    top: 20,
    left: 22,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.brandInk,
  },
  characterEyeRight: {
    position: "absolute",
    top: 20,
    right: 22,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.brandInk,
  },
  statusArea: {
    paddingHorizontal: 30,
    alignItems: "center",
    marginBottom: 40,
    minHeight: 80,
  },
  searchingTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});

export default RadarSearchModal;
