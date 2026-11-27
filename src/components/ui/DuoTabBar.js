import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPRINGS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticSelect } from "../../utils/haptics";

const TAB_META = {
  Home: { icon: "home", label: "Home" },
  Tutors: { icon: "tutor", label: "Tutors" },
  Browse: { icon: "search", label: "Explore" },
  "My Requests": { icon: "calendar", label: "Bookings" },
  Account: { icon: "account", label: "Profile" },
};

const TabButton = ({ route, isFocused, onPress }) => {
  const meta = TAB_META[route.name] || TAB_META.Home;
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isFocused) {
      scale.value = withSequence(
        withSpring(1.12, SPRINGS.bouncy),
        withSpring(1, SPRINGS.snappy)
      );
    }
  }, [isFocused]);

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={() => {
        hapticSelect();
        onPress();
      }}
      style={styles.tabItem}
    >
      <Animated.View style={[styles.iconSlot, iconAnimStyle]}>
        <SuxessIcon
          name={meta.icon}
          size={21}
          color={isFocused ? COLORS.green : COLORS.inkMuted}
          accentColor={isFocused ? COLORS.yellow : COLORS.borderStrong}
        />
      </Animated.View>
      <Text style={[styles.label, isFocused && styles.labelFocused]}>
        {meta.label}
      </Text>
    </Pressable>
  );
};

/**
 * Deen Connect Floating White Capsule Bottom Navigation Bar (Image 1)
 */
const DuoTabBar = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outerWrap,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      <View style={styles.capsule}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabButton
              key={route.key}
              route={route}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  capsule: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSlot: {
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: FONTS.body,
    fontSize: 11.5,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  labelFocused: {
    fontFamily: FONTS.extraBold,
    color: COLORS.green,
  },
});

export default DuoTabBar;
