import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import BottomSheetModal from "../../components/BottomSheetModal";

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

const MenuItem = ({ icon, label, onPress, danger = false }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.iconContainer, danger && { backgroundColor: "#FEE2E2" }]}>
      <Ionicons name={icon} size={20} color={danger ? COLORS.error : COLORS.brandInk} />
    </View>
    <Text style={[styles.menuItemText, danger && { color: COLORS.error }]}>{label}</Text>
    <Ionicons name="chevron-forward-outline" size={18} color={COLORS.textSecondary} />
  </TouchableOpacity>
);

const AccountTab = ({ navigation }) => {
  const { user, logout, deleteAccount } = useContext(AuthContext);
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      setShowDeleteSheet(false);
    } catch (error) {
      setIsDeleting(false);
      Alert.alert(
        "Deletion Failed",
        error.response?.data?.message || "Could not delete account right now. Please try again."
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.fullName || "U").charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userRole}>
            {user?.role === "parent" ? "Parent / Student Account" : "Verified Tutor Account"}
          </Text>
        </View>

        <View style={styles.menu}>
          <Text style={styles.menuHeader}>Account</Text>
          {user?.role === "teacher" && (
            <MenuItem
              icon="person-circle-outline"
              label="Edit Tutor Profile & Payouts"
              onPress={() => navigation.navigate("TeacherOnboarding")}
            />
          )}
          {user?.verificationStatus !== "Verified" && (
            <MenuItem
              icon="shield-checkmark-outline"
              label="Verify My Identity"
              onPress={() => navigation.navigate("Verification")}
            />
          )}

          <Text style={styles.menuHeader}>Support & Legal</Text>
          <MenuItem
            icon="help-buoy-outline"
            label="Help & Contact Support"
            onPress={() => navigation.navigate("ContactAdmin")}
          />
          <MenuItem
            icon="document-text-outline"
            label="Privacy Policy"
            onPress={() =>
              navigation.navigate("Legal", {
                title: "Privacy Policy",
                content: PRIVACY_POLICY_TEXT,
              })
            }
          />
          <MenuItem
            icon="reader-outline"
            label="Terms of Service"
            onPress={() =>
              navigation.navigate("Legal", {
                title: "Terms of Service",
                content: TERMS_OF_SERVICE_TEXT,
              })
            }
          />

          <Text style={styles.menuHeader}>Session & Data</Text>
          <MenuItem icon="log-out-outline" label="Sign Out" onPress={logout} />
          <MenuItem
            icon="trash-outline"
            label="Delete My Account"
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
          label: "Delete Account Permanently",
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
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    alignItems: "center",
    paddingVertical: 28,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: COLORS.brand,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
  },
  avatarText: { fontSize: 32, fontWeight: "800", color: COLORS.brandInk },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  userRole: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontWeight: "600",
  },
  menu: { marginTop: 14, marginHorizontal: 18 },
  menuHeader: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingVertical: 8,
    marginTop: 10,
  },
  menuItem: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  menuItemText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
});

export default AccountTab;
