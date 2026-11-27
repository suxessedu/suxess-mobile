import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "./DuoBadge";

const VerificationBanner = ({ onPress, status }) => {
  const isPending = status === "Pending";

  return (
    <TouchableOpacity
      style={styles.outer}
      onPress={onPress}
      disabled={isPending}
      activeOpacity={0.9}
    >
      <View
        style={[
          styles.lip,
          { backgroundColor: isPending ? COLORS.cardLip : COLORS.orangeDark },
        ]}
      />
      <View
        style={[
          styles.face,
          isPending ? styles.pendingFace : styles.activeFace,
        ]}
      >
        <DuoBadge
          icon={isPending ? "hourglass-half" : "shield-halved"}
          color={isPending ? "gold" : "orange"}
          size={42}
        />
        <View style={styles.textContainer}>
          <Text style={styles.title}>
            {isPending ? "Verification Under Review" : "Verify Your Identity"}
          </Text>
          <Text style={styles.subtitle}>
            {isPending
              ? "Our safety team is reviewing your details."
              : "Tap to complete your 1-minute safety check."}
          </Text>
        </View>
        {!isPending && (
          <FontAwesome6 name="chevron-right" size={15} color={COLORS.textPrimary} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  outer: { position: "relative", paddingBottom: 4, marginBottom: 14 },
  lip: { position: "absolute", left: 0, right: 0, top: 4, bottom: 0, borderRadius: 18 },
  face: {
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
  },
  activeFace: { backgroundColor: COLORS.orangeSoft, borderColor: COLORS.orange },
  pendingFace: { backgroundColor: COLORS.surface, borderColor: COLORS.border },
  textContainer: { flex: 1, marginHorizontal: 12 },
  title: { fontSize: 15, fontWeight: "900", color: COLORS.textPrimary },
  subtitle: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, marginTop: 2 },
});

export default VerificationBanner;
