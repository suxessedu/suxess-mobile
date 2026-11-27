import React, { useRef } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "./DuoBadge";

const RequestCard = ({
  subject,
  level,
  status,
  statusColor,
  submittedTime,
  schedule,
  location,
  onPress,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true, speed: 65, bounciness: 0 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 0, useNativeDriver: true, speed: 35, bounciness: 10 }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });

  const resolvedColor = statusColor || COLORS.orange;

  return (
    <View style={styles.outer}>
      <View style={styles.lip} />
      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
        <Animated.View style={[styles.face, { transform: [{ translateY }] }]}>
          <View style={styles.header}>
            <View style={styles.subjectRow}>
              <DuoBadge icon="book-open" color="gold" size={38} style={{ marginRight: 12 }} />
              <Text style={styles.subject} numberOfLines={2}>
                {subject}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${resolvedColor}20` }]}>
              <View style={[styles.statusDot, { backgroundColor: resolvedColor }]} />
              <Text style={[styles.statusText, { color: resolvedColor }]}>{status}</Text>
            </View>
          </View>

          <View style={styles.body}>
            {!!level && (
              <View style={styles.detailRow}>
                <FontAwesome6 name="graduation-cap" size={13} color={COLORS.blue} />
                <Text style={styles.detailText}>{level}</Text>
              </View>
            )}
            {!!schedule && (
              <View style={styles.detailRow}>
                <FontAwesome6 name="calendar-check" size={13} color={COLORS.purple} />
                <Text style={styles.detailText}>{schedule}</Text>
              </View>
            )}
            {!!location && (
              <View style={styles.detailRow}>
                <FontAwesome6
                  name={location === "Online Session" ? "laptop" : "location-dot"}
                  size={13}
                  color={COLORS.green}
                />
                <Text style={styles.detailText} numberOfLines={1}>
                  {location}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.submitted}>{submittedTime || "Tap for details"}</Text>
            <View style={styles.arrowBadge}>
              <FontAwesome6 name="chevron-right" size={12} color={COLORS.brandInk} />
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    position: "relative",
    paddingBottom: 4,
    marginBottom: 14,
  },
  lip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: COLORS.cardLip,
  },
  face: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  header: {
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.surfaceAlt,
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  subject: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
    flex: 1,
  },
  statusBadge: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: { fontSize: 11, fontWeight: "900", textTransform: "uppercase" },
  body: { paddingHorizontal: 16, paddingVertical: 12, gap: 7 },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginLeft: 10,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  submitted: { fontSize: 12, fontWeight: "700", color: COLORS.textPlaceholder },
  arrowBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.brand,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default RequestCard;
