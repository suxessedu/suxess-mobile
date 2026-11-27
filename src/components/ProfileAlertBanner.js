import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "./DuoBadge";

const ProfileAlertBanner = ({ onPress }) => {
  return (
    <TouchableOpacity style={styles.outer} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.lip} />
      <View style={styles.face}>
        <DuoBadge icon="wand-magic-sparkles" color="orange" size={42} />
        <View style={styles.textContainer}>
          <Text style={styles.title}>Complete Your Tutor Profile</Text>
          <Text style={styles.subtitle}>
            Add your subjects & mode to unlock student matches!
          </Text>
        </View>
        <FontAwesome6 name="chevron-right" size={15} color={COLORS.orangeDark} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  outer: { position: "relative", paddingBottom: 4, marginBottom: 14 },
  lip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: COLORS.orangeDark,
  },
  face: {
    backgroundColor: COLORS.orangeSoft,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.orange,
  },
  textContainer: { flex: 1, marginHorizontal: 12 },
  title: { fontSize: 15, fontWeight: "900", color: COLORS.textPrimary },
  subtitle: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, marginTop: 2 },
});

export default ProfileAlertBanner;
