import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";

const PaymentInstructionsScreen = ({ navigation }) => {
  const route = useRoute();
  const { showToast, showAlert } = useToast();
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
      .catch(() => setShowManualTransfer(true))
      .finally(() => setLoadingConfig(false));
  }, []);

  const feeDisplay = amountNgn || paymentConfig.defaultAmountNgn || 5000;

  const copyToClipboard = async (text) => {
    await Clipboard.setStringAsync(text);
    showToast({
      title: "Copied!",
      message: `Account number ${text} copied to clipboard.`,
      type: "info",
    });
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
        showAlert({
          type: "success",
          icon: "circle-check",
          title: "Already Paid!",
          message: "Your request is already paid and queued for matching.",
          buttonText: "GO TO HOME",
          onConfirm: () => navigation.popToTop(),
        });
        return;
      }

      if (res.data?.authorizationUrl) {
        setActiveReference(res.data.reference);
        await Linking.openURL(res.data.authorizationUrl);
      }
    } catch (error) {
      showToast({
        title: "Checkout Error",
        message: error.response?.data?.message || "Could not launch payment.",
        type: "error",
      });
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
        showAlert({
          type: "celebrate",
          icon: "trophy",
          title: "Payment Verified!",
          message: "Awesome! We are now finalizing your tutor match.",
          buttonText: "GO TO HOME",
          onConfirm: () => navigation.popToTop(),
        });
      } else {
        showToast({
          title: "Still Processing",
          message: "Wait a few seconds after completing checkout and tap Verify again.",
          type: "info",
        });
      }
    } catch (error) {
      showToast({
        title: "Not Confirmed Yet",
        message: error.response?.data?.error || "Payment has not settled yet.",
        type: "error",
      });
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
      showAlert({
        type: "celebrate",
        icon: "rocket",
        title: "Confirmation Sent!",
        message: "Our team is verifying your transfer and matching your tutor right away.",
        buttonText: "BACK TO HOME",
        onConfirm: () => navigation.popToTop(),
      });
    } catch {
      showToast({
        title: "Error",
        message: "Could not submit your confirmation. Please try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const BankDetail = ({ bank, number, name }) => (
    <View>
      <Text style={styles.bankName}>{bank}</Text>
      <View style={styles.accountRow}>
        <Text style={styles.detailValue}>{number}</Text>
        <TouchableOpacity onPress={() => copyToClipboard(number)} style={styles.copyPill}>
          <FontAwesome6 name="copy" size={14} color={COLORS.brandInk} solid />
          <Text style={styles.copyPillText}>COPY</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.detailLabel}>{name}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Activate Match</Text>
        <View style={{ width: 40 }} />
      </View>

      {loadingConfig ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.amountOuter}>
            <View style={styles.amountLip} />
            <View style={styles.amountFace}>
              <DuoBadge icon="shield-halved" color="green" size={48} style={{ marginBottom: 10 }} />
              <Text style={styles.amountLabel}>ONE-TIME MATCHING FEE</Text>
              <Text style={styles.amountValue}>₦{Number(feeDisplay).toLocaleString()}</Text>
              <Text style={styles.amountSub}>
                Includes full background vetting & Free Tutor Replacement Guarantee
              </Text>
            </View>
          </View>

          {activeReference && (
            <View style={styles.verifyBanner}>
              <Text style={styles.verifyTitle}>Completed checkout in your browser?</Text>
              <Text style={styles.verifySub}>Ref: {activeReference}</Text>
              <NeubrutalistButton
                title="VERIFY MY PAYMENT"
                variant="success"
                onPress={handleVerifyOnlinePayment}
                loading={isSubmitting}
                style={{ marginTop: 10 }}
              />
            </View>
          )}

          {(paymentConfig.paystackEnabled || paymentConfig.flutterwaveEnabled) && (
            <View style={styles.pspSection}>
              {paymentConfig.paystackEnabled && (
                <NeubrutalistButton
                  title="PAY WITH PAYSTACK"
                  onPress={() => handleOnlinePayment("paystack")}
                  loading={isSubmitting}
                  icon={<FontAwesome6 name="bolt" size={15} color={COLORS.brandInk} />}
                />
              )}

              {paymentConfig.flutterwaveEnabled && (
                <NeubrutalistButton
                  title="PAY WITH FLUTTERWAVE"
                  variant="blue"
                  onPress={() => handleOnlinePayment("flutterwave")}
                  loading={isSubmitting}
                  icon={<FontAwesome6 name="credit-card" size={15} color="#FFFFFF" />}
                  style={{ marginTop: 8 }}
                />
              )}

              <TouchableOpacity
                style={styles.toggleManualBtn}
                onPress={() => setShowManualTransfer((prev) => !prev)}
              >
                <Text style={styles.toggleManualText}>
                  {showManualTransfer ? "HIDE BANK TRANSFER" : "USE BANK TRANSFER INSTEAD"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {showManualTransfer && (
            <View style={styles.cardOuter}>
              <View style={styles.cardLip} />
              <View style={styles.cardFace}>
                <Text style={styles.cardHeader}>DIRECT BANK TRANSFER</Text>
                <BankDetail bank="Zenith Bank" number="1212864590" name="Suxess Tuition Center" />
                <View style={styles.divider} />
                <BankDetail bank="EcoBank" number="4250098388" name="Success Tuition Centre" />

                <NeubrutalistButton
                  title="I HAVE TRANSFERRED"
                  variant="success"
                  onPress={handleManualConfirmPayment}
                  loading={isSubmitting}
                  style={{ marginTop: 18 }}
                />
              </View>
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
  scrollContainer: { padding: 18, paddingBottom: 40 },
  amountOuter: { position: "relative", paddingBottom: 6, marginBottom: 18 },
  amountLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 6,
    bottom: 0,
    borderRadius: 24,
    backgroundColor: COLORS.brandDark,
  },
  amountFace: {
    backgroundColor: COLORS.brand,
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: "#78350F",
    letterSpacing: 0.8,
  },
  amountValue: {
    fontSize: 38,
    fontWeight: "900",
    color: COLORS.brandInk,
    marginVertical: 4,
  },
  amountSub: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.brandInk,
    textAlign: "center",
    opacity: 0.85,
  },
  verifyBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.green,
    marginBottom: 18,
  },
  verifyTitle: { fontSize: 15, fontWeight: "900", color: COLORS.textPrimary },
  verifySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  pspSection: { width: "100%", marginBottom: 14 },
  toggleManualBtn: { alignItems: "center", paddingVertical: 14 },
  toggleManualText: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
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
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  cardHeader: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
    marginBottom: 14,
  },
  bankName: { fontSize: 13, fontWeight: "700", color: COLORS.textSecondary },
  accountRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 4 },
  detailValue: {
    fontSize: 22,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  copyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.brand,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brandDark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  copyPillText: { fontSize: 11, fontWeight: "900", color: COLORS.brandInk },
  detailLabel: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  divider: { height: 1.5, backgroundColor: COLORS.surfaceAlt, marginVertical: 14 },
});

export default PaymentInstructionsScreen;
