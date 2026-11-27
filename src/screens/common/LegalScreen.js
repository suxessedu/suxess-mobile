import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import { Card, DecoCard, StaggerItem } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";

const LegalScreen = ({ navigation }) => {
  const route = useRoute();
  const { title, content } = route.params || {};

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Card
          onPress={() => navigation.goBack()}
          padding={8}
          radius={12}
          style={styles.backBtn}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Card>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <StaggerItem index={0}>
          <DecoCard tone="cream" style={{ marginBottom: SPACE.md }}>
            <Text style={styles.overline}>OFFICIAL POLICY</Text>
            <Text style={styles.heroTitle}>{title}</Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <Card>
            <Text style={styles.bodyText}>{content}</Text>
          </Card>
        </StaggerItem>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...TYPE.h2,
  },
  scrollContent: {
    padding: SPACE.lg,
    paddingBottom: SPACE.xxl,
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  heroTitle: {
    ...TYPE.h1,
  },
  bodyText: {
    ...TYPE.body,
    lineHeight: 24,
  },
});

export default LegalScreen;
