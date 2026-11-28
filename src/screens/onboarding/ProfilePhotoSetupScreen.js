import React, { useState, useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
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
  StaggerItem,
  StepPath,
} from "../../components/ui";

const ProfilePhotoSetupScreen = () => {
  const { user, updateUserFields, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
  const [uploading, setUploading] = useState(false);

  const isParent = user?.role === "parent";

  const handleUpload = async () => {
    setUploading(true);
    try {
      const uploadedUrl = await pickAndUploadAvatar({ showToast });
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl);
        showToast({
          title: "Photo Uploaded!",
          message: "Looking sharp! Tap Continue to enter your workspace.",
          type: "success",
        });
      }
    } catch (error) {
      showToast({
        title: "Upload Failed",
        message:
          error.response?.data?.message ||
          "Could not upload your photo right now. Please try again.",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleContinue = async () => {
    if (!avatarUrl) {
      showToast({
        title: "Profile Photo Required",
        message: "Please upload a clear profile picture to complete setup.",
        type: "error",
      });
      return;
    }
    await updateUserFields({ avatarUrl });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone={isParent ? "yellow" : "green"} height={220} />

      <View style={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone={isParent ? "yellow" : "green"} style={styles.heroCard}>
            <Chip
              label="FINAL ONBOARDING STEP"
              tone="white"
              size="sm"
              style={{ alignSelf: "flex-start", marginBottom: 8 }}
            />
            <Text style={styles.title}>Add Your Profile Photo</Text>
            <Text style={styles.subtitle}>
              {isParent
                ? "Parents and tutors on Suxess use real profile photos so every home or online lesson starts with trust."
                : "Upload a friendly portrait headshot so parents recognize and shortlist you in the Tutors directory."}
            </Text>
          </DecoCard>

          <StepPath
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Account", icon: "check", state: "done" },
              { label: "Profile Photo", icon: "account", state: avatarUrl ? "done" : "active" },
              { label: "Workspace", icon: "home", state: avatarUrl ? "active" : "locked" },
            ]}
          />
        </StaggerItem>

        <StaggerItem index={1}>
          <Card style={styles.photoCard}>
            <View style={styles.avatarCenter}>
              <Avatar
                name={user?.fullName}
                uri={avatarUrl}
                size={108}
                editable
                verified={Boolean(avatarUrl)}
                onPress={handleUpload}
              />
              <Chip
                label={avatarUrl ? "Photo Ready" : "Required *"}
                tone={avatarUrl ? "green" : "yellow"}
                size="sm"
                style={{ marginTop: 12 }}
              />
              <Text style={styles.photoHint}>
                {avatarUrl
                  ? "Tap your photo anytime if you want to pick a different shot."
                  : "Tap the avatar above or the button below to choose a clear portrait."}
              </Text>
              <Button
                title={avatarUrl ? "Choose Another Photo" : "Select Profile Photo"}
                variant={avatarUrl ? "secondary" : "primary"}
                size="sm"
                loading={uploading}
                onPress={handleUpload}
                style={{ marginTop: 12 }}
              />
            </View>
          </Card>
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Continue to Suxess"
          variant="green"
          onPress={handleContinue}
          disabled={!avatarUrl || uploading}
        />
        <Button
          title="Sign Out"
          variant="ghost"
          size="sm"
          onPress={logout}
          style={{ marginTop: 6 }}
        />
      </StaggerItem>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  heroCard: {
    marginBottom: SPACE.md,
  },
  title: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  subtitle: {
    ...TYPE.body,
  },
  photoCard: {
    paddingVertical: SPACE.lg,
  },
  avatarCenter: {
    alignItems: "center",
  },
  photoHint: {
    ...TYPE.caption,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 260,
    lineHeight: 18,
  },
  footer: {
    paddingTop: SPACE.sm,
  },
});

export default ProfilePhotoSetupScreen;
