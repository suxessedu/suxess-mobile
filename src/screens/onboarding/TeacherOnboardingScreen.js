import React, { useState, useContext, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import SubjectPicker from "../../components/SubjectPicker";
import { pickAndUploadAvatar } from "../../utils/avatarUpload";
import {
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  Input,
  ProgressBar,
  CleanScreenHeader,
  AmbientGlowBackdrop,
  CelebrationOverlay,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon, { resolveSubjectIconName } from "../../components/icons/SuxessIcon";
import { FormScreenSkeleton } from "../../components/SkeletonLoader";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const MODE_OPTIONS = [
  { key: "physical", label: "Home Visit", icon: "location", tone: "yellow" },
  { key: "online", label: "Online Live", icon: "online", tone: "blue" },
  { key: "both", label: "Both", icon: "tutor", tone: "green" },
];

const TeacherOnboardingScreen = ({ navigation }) => {
  const { user, refreshUserProfile, updateUserFields } = useContext(AuthContext);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    tutoringMode: "both",
    serviceRadiusKm: "15",
  });
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/teachers/profile")
      .then((res) => {
        if (isMounted && res.data) {
          setFormData((prev) => ({
            ...prev,
            ...res.data,
            serviceRadiusKm: String(res.data.serviceRadiusKm || 15),
          }));
          if (res.data.avatarUrl) {
            setAvatarUrl(res.data.avatarUrl);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingProfile(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleUploadPhoto = async () => {
    setUploadingPhoto(true);
    try {
      const uploadedUrl = await pickAndUploadAvatar({ showToast });
      if (uploadedUrl) {
        setAvatarUrl(uploadedUrl);
        await updateUserFields({ avatarUrl: uploadedUrl });
        showToast({
          title: "Photo Updated!",
          message: "Parents can now see your profile portrait in the Tutors directory.",
          type: "success",
        });
      }
    } catch (error) {
      showToast({
        title: "Upload Failed",
        message: error.response?.data?.message || "Could not upload photo right now.",
        type: "error",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const requiresLocation = formData.tutoringMode !== "online";

  const handlePinLocation = async () => {
    if (!formData.homeAddress?.trim()) {
      showToast({
        title: "Enter Address First",
        message: "Type your home or base area before pinning coordinates.",
        type: "error",
      });
      return;
    }
    setIsGeocoding(true);
    try {
      const res = await api.post("/common/geocode", {
        address: formData.homeAddress.trim(),
      });
      if (res.data?.latitude && res.data?.longitude) {
        setFormData((prev) => ({
          ...prev,
          latitude: res.data.latitude,
          longitude: res.data.longitude,
          homeAddress: res.data.formattedAddress || prev.homeAddress,
        }));
        showToast({
          title: "Area Pinned!",
          message: "Your coordinates are saved for nearby student matching.",
          type: "success",
        });
      } else {
        showToast({
          title: "Address Saved",
          message: "Your address text is ready and will match automatically.",
          type: "info",
        });
      }
    } catch {
      showToast({
        title: "Address Ready",
        message: "Your location will be saved with your profile.",
        type: "info",
      });
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSubmit = async () => {
    if (!avatarUrl) {
      showToast({
        title: "Profile Photo Required",
        message: "Upload your portrait photo so parents can see your profile card.",
        type: "error",
      });
      return;
    }
    if (!formData.highestQualification?.trim() || !formData.relevantSubjects?.trim()) {
      showToast({
        title: "Incomplete Profile",
        message: "Add your qualification and select at least one subject.",
        type: "error",
      });
      return;
    }
    if (requiresLocation && !formData.homeAddress?.trim()) {
      showToast({
        title: "Address Required",
        message: "Enter your base area address for physical/hybrid lessons.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/teachers/profile", {
        ...formData,
        userId: user.id,
        serviceRadiusKm: parseFloat(formData.serviceRadiusKm) || 15,
      });
      setSubmissionSuccess(true);
    } catch (error) {
      showToast({
        title: "Save Failed",
        message:
          error.response?.data?.message ||
          "Please check your inputs and try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSubjectsList = formData.relevantSubjects
    ? formData.relevantSubjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const completedSections = [
    Boolean(avatarUrl),
    Boolean(formData.tutoringMode && (!requiresLocation || formData.homeAddress?.trim())),
    Boolean(formData.highestQualification?.trim() && selectedSubjectsList.length > 0),
    Boolean(formData.teachingPhilosophy?.trim() || formData.teachingExperience?.trim()),
    Boolean(formData.bankName?.trim() && formData.accountNumber?.trim()),
  ].filter(Boolean).length;

  if (loadingProfile) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <FormScreenSkeleton />
      </SafeAreaView>
    );
  }

  if (submissionSuccess) {
    return (
      <SafeAreaView style={styles.successContainer} edges={["top", "bottom"]}>
        <DecoCard tone="green" style={{ width: "100%", marginBottom: SPACE.lg }}>
          <View style={{ alignItems: "center", marginBottom: SPACE.sm }}>
            <CelebrationOverlay size={88} />
          </View>
          <Text style={styles.overline}>PROFILE READY</Text>
          <Text style={styles.successTitle}>Tutor Profile Live!</Text>
          <Text style={styles.successSubtitle}>
            Parents can now view your photo, subjects, and credentials in the Suxess Tutors directory.
          </Text>
        </DecoCard>

        <Button
          title="Go to Dashboard"
          variant="green"
          onPress={() => {
            refreshUserProfile({ tutoringMode: formData.tutoringMode, avatarUrl });
            if (navigation.canGoBack()) navigation.goBack();
          }}
          style={{ width: "100%" }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="green" height={190} />

      <CleanScreenHeader
        title="Tutor Profile"
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      />

      <View style={styles.progressHeader}>
        <ProgressBar progress={completedSections / 5} tone="green" height={8} />
      </View>

      <KeyboardSafeScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Portrait Photo Upload Card */}
        <StaggerItem index={0}>
          <Card style={styles.photoCard}>
            <View style={styles.photoRow}>
              <Avatar
                name={user?.fullName}
                uri={avatarUrl}
                size={82}
                editable
                onPress={handleUploadPhoto}
              />
              <View style={{ flex: 1, marginLeft: SPACE.md }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <Text style={styles.photoTitle}>Your Tutor Portrait</Text>
                  <Chip
                    label={avatarUrl ? "Uploaded" : "Required *"}
                    tone={avatarUrl ? "green" : "yellow"}
                    size="sm"
                  />
                </View>
                <Text style={styles.photoSub}>
                  Upload a clear, friendly headshot—parents see this on your tutor card before booking.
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

        <StaggerItem index={1}>
          <Text style={styles.sectionTitle}>How Do You Teach?</Text>
          <View style={styles.modeGrid}>
            {MODE_OPTIONS.map((opt) => {
              const active = formData.tutoringMode === opt.key;
              return (
                <Card
                  key={opt.key}
                  onPress={() => handleInputChange("tutoringMode", opt.key)}
                  tone={active ? opt.tone : undefined}
                  padding={SPACE.sm}
                  radius={RADII.md}
                  style={styles.modeCard}
                  contentStyle={styles.modeInner}
                >
                  <SuxessIcon
                    name={opt.icon}
                    size={20}
                    color={COLORS.ink}
                    accentColor={COLORS.yellow}
                  />
                  <Text style={styles.modeLabel}>{opt.label}</Text>
                </Card>
              );
            })}
          </View>

          {requiresLocation && (
            <Card style={{ marginBottom: SPACE.md }}>
              <Input
                label="Home / Base Area Address *"
                placeholder="e.g., 14 Admiralty Way, Lekki Phase 1, Lagos"
                icon="location"
                multiline
                value={formData.homeAddress || ""}
                onChangeText={(v) => handleInputChange("homeAddress", v)}
              />

              <View style={styles.radiusRow}>
                <View style={{ flex: 1, marginRight: SPACE.sm }}>
                  <Input
                    label="Max Travel (km)"
                    placeholder="15"
                    keyboardType="numeric"
                    value={String(formData.serviceRadiusKm || "15")}
                    onChangeText={(v) => handleInputChange("serviceRadiusKm", v)}
                    style={{ marginBottom: 0 }}
                  />
                </View>
                <Button
                  title={
                    isGeocoding
                      ? "Pinning..."
                      : formData.latitude
                      ? "Pinned"
                      : "Verify Area"
                  }
                  size="sm"
                  variant={formData.latitude ? "green" : "primary"}
                  onPress={handlePinLocation}
                  loading={isGeocoding}
                />
              </View>
            </Card>
          )}
        </StaggerItem>

        <StaggerItem index={2}>
          <Text style={styles.sectionTitle}>Qualifications & Subjects</Text>
          <Input
            label="Highest Qualification *"
            placeholder="e.g., B.Sc. Mathematics, B.Ed., M.Sc."
            icon="tutor"
            value={formData.highestQualification || ""}
            onChangeText={(v) => handleInputChange("highestQualification", v)}
          />

          <Text style={styles.fieldLabel}>Subjects You Teach *</Text>
          <Card
            onPress={() => setShowSubjectPicker(true)}
            style={{ marginBottom: SPACE.md }}
            contentStyle={styles.subjectTriggerRow}
          >
            <View style={{ flex: 1 }}>
              {selectedSubjectsList.length > 0 ? (
                <View style={styles.subjectChipsWrap}>
                  {selectedSubjectsList.map((subj) => (
                    <Chip
                      key={subj}
                      label={subj}
                      icon={resolveSubjectIconName(subj)}
                      tone="yellow"
                      size="sm"
                    />
                  ))}
                </View>
              ) : (
                <Text style={styles.placeholderText}>
                  Tap to choose subjects...
                </Text>
              )}
            </View>
            <SuxessIcon name="chevron-down" size={18} color={COLORS.inkMuted} />
          </Card>

          <SubjectPicker
            visible={showSubjectPicker}
            onClose={() => setShowSubjectPicker(false)}
            selectedSubjects={selectedSubjectsList}
            onSelectSubjects={(subjects) =>
              handleInputChange("relevantSubjects", subjects.join(", "))
            }
          />

          <Input
            label="Bio & Teaching Experience"
            placeholder="Years of experience, exam track record (shown on your profile card)..."
            multiline
            value={formData.teachingExperience || ""}
            onChangeText={(v) => handleInputChange("teachingExperience", v)}
          />
        </StaggerItem>

        <StaggerItem index={3}>
          <Text style={styles.sectionTitle}>Teaching Approach</Text>
          <Input
            label="Teaching Philosophy"
            placeholder="How do you inspire students to excel?"
            multiline
            value={formData.teachingPhilosophy || ""}
            onChangeText={(v) => handleInputChange("teachingPhilosophy", v)}
          />
          <Input
            label="Lesson Planning"
            placeholder="How do you structure lessons & track progress?"
            multiline
            value={formData.lessonPlanning || ""}
            onChangeText={(v) => handleInputChange("lessonPlanning", v)}
          />

          <Text style={styles.sectionTitle}>Guarantor Details</Text>
          <Input
            label="Guarantor Full Name"
            placeholder="Full Name of Guarantor"
            icon="account"
            value={formData.guarantorName || ""}
            onChangeText={(v) => handleInputChange("guarantorName", v)}
          />
          <Input
            label="Guarantor Phone & Address"
            placeholder="Phone number, relationship, and address"
            multiline
            value={formData.guarantorAddress || ""}
            onChangeText={(v) => handleInputChange("guarantorAddress", v)}
          />

          <Text style={styles.sectionTitle}>Bank Payout Account</Text>
          <Input
            label="Bank Name"
            placeholder="e.g., GTBank, Access Bank, Zenith Bank"
            icon="bank"
            value={formData.bankName || ""}
            onChangeText={(v) => handleInputChange("bankName", v)}
          />
          <Input
            label="10-Digit Account Number"
            placeholder="0123456789"
            icon="wallet"
            keyboardType="number-pad"
            maxLength={10}
            value={formData.accountNumber || ""}
            onChangeText={(v) => handleInputChange("accountNumber", v)}
          />
          <Input
            label="Account Holder Name"
            placeholder="Must match your verified legal name"
            icon="id-card"
            value={formData.accountName || ""}
            onChangeText={(v) => handleInputChange("accountName", v)}
          />

          <Button
            title="Save Tutor Profile"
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
    backgroundColor: COLORS.cream,
  },
  progressHeader: {
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.xs,
  },
  scrollContainer: {
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.xs,
    paddingBottom: SPACE.xxl,
  },
  photoCard: {
    marginBottom: SPACE.md,
  },
  photoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  photoTitle: {
    ...TYPE.h3,
  },
  photoSub: {
    ...TYPE.caption,
    marginTop: 3,
    lineHeight: 17,
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  sectionTitle: {
    ...TYPE.h2,
    marginTop: SPACE.xs,
    marginBottom: SPACE.sm,
  },
  modeGrid: {
    flexDirection: "row",
    gap: SPACE.xs,
    marginBottom: SPACE.md,
  },
  modeCard: {
    flex: 1,
  },
  modeInner: {
    alignItems: "center",
    gap: 6,
  },
  modeLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.ink,
    textAlign: "center",
  },
  radiusRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.inkSoft,
    marginBottom: 6,
    marginLeft: 2,
  },
  subjectTriggerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subjectChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingRight: 8,
  },
  placeholderText: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.placeholder,
  },
  successContainer: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACE.lg,
  },
  successTitle: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  successSubtitle: {
    ...TYPE.body,
  },
});

export default TeacherOnboardingScreen;
