import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import BottomSheetModal from "../../components/BottomSheetModal";
import DuoBadge from "../../components/DuoBadge";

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

const MenuTile = ({ icon, badgeColor, label, sublabel, onPress, danger = false }) => (
  <TouchableOpacity style={styles.tileOuter} onPress={onPress} activeOpacity={0.88}>
    <View style={[styles.tileLip, danger && { backgroundColor: COLORS.coralDark }]} />
    <View style={[styles.tileFace, danger && { borderColor: COLORS.coral, backgroundColor: "#FFF5F5" }]}>
      <DuoBadge icon={icon} color={danger ? "coral" : badgeColor} size={40} />
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={[styles.tileLabel, danger && { color: COLORS.coralDark }]}>{label}</Text>
        {!!sublabel && <Text style={styles.tileSublabel}>{sublabel}</Text>}
      </View>
      <FontAwesome6
        name="chevron-right"
        size={14}
        color={danger ? COLORS.coral : COLORS.textPlaceholder}
      />
    </View>
  </TouchableOpacity>
);

const AccountTab = ({ navigation }) => {
  const { user, logout, deleteAccount } = useContext(AuthContext);
  const { showToast } = useToast();
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      setShowDeleteSheet(false);
    } catch (error) {
      setIsDeleting(false);
      showToast({
        title: "Deletion Failed",
        message: error.response?.data?.message || "Could not delete account right now.",
        type: "error",
      });
    }
  };

  const isVerified = user?.verificationStatus === "Verified";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        {/* Duolingo Profile Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatarLip} />
            <View style={styles.avatarFace}>
              <Text style={styles.avatarText}>
                {(user?.fullName || "U").charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>

          <View style={styles.badgeStrip}>
            <View style={styles.roleChip}>
              <FontAwesome6
                name={user?.role === "parent" ? "child-reaching" : "chalkboard-user"}
                size={12}
                color={COLORS.brandInk}
              />
              <Text style={styles.roleChipText}>
                {user?.role === "parent" ? "PARENT" : "TUTOR"}
              </Text>
            </View>

            <View
              style={[
                styles.verifyChip,
                isVerified
                  ? { backgroundColor: COLORS.greenSoft, borderColor: COLORS.green }
                  : { backgroundColor: COLORS.orangeSoft, borderColor: COLORS.orange },
              ]}
            >
              <FontAwesome6
                name={isVerified ? "shield-check" : "clock"}
                size={12}
                color={isVerified ? COLORS.greenDark : COLORS.orangeDark}
              />
              <Text
                style={[
                  styles.verifyChipText,
                  { color: isVerified ? COLORS.greenDark : COLORS.orangeDark },
                ]}
              >
                {user?.verificationStatus?.toUpperCase() || "UNVERIFIED"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.menu}>
          <Text style={styles.menuHeader}>PROFILE & SETTINGS</Text>
          {user?.role === "teacher" && (
            <MenuTile
              icon="sliders"
              badgeColor="gold"
              label="Tutor Profile & Payouts"
              sublabel="Subjects, Online/Physical mode & bank account"
              onPress={() => navigation.navigate("TeacherOnboarding")}
            />
          )}
          {!isVerified && (
            <MenuTile
              icon="shield-halved"
              badgeColor="green"
              label="Verify My Identity"
              sublabel="Complete 1-minute NIN verification"
              onPress={() => navigation.navigate("Verification")}
            />
          )}

          <Text style={styles.menuHeader}>SUPPORT & LEGAL</Text>
          <MenuTile
            icon="headset"
            badgeColor="blue"
            label="Help & Contact Support"
            sublabel="Message the Suxess operations team"
            onPress={() => navigation.navigate("ContactAdmin")}
          />
          <MenuTile
            icon="user-lock"
            badgeColor="purple"
            label="Privacy Policy"
            sublabel="NDPA data encryption & protection rules"
            onPress={() =>
              navigation.navigate("Legal", {
                title: "Privacy Policy",
                content: PRIVACY_POLICY_TEXT,
              })
            }
          />
          <MenuTile
            icon="scroll"
            badgeColor="orange"
            label="Terms of Service"
            sublabel="Bookings, guarantees & platform conduct"
            onPress={() =>
              navigation.navigate("Legal", {
                title: "Terms of Service",
                content: TERMS_OF_SERVICE_TEXT,
              })
            }
          />

          <Text style={styles.menuHeader}>ACCOUNT ACTIONS</Text>
          <MenuTile
            icon="right-from-bracket"
            badgeColor="neutral"
            label="Sign Out"
            onPress={logout}
          />
          <MenuTile
            icon="trash-can"
            label="Delete My Account"
            sublabel="Permanently erase account & personal data"
            danger
            onPress={() => setShowDeleteSheet(true)}
          />
        </View>
      </ScrollView>

      <BottomSheetModal
        visible={showDeleteSheet}
        onClose={() => setShowDeleteSheet(false)}
        title="Permanently Delete Account?"
        subtitle="This will permanently erase your personal information, encrypted NIN, and open requests. This action cannot be undone."
        primaryAction={{
          label: "DELETE ACCOUNT",
          variant: "danger",
          onPress: handleConfirmDelete,
          loading: isDeleting,
        }}
        secondaryAction={{
          label: "KEEP MY ACCOUNT",
          onPress: () => setShowDeleteSheet(false),
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  heroBanner: {
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  avatarOuter: {
    position: "relative",
    paddingBottom: 6,
  },
  avatarLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 6,
    bottom: 0,
    borderRadius: 28,
    backgroundColor: COLORS.brandDark,
  },
  avatarFace: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: COLORS.brand,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 38, fontWeight: "900", color: COLORS.brandInk },
  userName: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 14,
    letterSpacing: -0.4,
  },
  userEmail: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  badgeStrip: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  roleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.brand,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: "900",
    color: COLORS.brandInk,
    letterSpacing: 0.5,
  },
  verifyChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  verifyChipText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  menu: { marginTop: 12, marginHorizontal: 16 },
  menuHeader: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "900",
    letterSpacing: 0.7,
    paddingVertical: 8,
    marginTop: 10,
  },
  tileOuter: {
    position: "relative",
    paddingBottom: 4,
    marginBottom: 10,
  },
  tileLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: COLORS.cardLip,
  },
  tileFace: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  tileLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  tileSublabel: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

export default AccountTab;
