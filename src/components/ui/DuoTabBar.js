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
  Home: { icon: "home", label: "Home", fill: COLORS.yellowTint, border: COLORS.yellowEdge, color: COLORS.ink, accent: COLORS.yellow },
  Browse: { icon: "search", label: "Explore", fill: COLORS.blueTint, border: COLORS.blueEdge, color: COLORS.blueEdge, accent: COLORS.blue },
  "My Requests": { icon: "requests", label: "Lessons", fill: COLORS.greenTint, border: COLORS.greenEdge, color: COLORS.greenEdge, accent: COLORS.green },
  Account: { icon: "account", label: "Profile", fill: COLORS.purpleTint, border: COLORS.purpleEdge, color: COLORS.purpleEdge, accent: COLORS.purple },
};

const TabButton = ({ route, isFocused, onPress }) => {
  const meta = TAB_META[route.name] || TAB_META.Home;
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (isFocused) {
      scale.value = withSequence(
        withSpring(1.16, SPRINGS.bouncy),
        withSpring(1, SPRINGS.snappy)
      );
      rotate.value = withSequence(
        withSpring(-6, SPRINGS.bouncy),
        withSpring(0, SPRINGS.snappy)
      );
    }
  }, [isFocused]);

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    <Pressable
      onPress={() => {
        hapticSelect();
        onPress();
      }}
      style={styles.tabItem}
    >
      <Animated.View
        style={[
          styles.iconPill,
          isFocused && {
            backgroundColor: meta.fill,
            borderColor: meta.border,
            borderWidth: 2,
            borderBottomWidth: 3,
          },
          iconAnimStyle,
        ]}
      >
        <SuxessIcon
          name={meta.icon}
          size={22}
          color={isFocused ? meta.color : COLORS.placeholder}
          accentColor={isFocused ? meta.accent : COLORS.borderStrong}
        />
      </Animated.View>
      <Text style={[styles.label, isFocused && styles.labelFocused]}>
        {meta.label}
      </Text>
    </Pressable>
  );
};

const DuoTabBar = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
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
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconPill: {
    width: 48,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 3,
  },
  labelFocused: {
    fontFamily: FONTS.black,
    color: COLORS.ink,
  },
});

export default DuoTabBar;
