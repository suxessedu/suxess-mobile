import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import SubjectPicker from "../../components/SubjectPicker";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const MODE_OPTIONS = [
  { key: "physical", label: "In-Person", icon: "house-chimney", badge: "gold" },
  { key: "online", label: "Online", icon: "laptop-code", badge: "blue" },
  { key: "both", label: "Hybrid", icon: "earth-africa", badge: "green" },
];

const TeacherOnboardingScreen = ({ navigation }) => {
  const { user, refreshUserProfile } = useContext(AuthContext);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    tutoringMode: "both",
    serviceRadiusKm: "15",
  });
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
      const res = await api.post("/common/geocode", { address: formData.homeAddress.trim() });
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
        message: error.response?.data?.message || "Please check your inputs and try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingProfile) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={COLORS.brand} />
      </SafeAreaView>
    );
  }

  if (submissionSuccess) {
    return (
      <SafeAreaView style={styles.successContainer} edges={["top", "bottom"]}>
        <DuoBadge icon="award" color="green" size={88} style={{ marginBottom: 22 }} />
        <Text style={styles.successTitle}>Tutor Profile Live!</Text>
        <Text style={styles.successSubtitle}>
          Your teaching mode, subjects, and bank payout details are active for student matching.
        </Text>
        <NeubrutalistButton
          title="GO TO DASHBOARD"
          variant="success"
          onPress={() => {
            refreshUserProfile({ tutoringMode: formData.tutoringMode });
            if (navigation.canGoBack()) navigation.goBack();
          }}
          style={{ width: "100%" }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        {navigation.canGoBack() ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
        <Text style={styles.title}>Tutor Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardSafeScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.sectionTitle}>1. How Do You Teach?</Text>
        <View style={styles.modeGrid}>
          {MODE_OPTIONS.map((opt) => {
            const active = formData.tutoringMode === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={styles.modeOuter}
                onPress={() => handleInputChange("tutoringMode", opt.key)}
                activeOpacity={0.9}
              >
                <View
                  style={[
                    styles.modeLip,
                    active && { backgroundColor: COLORS.brandDark },
                  ]}
                />
                <View style={[styles.modeCard, active && styles.modeCardActive]}>
                  <DuoBadge
                    icon={opt.icon}
                    color={active ? opt.badge : "neutral"}
                    size={38}
                  />
                  <Text style={[styles.modeLabel, active && styles.modeLabelActive]}>
                    {opt.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {requiresLocation && (
          <View style={styles.locationBox}>
            <Text style={styles.label}>HOME / BASE AREA ADDRESS *</Text>
            <TextInput
              style={[styles.input, styles.textAreaSmall]}
              placeholder="e.g., 14 Admiralty Way, Lekki Phase 1, Lagos"
              placeholderTextColor={COLORS.textPlaceholder}
              multiline
              value={formData.homeAddress || ""}
              onChangeText={(v) => handleInputChange("homeAddress", v)}
            />

            <View style={styles.radiusRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.label}>MAX TRAVEL (KM)</Text>
                <TextInput
                  style={[styles.input, { marginBottom: 0 }]}
                  placeholder="15"
                  keyboardType="numeric"
                  value={String(formData.serviceRadiusKm || "15")}
                  onChangeText={(v) => handleInputChange("serviceRadiusKm", v)}
                />
              </View>
              <TouchableOpacity
                style={styles.pinButton}
                onPress={handlePinLocation}
                disabled={isGeocoding}
              >
                <FontAwesome6 name="location-crosshairs" size={15} color={COLORS.brandInk} />
                <Text style={styles.pinButtonText}>
                  {isGeocoding ? "PINNING..." : formData.latitude ? "PINNED ✓" : "VERIFY AREA"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>2. Qualifications & Subjects</Text>

        <Text style={styles.label}>HIGHEST QUALIFICATION *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., B.Sc. Mathematics, B.Ed., M.Sc."
          placeholderTextColor={COLORS.textPlaceholder}
          value={formData.highestQualification || ""}
          onChangeText={(v) => handleInputChange("highestQualification", v)}
        />

        <Text style={styles.label}>SUBJECTS YOU TEACH *</Text>
        <TouchableOpacity
          style={[styles.input, styles.subjectSelector]}
          onPress={() => setShowSubjectPicker(true)}
        >
          <Text
            style={{
              color: formData.relevantSubjects ? COLORS.textPrimary : COLORS.textPlaceholder,
              fontSize: 15,
              fontWeight: "600",
              flex: 1,
            }}
            numberOfLines={2}
          >
            {formData.relevantSubjects || "Tap to choose subjects"}
          </Text>
          <FontAwesome6 name="chevron-down" size={14} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <SubjectPicker
          visible={showSubjectPicker}
          onClose={() => setShowSubjectPicker(false)}
          selectedSubjects={
            formData.relevantSubjects
              ? formData.relevantSubjects.split(",").map((s) => s.trim()).filter(Boolean)
              : []
          }
          onSelectSubjects={(subjects) =>
            handleInputChange("relevantSubjects", subjects.join(", "))
          }
        />

        <Text style={styles.label}>TEACHING EXPERIENCE</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Years of experience, WAEC/JAMB results..."
          placeholderTextColor={COLORS.textPlaceholder}
          multiline
          value={formData.teachingExperience || ""}
          onChangeText={(v) => handleInputChange("teachingExperience", v)}
        />

        <Text style={styles.sectionTitle}>3. Teaching Style</Text>

        <Text style={styles.label}>TEACHING PHILOSOPHY</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="How do you inspire students to excel?"
          placeholderTextColor={COLORS.textPlaceholder}
          multiline
          value={formData.teachingPhilosophy || ""}
          onChangeText={(v) => handleInputChange("teachingPhilosophy", v)}
        />

        <Text style={styles.label}>LESSON PLANNING</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="How do you structure lessons & track progress?"
          placeholderTextColor={COLORS.textPlaceholder}
          multiline
          value={formData.lessonPlanning || ""}
          onChangeText={(v) => handleInputChange("lessonPlanning", v)}
        />

        <Text style={styles.sectionTitle}>4. Guarantor Details</Text>

        <Text style={styles.label}>GUARANTOR FULL NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="Full Name of Guarantor"
          placeholderTextColor={COLORS.textPlaceholder}
          value={formData.guarantorName || ""}
          onChangeText={(v) => handleInputChange("guarantorName", v)}
        />

        <Text style={styles.label}>GUARANTOR PHONE & ADDRESS</Text>
        <TextInput
          style={[styles.input, styles.textAreaSmall]}
          placeholder="Phone number, relationship, and address"
          placeholderTextColor={COLORS.textPlaceholder}
          multiline
          value={formData.guarantorAddress || ""}
          onChangeText={(v) => handleInputChange("guarantorAddress", v)}
        />

        <Text style={styles.sectionTitle}>5. Bank Payout Account</Text>

        <Text style={styles.label}>BANK NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., GTBank, Access Bank, Zenith Bank"
          placeholderTextColor={COLORS.textPlaceholder}
          value={formData.bankName || ""}
          onChangeText={(v) => handleInputChange("bankName", v)}
        />

        <Text style={styles.label}>10-DIGIT ACCOUNT NUMBER</Text>
        <TextInput
          style={styles.input}
          placeholder="0123456789"
          placeholderTextColor={COLORS.textPlaceholder}
          keyboardType="number-pad"
          maxLength={10}
          value={formData.accountNumber || ""}
          onChangeText={(v) => handleInputChange("accountNumber", v)}
        />

        <Text style={styles.label}>ACCOUNT HOLDER NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="Must match your verified legal name"
          placeholderTextColor={COLORS.textPlaceholder}
          value={formData.accountName || ""}
          onChangeText={(v) => handleInputChange("accountName", v)}
        />

        <NeubrutalistButton
          title="SAVE TUTOR PROFILE"
          onPress={handleSubmit}
          loading={isSubmitting}
          style={{ marginTop: 14 }}
        />
      </KeyboardSafeScrollView>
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
  scrollContainer: { padding: 18, paddingBottom: 48 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 16,
    marginBottom: 10,
  },
  modeGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  modeOuter: {
    flex: 1,
    position: "relative",
    paddingBottom: 4,
  },
  modeLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 16,
    backgroundColor: COLORS.cardLip,
  },
  modeCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 8,
  },
  modeCardActive: {
    backgroundColor: "#FFFDF0",
    borderColor: COLORS.brand,
  },
  modeLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  modeLabelActive: {
    color: COLORS.brandInk,
    fontWeight: "900",
  },
  locationBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  radiusRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  pinButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: COLORS.brand,
    borderBottomWidth: 4,
    borderBottomColor: COLORS.brandDark,
  },
  pinButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.brandInk,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    minHeight: 52,
    borderRadius: 16,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  subjectSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  textAreaSmall: { minHeight: 76, paddingTop: 12, textAlignVertical: "top" },
  textArea: { minHeight: 96, paddingTop: 12, textAlignVertical: "top" },
  successContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },
  successSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 28,
    lineHeight: 22,
  },
});

export default TeacherOnboardingScreen;
