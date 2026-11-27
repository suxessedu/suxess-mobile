import React, { useContext, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, FONTS, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { pickAndUploadAvatar } from "../../utils/avatarUpload";
import {
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  BottomSheet,
  ProgressBar,
  AmbientGlowBackdrop,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

const PRIVACY_POLICY_TEXT = `SUXESS PRIVACY POLICY (NDPA & APP STORE COMPLIANT)

1. Information We Collect
Suxess collects your full name, email address, phone number, National Identification Number (NIN) for identity and child-safety verification, and lesson location details (strictly when physical home tutoring is selected).

2. How We Protect Your Data
Sensitive identity numbers (such as your NIN) are encrypted at rest using industry-standard AES/Fernet symmetric encryption. Parent phone numbers and home addresses remain masked until a verified tutor match is confirmed.

3. Third-Party Processors
Payments are processed securely via licensed PCI-DSS compliant payment gateways (Paystack and Flutterwave). Suxess never stores your debit/credit card numbers. Identity checks are processed via licensed verification partners (Dojah).

4. Data Retention & Account Deletion
You may permanently delete your account and personal data at any time from Account -> Delete My Account, or by emailing support@suxessedu.com.`;

const TERMS_OF_SERVICE_TEXT = `SUXESS TERMS OF SERVICE

1. Platform Role & Safety
Suxess connects parents and adult learners with identity-verified online and in-person tutors. Tutors must maintain accurate academic qualifications, active identity verification, and professional conduct at all times.

2. Bookings, Payments & Replacements
Matching and tuition fees paid through the Suxess platform qualify for our Tutor Replacement Guarantee if an assigned tutor becomes unavailable or is not a fit. Direct off-platform cash payments void platform guarantees and may result in account suspension.

3. Lesson Logging & Reviews
Tutors must log completed session hours accurately. Parents may confirm or flag logged lessons within the app and leave honest performance ratings.

4. Account Conduct
Suxess reserves the right to suspend accounts that submit falsified credentials, harass users, or violate child-safety guidelines.`;

const GroupRow = ({ icon, accent, label, detail, onPress, isLast = false }) => {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPressIn={() => {
        scale.value = withSpring(0.985, SPRINGS.snappy);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
    >
      <Animated.View
        style={[
          styles.groupRow,
          !isLast && styles.groupRowDivider,
          animStyle,
        ]}
      >
        <SuxessIcon
          name={icon}
          size={20}
          color={COLORS.ink}
          accentColor={accent}
        />
        <View style={{ flex: 1, marginHorizontal: SPACE.sm }}>
          <Text style={styles.rowTitle}>{label}</Text>
          {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
        </View>
        <SuxessIcon name="chevron-right" size={16} color={COLORS.inkMuted} />
      </Animated.View>
    </Pressable>
  );
};

const AccountTab = ({ navigation }) => {
  const { user, logout, deleteAccount, updateUserFields } = useContext(AuthContext);
  const { showToast } = useToast();
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handleUploadPhoto = async () => {
    setUploadingPhoto(true);
    try {
      const uploadedUrl = await pickAndUploadAvatar({ showToast });
      if (uploadedUrl) {
        await updateUserFields({ avatarUrl: uploadedUrl });
        showToast({
          title: "Photo Saved!",
          message: "Your profile photo has been updated.",
          type: "success",
        });
      }
    } catch (error) {
      showToast({
        title: "Upload Failed",
        message:
          error.response?.data?.message || "Could not upload photo right now.",
        type: "error",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      setShowDeleteSheet(false);
    } catch (error) {
      setIsDeleting(false);
      showToast({
        title: "Deletion Failed",
        message:
          error.response?.data?.message || "Could not delete account right now.",
        type: "error",
      });
    }
  };

  const isVerified = user?.verificationStatus === "Verified";
  const isTutor = user?.role === "teacher";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AmbientGlowBackdrop tone={isTutor ? "blue" : "purple"} height={210} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <StaggerItem index={0}>
          <DecoCard tone={isTutor ? "blue" : "purple"} style={styles.profileHero}>
            <View style={styles.heroHeaderRow}>
              <Avatar
                name={user?.fullName}
                uri={user?.avatarUrl}
                size={76}
                editable
                onPress={handleUploadPhoto}
              />
              <View style={{ flex: 1, marginLeft: SPACE.md }}>
                <Text style={styles.userName} numberOfLines={2}>
                  {user?.fullName}
                </Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user?.email}
                </Text>
                <Chip
                  label={
                    uploadingPhoto
                      ? "Uploading..."
                      : user?.avatarUrl
                      ? "Update Photo"
                      : "Upload Photo"
                  }
                  icon="camera"
                  tone="white"
                  size="sm"
                  onPress={handleUploadPhoto}
                  style={{ alignSelf: "flex-start", marginTop: 8 }}
                />
              </View>
            </View>

            <View style={styles.badgesRow}>
              <Chip
                label={isTutor ? "Educator" : "Parent / Student"}
                icon={isTutor ? "tutor" : "parent"}
                tone="white"
                size="sm"
              />
              <Chip
                label={user?.verificationStatus || "Unverified"}
                icon={isVerified ? "shield" : "clock"}
                tone={isVerified ? "green" : "white"}
                size="sm"
              />
            </View>
          </DecoCard>

          <Card style={styles.standingCard}>
            <View style={styles.standingHeader}>
              <Text style={styles.standingTitle}>
                {isTutor ? "Educator Standing" : "Family Trust Standing"}
              </Text>
              <Text style={styles.standingPct}>
                {isVerified
                  ? user?.profileComplete === false
                    ? "75%"
                    : "100%"
                  : "45%"}
              </Text>
            </View>
            <ProgressBar
              progress={
                isVerified ? (user?.profileComplete === false ? 0.75 : 1) : 0.45
              }
              tone="green"
              height={8}
              style={{ marginBottom: SPACE.sm }}
            />
            <View style={styles.badgesRow}>
              <Chip label="Email Active" icon="check" tone="green" size="sm" />
              <Chip
                label={isVerified ? "NIN Verified" : "NIN Pending"}
                icon="shield"
                tone={isVerified ? "yellow" : "cream"}
                size="sm"
              />
              {user?.isPremium ? (
                <Chip label="Suxess Assured" icon="crown" tone="purple" size="sm" />
              ) : null}
            </View>
          </Card>
        </StaggerItem>

        {(isTutor || !isVerified) && (
          <StaggerItem index={1}>
            <Text style={styles.sectionLabel}>WORKSPACE</Text>
            <Card padding={0} style={styles.groupCard}>
              {isTutor && (
                <GroupRow
                  icon="settings"
                  accent={COLORS.yellow}
                  label="Tutor Profile, Photo & Payouts"
                  detail="Portrait photo, subjects, travel radius & bank"
                  onPress={() => navigation.navigate("TeacherOnboarding")}
                  isLast={isVerified}
                />
              )}
              {!isVerified && (
                <GroupRow
                  icon="shield"
                  accent={COLORS.green}
                  label="Verify My Identity"
                  detail="Complete your 1-minute NIN safety check"
                  onPress={() => navigation.navigate("Verification")}
                  isLast
                />
              )}
            </Card>
          </StaggerItem>
        )}

        <StaggerItem index={2}>
          <Text style={styles.sectionLabel}>SUPPORT & LEGAL</Text>
          <Card padding={0} style={styles.groupCard}>
            <GroupRow
              icon="support"
              accent={COLORS.blue}
              label="Help & Contact Support"
              detail="Message the Suxess operations desk"
              onPress={() => navigation.navigate("ContactAdmin")}
            />
            <GroupRow
              icon="lock"
              accent={COLORS.purple}
              label="Privacy Policy"
              detail="NDPA encryption & data protection"
              onPress={() =>
                navigation.navigate("Legal", {
                  title: "Privacy Policy",
                  content: PRIVACY_POLICY_TEXT,
                })
              }
            />
            <GroupRow
              icon="book"
              accent={COLORS.yellow}
              label="Terms of Service"
              detail="Platform rules & replacement guarantee"
              onPress={() =>
                navigation.navigate("Legal", {
                  title: "Terms of Service",
                  content: TERMS_OF_SERVICE_TEXT,
                })
              }
              isLast
            />
          </Card>
        </StaggerItem>

        <StaggerItem index={3}>
          <View style={styles.actionsBlock}>
            <Button
              title="Sign Out"
              variant="secondary"
              icon={<SuxessIcon name="sign-out" size={18} color={COLORS.ink} />}
              onPress={logout}
            />

            <Button
              title="Delete My Account"
              variant="ghost"
              icon={
                <SuxessIcon
                  name="delete"
                  size={16}
                  color={COLORS.danger}
                  accentColor={COLORS.dangerBorder}
                />
              }
              textStyle={{ color: COLORS.dangerEdge }}
              onPress={() => setShowDeleteSheet(true)}
              style={{ marginTop: SPACE.xs }}
            />
          </View>
        </StaggerItem>
      </ScrollView>

      <BottomSheet
        visible={showDeleteSheet}
        onClose={() => setShowDeleteSheet(false)}
        title="Delete Your Account?"
        subtitle="This permanently erases your personal profile, encrypted NIN, and open requests. This action cannot be undone."
        primaryAction={{
          label: "Delete Permanently",
          variant: "danger",
          onPress: handleConfirmDelete,
          loading: isDeleting,
        }}
        secondaryAction={{
          label: "Keep My Account",
          onPress: () => setShowDeleteSheet(false),
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  scrollContent: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
  },
  profileHero: {
    marginBottom: SPACE.sm,
  },
  standingCard: {
    marginBottom: SPACE.md,
  },
  standingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  standingTitle: {
    ...TYPE.h3,
  },
  standingPct: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.green,
  },
  heroHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACE.md,
  },
  userName: {
    ...TYPE.h1,
    fontSize: 21,
  },
  userEmail: {
    ...TYPE.body,
    fontSize: 13.5,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionLabel: {
    ...TYPE.overline,
    marginLeft: 4,
    marginBottom: 8,
    marginTop: 6,
  },
  groupCard: {
    marginBottom: SPACE.md,
    overflow: "hidden",
  },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: SPACE.md,
  },
  groupRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
  },
  rowDetail: {
    ...TYPE.caption,
    marginTop: 2,
  },
  actionsBlock: {
    marginTop: SPACE.sm,
  },
});

export default AccountTab;
