import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS, EDGE_DEPTH } from "../theme/tokens";
import SuxessIcon from "./icons/SuxessIcon";
import BottomSheet from "./ui/BottomSheet";
import { hapticSelect } from "../utils/haptics";

const PickerInput = ({
  label,
  selectedValue,
  onValueChange,
  items = [],
  placeholder = "Select an option...",
  error,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const pressed = useSharedValue(0);

  const selectedItem = items.find((item) => item.value === selectedValue);
  const displayLabel = selectedItem ? selectedItem.label : selectedValue;

  const handleSelect = (val) => {
    hapticSelect();
    onValueChange(val);
    setModalVisible(false);
  };

  const triggerAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: pressed.value * 3 },
      { scale: 1 - pressed.value * 0.02 },
    ],
  }));

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={styles.triggerOuter}>
        <View
          style={[
            styles.triggerEdge,
            modalVisible && { backgroundColor: COLORS.yellowEdge },
            !!error && { backgroundColor: COLORS.dangerEdge },
          ]}
        />
        <Pressable
          onPressIn={() => {
            pressed.value = withSpring(1, SPRINGS.snappy);
          }}
          onPressOut={() => {
            pressed.value = withSpring(0, SPRINGS.snappy);
          }}
          onPress={() => {
            hapticSelect();
            setModalVisible(true);
          }}
        >
          <Animated.View
            style={[
              styles.triggerBox,
              modalVisible && styles.triggerBoxActive,
              !!error && styles.triggerBoxError,
              triggerAnimStyle,
            ]}
          >
            <Text
              style={[
                styles.triggerText,
                !selectedValue && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {displayLabel || placeholder}
            </Text>
            <SuxessIcon
              name="chevron-down"
              size={18}
              color={COLORS.inkMuted}
              accentColor={COLORS.yellow}
            />
          </Animated.View>
        </Pressable>
      </View>

      {!!error && (
        <View style={styles.errorRow}>
          <SuxessIcon name="alert" size={14} color={COLORS.danger} accentColor={COLORS.white} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={label || "Choose an Option"}
      >
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.value)}
          renderItem={({ item }) => {
            const isSelected = item.value === selectedValue;
            return (
              <Pressable
                style={[
                  styles.optionRow,
                  isSelected && styles.optionRowSelected,
                ]}
                onPress={() => handleSelect(item.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.optionTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
                {isSelected && (
                  <SuxessIcon
                    name="check"
                    size={18}
                    color={COLORS.ink}
                    accentColor={COLORS.yellow}
                  />
                )}
              </Pressable>
            );
          }}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          style={{ maxHeight: 340 }}
        />
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACE.md,
  },
  label: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.inkSoft,
    marginBottom: 6,
    marginLeft: 2,
  },
  triggerOuter: {
    position: "relative",
    paddingBottom: 3,
  },
  triggerEdge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 3,
    bottom: 0,
    borderRadius: RADII.md,
    backgroundColor: COLORS.borderStrong,
  },
  triggerBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    minHeight: 54,
    paddingHorizontal: 14,
  },
  triggerBoxActive: {
    borderColor: COLORS.yellowEdge,
  },
  triggerBoxError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerTint,
  },
  triggerText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.ink,
    flex: 1,
    marginRight: 8,
  },
  placeholderText: {
    fontFamily: FONTS.body,
    color: COLORS.placeholder,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
    marginLeft: 2,
  },
  errorText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.dangerEdge,
  },
  listContent: {
    paddingVertical: 4,
    gap: 6,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  optionRowSelected: {
    backgroundColor: COLORS.yellowTint,
    borderColor: COLORS.yellowEdge,
  },
  optionText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
  },
  optionTextSelected: {
    fontFamily: FONTS.black,
    color: COLORS.ink,
  },
});

export default PickerInput;
