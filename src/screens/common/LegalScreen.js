import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";

const LegalScreen = ({ navigation }) => {
  const route = useRoute();
  const { title, content } = route.params || {};

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.cardOuter}>
          <View style={styles.cardLip} />
          <View style={styles.cardFace}>
            <Text style={styles.bodyText}>{content}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 19, fontWeight: "900", color: COLORS.textPrimary },
  scrollContent: { padding: 18, paddingBottom: 40 },
  cardOuter: { position: "relative", paddingBottom: 5 },
  cardLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 5,
    bottom: 0,
    borderRadius: 22,
    backgroundColor: COLORS.cardLip,
  },
  cardFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 20,
  },
  bodyText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});

export default LegalScreen;
