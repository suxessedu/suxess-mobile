import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  PanResponder,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS, DURATIONS } from "../../theme/tokens";
import Button from "./Button";

const SCREEN_HEIGHT = Dimensions.get("window").height;

/**
 * Gesture-driven Drag-to-Dismiss BottomSheet with Backdrop Fade.
 * Zero blurry drop shadows, flat 2px top/side border.
 */
const BottomSheet = ({
  visible,
  onClose,
  title,
  subtitle,
  icon,
  children,
  primaryAction,
  secondaryAction,
}) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdrop = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      backdrop.value = withTiming(1, { duration: DURATIONS.normal });
      translateY.value = withSpring(0, SPRINGS.smooth);
    } else {
      backdrop.value = withTiming(0, { duration: DURATIONS.fast });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: DURATIONS.fast });
    }
  }, [visible]);

  const dismissSheet = () => {
    backdrop.value = withTiming(0, { duration: DURATIONS.fast });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: DURATIONS.fast }, (done) => {
      if (done && onClose) {
        runOnJS(onClose)();
      }
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) {
          translateY.value = g.dy;
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 110 || g.vy > 0.9) {
          dismissSheet();
        } else {
          translateY.value = withSpring(0, SPRINGS.snappy);
        }
      },
    })
  ).current;

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={dismissSheet}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismissSheet}>
          <Animated.View style={[styles.backdrop, backdropStyle]} />
        </Pressable>

        <Animated.View style={[styles.sheet, sheetStyle]}>
          <SafeAreaView edges={["bottom"]}>
            <View {...panResponder.panHandlers} style={styles.handleZone}>
              <View style={styles.handlePill} />
            </View>

            {icon ? <View style={styles.iconSlot}>{icon}</View> : null}
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

            {children ? <View style={styles.body}>{children}</View> : null}

            {(primaryAction || secondaryAction) && (
              <View style={styles.actions}>
                {primaryAction ? (
                  <Button
                    title={primaryAction.label}
                    variant={primaryAction.variant || "primary"}
                    loading={primaryAction.loading}
                    onPress={primaryAction.onPress}
                  />
                ) : null}
                {secondaryAction ? (
                  <Button
                    title={secondaryAction.label}
                    variant="ghost"
                    onPress={secondaryAction.onPress || dismissSheet}
                    style={{ marginTop: 6 }}
                  />
                ) : null}
              </View>
            )}
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(20, 23, 26, 0.52)",
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.border,
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.md,
  },
  handleZone: {
    alignItems: "center",
    paddingVertical: 12,
  },
  handlePill: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.borderStrong,
  },
  iconSlot: {
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 22,
    color: COLORS.ink,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.inkMuted,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 6,
    marginBottom: 12,
  },
  body: {
    marginVertical: 8,
  },
  actions: {
    marginTop: 10,
  },
});

export default BottomSheet;
