import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "./DuoBadge";

const UpgradeBanner = () => {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      style={styles.outer}
      onPress={() => navigation.navigate("ContactAdmin")}
      activeOpacity={0.9}
    >
      <View style={styles.lip} />
      <View style={styles.face}>
        <DuoBadge icon="crown" color="purple" size={44} />
        <View style={styles.textContainer}>
          <Text style={styles.eyebrow}>SUXESS ASSURED</Text>
          <Text style={styles.title}>Unlock Priority Vetting</Text>
          <Text style={styles.subtitle}>
            Personal academic advisor + instant tutor replacement guarantee.
          </Text>
        </View>
        <FontAwesome6 name="chevron-right" size={15} color={COLORS.purpleDark} />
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
    borderRadius: 20,
    backgroundColor: COLORS.purpleDark,
  },
  face: {
    backgroundColor: COLORS.purpleSoft,
    borderRadius: 20,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.purple,
  },
  textContainer: { flex: 1, marginHorizontal: 12 },
  eyebrow: { fontSize: 10, fontWeight: "900", color: COLORS.purpleDark, letterSpacing: 0.7 },
  title: { fontSize: 16, fontWeight: "900", color: COLORS.textPrimary, marginTop: 1 },
  subtitle: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, marginTop: 2, lineHeight: 17 },
});

export default UpgradeBanner;
