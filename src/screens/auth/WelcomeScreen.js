import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import {
  Button,
  DecoCard,
  Chip,
  AmbientGlowBackdrop,
  StaggerItem,
} from "../../components/ui";
import SuxessIllustration from "../../components/icons/SuxessIllustration";

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="yellow" height={280} />
      <View style={styles.topBody}>
        <StaggerItem index={0}>
          <View style={styles.brandRow}>
            <View style={styles.logoFrame}>
              <Image
                source={require("../../../assets/logo.jpeg")}
                style={styles.logo}
              />
            </View>
            <View>
              <Text style={styles.brandName}>Suxess</Text>
              <Text style={styles.brandTag}>TUTOR MARKETPLACE</Text>
            </View>
          </View>
        </StaggerItem>

        <StaggerItem index={1}>
          <DecoCard tone="yellow" style={styles.heroCard}>
            <View style={styles.illustrationRow}>
              <SuxessIllustration variant="welcome" size={148} />
            </View>

            <View style={styles.chipsRow}>
              <Chip label="NIN Verified" icon="shield" tone="green" size="sm" />
              <Chip label="Home & Online" icon="online" tone="blue" size="sm" />
            </View>

            <Text style={styles.heroTitle}>
              Learn faster with tutors who fit.
            </Text>
            <Text style={styles.heroSubtitle}>
              Match with vetted subject specialists for WAEC, JAMB, coding, or everyday schoolwork—online or right at home.
            </Text>
          </DecoCard>
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Get Started"
          onPress={() => navigation.navigate("SignUp")}
        />
        <Button
          title="I Already Have an Account"
          variant="secondary"
          onPress={() => navigation.navigate("Login")}
          style={{ marginTop: SPACE.sm }}
        />
      </StaggerItem>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: "space-between",
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.lg,
  },
  topBody: {
    flex: 1,
    justifyContent: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    marginBottom: SPACE.lg,
  },
  logoFrame: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.yellowEdge,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  logo: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  brandName: {
    fontFamily: FONTS.black,
    fontSize: 22,
    color: COLORS.ink,
    lineHeight: 25,
  },
  brandTag: {
    ...TYPE.overline,
    color: COLORS.inkMuted,
  },
  heroCard: {
    paddingVertical: SPACE.lg,
  },
  illustrationRow: {
    alignItems: "center",
    marginBottom: SPACE.sm,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACE.xs,
    marginBottom: SPACE.sm,
  },
  heroTitle: {
    ...TYPE.hero,
    marginBottom: SPACE.xs,
  },
  heroSubtitle: {
    ...TYPE.body,
    color: COLORS.inkSoft,
  },
  footer: {
    paddingTop: SPACE.md,
  },
});

export default WelcomeScreen;
