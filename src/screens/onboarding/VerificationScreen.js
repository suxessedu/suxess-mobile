import React, { useState, useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { pickAndUploadAvatar } from "../../utils/avatarUpload";
import {
  AmbientGlowBackdrop,
  Avatar,
  Button,
  Card,
  Chip,
  DecoCard,
  Input,
  StepPath,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const VerificationScreen = ({ navigation }) => {
  const { user, refreshUserVerification, updateUserFields, markEmailVerified } =
    useContext(AuthContext);
  const { showToast, showAlert } = useToast();

  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nin, setNin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const isParent = user?.role === "parent";

  const handleUploadPhoto = async () => {
    setUploadingPhoto(true);
    try {
      const uploadedUrl = await pickAndUploadAvatar({ showToast });
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl);
        await updateUserFields({ avatarUrl: uploadedUrl });
        showToast({
          title: "Profile Photo Saved!",
          message: "Your portrait photo is set.",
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

  const handleSendEmailOtp = async () => {
    setVerifyingEmail(true);
    try {
      await api.post("/auth/send-verification-otp");
      setOtpSent(true);
      showToast({
        title: "Code Sent!",
        message: `Check ${user?.email} for your 6-digit code.`,
        type: "info",
      });
    } catch (error) {
      showToast({
        title: "Could Not Send",
        message: error.response?.data?.message || "Please try again shortly.",
        type: "error",
      });
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleConfirmEmailOtp = async () => {
    if (!emailOtp.trim()) return;
    setVerifyingEmail(true);
    try {
      await api.post("/auth/verify-email", { otp: emailOtp.trim() });
      await markEmailVerified();
      showToast({
        title: "Email Verified!",
        message: "Your email is confirmed.",
        type: "success",
      });
    } catch (error) {
      showToast({
        title: "Invalid Code",
        message: error.response?.data?.message || "Please check the 6-digit code.",
        type: "error",
      });
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleSubmit = async () => {
    if (!avatarUrl) {
      showToast({
        title: "Profile Photo Required",
        message: "Please upload a clear profile photo before continuing.",
        type: "error",
      });
      return;
    }
    if (!phoneNumber.trim() || !nin.trim()) {
      showToast({
        title: "Missing Info",
        message: "Enter both your phone number and 11-digit NIN.",
        type: "error",
      });
      return;
    }
    if (nin.trim().length !== 11) {
      showToast({
        title: "Check Your NIN",
        message: "Your NIN must be exactly 11 digits.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/users/submit-verification", {
        phoneNumber: phoneNumber.trim(),
        nin: nin.trim(),
      });

      const returnedStatus = response.data?.verificationStatus || "Pending";
      const autoVerified = response.data?.autoVerified;

      if (isParent) {
        await refreshUserVerification(returnedStatus, { avatarUrl });
        navigation.replace("VerificationSuccess");
      } else {
        showAlert({
          type: autoVerified ? "success" : "celebrate",
          title: autoVerified ? "Identity Verified!" : "Verification Submitted!",
          message:
            response.data?.message ||
            "Our safety team is reviewing your details. We will unlock your tutor dashboard once approved!",
          buttonText: "Continue",
          onConfirm: () => refreshUserVerification(returnedStatus, { avatarUrl }),
        });
      }
    } catch (error) {
      showToast({
        title: "Submission Error",
        message: error.response?.data?.message || "Could not submit your details.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="green" height={210} />

      <KeyboardSafeScrollView contentContainerStyle={styles.content}>
        {navigation.canGoBack() ? (
          <StaggerItem index={0}>
            <View style={styles.topRow}>
              <Card
                onPress={() => navigation.goBack()}
                padding={10}
                radius={14}
                style={styles.backBtn}
              >
                <SuxessIcon name="arrow-left" size={20} color={COLORS.ink} />
              </Card>
            </View>
          </StaggerItem>
        ) : null}

        <StaggerItem index={1}>
          <DecoCard tone="green" style={{ marginBottom: SPACE.md }}>
            <Text style={styles.overline}>1-MINUTE PROFILE & SAFETY SETUP</Text>
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>
              Add a clear profile photo and quick NIN safety check so families and educators connect with complete confidence.
            </Text>
          </DecoCard>

          <StepPath
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Photo", icon: "account", state: avatarUrl ? "done" : "active" },
              { label: "NIN Check", icon: "shield", state: avatarUrl ? "active" : "locked" },
              { label: "Trusted", icon: "check", state: "locked" },
            ]}
          />
        </StaggerItem>

        {/* Required Profile Photo Upload Card for BOTH Parents & Tutors */}
        <StaggerItem index={2}>
          <Card style={styles.photoCard}>
            <View style={styles.photoRow}>
              <Avatar
                name={user?.fullName}
                uri={avatarUrl}
                size={80}
                editable
                verified={Boolean(avatarUrl)}
                onPress={handleUploadPhoto}
              />
              <View style={{ flex: 1, marginLeft: SPACE.md }}>
                <View style={styles.photoHeaderRow}>
                  <Text style={styles.photoTitle}>Profile Photo</Text>
                  <Chip
                    label={avatarUrl ? "Uploaded" : "Required *"}
                    tone={avatarUrl ? "green" : "yellow"}
                    size="sm"
                  />
                </View>
                <Text style={styles.photoSub}>
                  {isParent
                    ? "Upload a clear photo so matched tutors recognize your family account."
                    : "Upload a clear headshot—parents see this on your tutor profile card."}
                </Text>
                <Button
                  title={avatarUrl ? "Change Photo" : "Upload Photo"}
                  size="sm"
                  variant={avatarUrl ? "secondary" : "primary"}
                  loading={uploadingPhoto}
                  onPress={handleUploadPhoto}
                  style={{ alignSelf: "flex-start", marginTop: 10 }}
                />
              </View>
            </View>
          </Card>
        </StaggerItem>

        {user && user.isEmailVerified === false && (
          <StaggerItem index={3}>
            <Card tone="yellow" style={{ marginBottom: SPACE.md }}>
              <View style={styles.emailHeaderRow}>
                <SuxessIcon
                  name="mail"
                  size={20}
                  color={COLORS.ink}
                  accentColor={COLORS.yellow}
                />
                <Text style={styles.emailCardTitle}>
                  Confirm Email ({user.email})
                </Text>
              </View>

              {otpSent ? (
                <View>
                  <Input
                    placeholder="Enter 6-digit code"
                    icon="key"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={emailOtp}
                    onChangeText={setEmailOtp}
                    style={{ marginBottom: SPACE.xs }}
                  />
                  <Button
                    title="Verify Email Code"
                    size="sm"
                    onPress={handleConfirmEmailOtp}
                    loading={verifyingEmail}
                  />
                </View>
              ) : (
                <Button
                  title="Send 6-Digit Email Code"
                  size="sm"
                  variant="secondary"
                  onPress={handleSendEmailOtp}
                  loading={verifyingEmail}
                />
              )}
            </Card>
          </StaggerItem>
        )}

        <StaggerItem index={4}>
          <Input
            label="Phone Number *"
            placeholder="e.g. 08012345678"
            icon="phone"
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
          />

          <Input
            label="11-Digit NIN (Encrypted) *"
            placeholder="Enter your 11-digit NIN"
            icon="id-card"
            keyboardType="number-pad"
            maxLength={11}
            value={nin}
            onChangeText={setNin}
          />

          <Button
            title="Save Photo & Verify Identity"
            variant="green"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={{ marginTop: SPACE.xs }}
          />
        </StaggerItem>
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.xxl,
  },
  topRow: {
    alignItems: "flex-start",
    marginBottom: SPACE.md,
  },
  backBtn: {
    width: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  title: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  subtitle: {
    ...TYPE.body,
  },
  photoCard: {
    marginBottom: SPACE.md,
  },
  photoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  photoHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  photoTitle: {
    ...TYPE.h3,
  },
  photoSub: {
    ...TYPE.caption,
    marginTop: 4,
    lineHeight: 17,
  },
  emailHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.xs,
    marginBottom: SPACE.sm,
  },
  emailCardTitle: {
    ...TYPE.h3,
    fontSize: 14,
    flex: 1,
  },
});

export default VerificationScreen;
