import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const PaymentInstructionsScreen = ({ navigation }) => {
  const route = useRoute();
  const { requestId, selectedTutorIds = [], amountNgn } = route.params || {};

  const [paymentConfig, setPaymentConfig] = useState({
    paystackEnabled: false,
    flutterwaveEnabled: false,
    manualFallbackEnabled: true,
    defaultAmountNgn: amountNgn || 5000,
  });
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeReference, setActiveReference] = useState(null);
  const [showManualTransfer, setShowManualTransfer] = useState(false);

  useEffect(() => {
    api
      .get("/payments/config")
      .then((res) => {
        setPaymentConfig((prev) => ({ ...prev, ...res.data }));
        if (!res.data?.paystackEnabled && !res.data?.flutterwaveEnabled) {
          setShowManualTransfer(true);
        }
      })
      .catch(() => {
        setShowManualTransfer(true);
      })
      .finally(() => setLoadingConfig(false));
  }, []);

  const feeDisplay = amountNgn || paymentConfig.defaultAmountNgn || 5000;

  const copyToClipboard = async (text) => {
    await Clipboard.setStringAsync(text);
    Alert.alert("Copied", "Account number copied to clipboard.");
  };

  const handleOnlinePayment = async (provider) => {
    setIsSubmitting(true);
    try {
      const res = await api.post("/payments/initialize", {
        requestId,
        provider,
        selectedTutorIds,
      });

      if (res.data?.alreadyPaid) {
        Alert.alert("Already Paid", "This request is already paid and queued for matching.", [
          { text: "Go to Dashboard", onPress: () => navigation.popToTop() },
        ]);
        return;
      }

      if (res.data?.authorizationUrl) {
        setActiveReference(res.data.reference);
        await Linking.openURL(res.data.authorizationUrl);
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Could not start online checkout.";
      Alert.alert("Payment Error", msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOnlinePayment = async () => {
    if (!activeReference) return;
    setIsSubmitting(true);
    try {
      const res = await api.get(`/payments/verify/${activeReference}`);
      if (res.data?.ok && res.data?.status === "Success") {
        Alert.alert(
          "Payment Verified! 🎉",
          "Your payment was confirmed instantly. We are now matching you with your tutor.",
          [{ text: "Go to Dashboard", onPress: () => navigation.popToTop() }]
        );
      } else {
        Alert.alert(
          "Not Confirmed Yet",
          "If you just completed payment in your browser, wait a few seconds and tap Verify again."
        );
      }
    } catch (error) {
      Alert.alert(
        "Verification Pending",
        error.response?.data?.error || "Payment has not settled yet. Please try again shortly."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleManualConfirmPayment = async () => {
    setIsSubmitting(true);
    try {
      await api.post(`/parents/request/${requestId}/finalize`, {
        selectedTutorIds,
        paymentProvider: "manual",
      });
      Alert.alert(
        "Confirmation Sent",
        "We have received your transfer notification. Your request will move to matching once verified.",
        [{ text: "Go to Dashboard", onPress: () => navigation.popToTop() }]
      );
    } catch {
      Alert.alert("Error", "Could not submit your confirmation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const BankDetail = ({ bank, number, name }) => (
    <View>
      <Text style={styles.bankName}>{bank}</Text>
      <View style={styles.accountRow}>
        <Text style={styles.detailValue}>{number}</Text>
        <TouchableOpacity onPress={() => copyToClipboard(number)} style={{ padding: 6 }}>
          <Ionicons name="copy-outline" size={20} color={COLORS.brandInk} />
        </TouchableOpacity>
      </View>
      <Text style={styles.detailLabel}>{name}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Complete Checkout</Text>
        <View style={{ width: 36 }} />
      </View>

      {loadingConfig ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.amountCard}>
            <Text style={styles.amountLabel}>Matching & Verification Fee</Text>
            <Text style={styles.amountValue}>₦{Number(feeDisplay).toLocaleString()}</Text>
            <Text style={styles.amountSub}>
              Secure instant checkout • Tutor Replacement Guarantee included
            </Text>
          </View>

          {activeReference && (
            <View style={styles.verifyBanner}>
              <Text style={styles.verifyTitle}>Completed payment in your browser?</Text>
              <Text style={styles.verifySub}>Ref: {activeReference}</Text>
              <NeubrutalistButton
                title="Verify My Payment Now"
                onPress={handleVerifyOnlinePayment}
                loading={isSubmitting}
                style={{ marginTop: 10 }}
              />
            </View>
          )}

          {(paymentConfig.paystackEnabled || paymentConfig.flutterwaveEnabled) && (
            <View style={styles.pspSection}>
              <Text style={styles.sectionHeader}>Pay Online Instantly</Text>

              {paymentConfig.paystackEnabled && (
                <NeubrutalistButton
                  title="Pay with Paystack (Card / Transfer / USSD)"
                  onPress={() => handleOnlinePayment("paystack")}
                  loading={isSubmitting}
                  icon={<Ionicons name="lock-closed" size={16} color={COLORS.brandInk} />}
                  style={{ marginBottom: 10 }}
                />
              )}

              {paymentConfig.flutterwaveEnabled && (
                <NeubrutalistButton
                  title="Pay with Flutterwave"
                  variant="secondary"
                  onPress={() => handleOnlinePayment("flutterwave")}
                  loading={isSubmitting}
                  icon={<Ionicons name="card-outline" size={16} color={COLORS.textPrimary} />}
                />
              )}

              <TouchableOpacity
                style={styles.toggleManualBtn}
                onPress={() => setShowManualTransfer((prev) => !prev)}
              >
                <Text style={styles.toggleManualText}>
                  {showManualTransfer ? "Hide Manual Bank Transfer" : "Use Direct Bank Transfer Instead"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {showManualTransfer && (
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Corporate Bank Transfer</Text>
              <BankDetail bank="Zenith Bank" number="1212864590" name="Suxess Tuition Center" />
              <View style={styles.divider} />
              <BankDetail bank="EcoBank" number="4250098388" name="Success Tuition Centre" />

              <Text style={styles.instructionText}>
                After transferring ₦{Number(feeDisplay).toLocaleString()}, tap below so our operations team can confirm immediately.
              </Text>

              <NeubrutalistButton
                title="I Have Transferred"
                onPress={handleManualConfirmPayment}
                loading={isSubmitting}
                style={{ marginTop: 16 }}
              />
            </View>
          )}
        </ScrollView>
      )}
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  scrollContainer: { padding: 18, paddingBottom: 40 },
  amountCard: {
    backgroundColor: COLORS.brand,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    marginBottom: 18,
  },
  amountLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.brandInk,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  amountValue: {
    fontSize: 34,
    fontWeight: "900",
    color: COLORS.brandInk,
    marginVertical: 6,
  },
  amountSub: {
    fontSize: 12,
    color: COLORS.brandInk,
    textAlign: "center",
    opacity: 0.85,
  },
  verifyBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.success,
    marginBottom: 18,
  },
  verifyTitle: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  verifySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  pspSection: { width: "100%", marginBottom: 16 },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  toggleManualBtn: { alignItems: "center", paddingVertical: 14 },
  toggleManualText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textDecorationLine: "underline",
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    width: "100%",
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  bankName: { fontSize: 14, fontWeight: "600", color: COLORS.textSecondary },
  accountRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  detailValue: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginVertical: 2,
  },
  detailLabel: { fontSize: 13, color: COLORS.textSecondary },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 14 },
  instructionText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 14,
    lineHeight: 19,
  },
});

export default PaymentInstructionsScreen;
