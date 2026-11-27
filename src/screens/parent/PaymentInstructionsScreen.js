import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { COLORS, FONTS, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import {
  Button,
  Card,
  DecoCard,
  Chip,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { FormScreenSkeleton } from "../../components/SkeletonLoader";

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
          title: "Already Paid!",
          message: "Your request is already paid and queued for matching.",
          buttonText: "Go to Home",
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
          title: "Payment Verified!",
          message: "Awesome! We are now finalizing your tutor match.",
          buttonText: "Go to Home",
          onConfirm: () => navigation.popToTop(),
        });
      } else {
        showToast({
          title: "Still Processing",
          message:
            "Wait a few seconds after completing checkout and tap Verify again.",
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
        title: "Confirmation Sent!",
        message:
          "Our team is verifying your transfer and matching your tutor right away.",
        buttonText: "Back to Home",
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
    <View style={styles.bankBlock}>
      <Text style={styles.bankName}>{bank}</Text>
      <View style={styles.accountRow}>
        <Text style={styles.accountNumber}>{number}</Text>
        <Chip
          label="Copy"
          icon="copy"
          tone="yellow"
          size="sm"
          onPress={() => copyToClipboard(number)}
        />
      </View>
      <Text style={styles.accountHolder}>{name}</Text>
    </View>
  );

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
        <Text style={styles.title}>Activate Tutor Match</Text>
        <View style={{ width: 42 }} />
      </View>

      {loadingConfig ? (
        <FormScreenSkeleton />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <StaggerItem index={0}>
            <DecoCard tone="yellow" style={styles.feeHero}>
              <Chip
                label="ONE-TIME MATCHING FEE"
                icon="shield"
                tone="green"
                size="sm"
                style={{ alignSelf: "flex-start", marginBottom: SPACE.xs }}
              />
              <Text style={styles.amountValue}>
                ₦{Number(feeDisplay).toLocaleString()}
              </Text>
              <Text style={styles.amountSub}>
                Covers full NIN background vetting and our Free Tutor Replacement Guarantee.
              </Text>
            </DecoCard>
          </StaggerItem>

          {activeReference && (
            <StaggerItem index={1}>
              <Card tone="green" style={{ marginBottom: SPACE.md }}>
                <Text style={styles.verifyTitle}>
                  Completed checkout in your browser?
                </Text>
                <Text style={styles.verifySub}>Ref: {activeReference}</Text>
                <Button
                  title="Verify My Payment"
                  variant="green"
                  onPress={handleVerifyOnlinePayment}
                  loading={isSubmitting}
                  style={{ marginTop: SPACE.sm }}
                />
              </Card>
            </StaggerItem>
          )}

          {(paymentConfig.paystackEnabled ||
            paymentConfig.flutterwaveEnabled) && (
            <StaggerItem index={2}>
              <View style={styles.pspSection}>
                {paymentConfig.paystackEnabled && (
                  <Button
                    title="Pay with Paystack"
                    icon={<SuxessIcon name="wallet" size={18} color={COLORS.ink} accentColor={COLORS.white} />}
                    onPress={() => handleOnlinePayment("paystack")}
                    loading={isSubmitting}
                  />
                )}

                {paymentConfig.flutterwaveEnabled && (
                  <Button
                    title="Pay with Flutterwave"
                    variant="blue"
                    icon={<SuxessIcon name="wallet" size={18} color={COLORS.white} accentColor={COLORS.yellow} />}
                    onPress={() => handleOnlinePayment("flutterwave")}
                    loading={isSubmitting}
                    style={{ marginTop: SPACE.xs }}
                  />
                )}

                <Button
                  title={
                    showManualTransfer
                      ? "Hide Bank Transfer"
                      : "Use Bank Transfer Instead"
                  }
                  variant="ghost"
                  onPress={() => setShowManualTransfer((prev) => !prev)}
                  style={{ marginTop: SPACE.xs }}
                />
              </View>
            </StaggerItem>
          )}

          {showManualTransfer && (
            <StaggerItem index={3}>
              <Card>
                <Text style={styles.cardHeader}>DIRECT BANK TRANSFER</Text>
                <BankDetail
                  bank="Zenith Bank"
                  number="1212864590"
                  name="Suxess Tuition Center"
                />
                <View style={styles.divider} />
                <BankDetail
                  bank="EcoBank"
                  number="4250098388"
                  name="Success Tuition Centre"
                />

                <Button
                  title="I Have Transferred"
                  variant="green"
                  onPress={handleManualConfirmPayment}
                  loading={isSubmitting}
                  style={{ marginTop: SPACE.md }}
                />
              </Card>
            </StaggerItem>
          )}
        </ScrollView>
      )}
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
  scrollContainer: {
    padding: SPACE.lg,
    paddingBottom: SPACE.xxl,
  },
  feeHero: {
    marginBottom: SPACE.md,
  },
  amountValue: {
    fontFamily: FONTS.black,
    fontSize: 38,
    color: COLORS.ink,
    lineHeight: 44,
    marginBottom: 4,
  },
  amountSub: {
    ...TYPE.body,
    fontSize: 14,
  },
  verifyTitle: {
    ...TYPE.h3,
  },
  verifySub: {
    ...TYPE.caption,
    marginTop: 2,
  },
  pspSection: {
    marginBottom: SPACE.md,
  },
  cardHeader: {
    ...TYPE.overline,
    marginBottom: SPACE.sm,
  },
  bankBlock: {
    paddingVertical: 2,
  },
  bankName: {
    ...TYPE.caption,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  accountNumber: {
    fontFamily: FONTS.black,
    fontSize: 22,
    color: COLORS.ink,
    letterSpacing: 0.6,
  },
  accountHolder: {
    ...TYPE.bodyBold,
    fontSize: 14,
  },
  divider: {
    height: 1.5,
    backgroundColor: COLORS.border,
    marginVertical: SPACE.md,
  },
});

export default PaymentInstructionsScreen;
