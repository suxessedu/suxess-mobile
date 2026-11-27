import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import SubjectPicker from "../../components/SubjectPicker";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const MODE_OPTIONS = [
  { key: "physical", label: "Physical", icon: "location-outline" },
  { key: "online", label: "Online", icon: "videocam-outline" },
  { key: "both", label: "Both (Hybrid)", icon: "globe-outline" },
];

const TeacherOnboardingScreen = ({ navigation }) => {
  const { user, refreshUserProfile } = useContext(AuthContext);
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
      Alert.alert("Enter Address First", "Please type your home or service area address before pinning coordinates.");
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
        Alert.alert("Location Verified", "Your service area coordinates were pinned for proximity matching.");
      } else {
        Alert.alert("Address Saved", "Your text address is saved and will be geocoded automatically.");
      }
    } catch {
      Alert.alert("Address Saved", "Your address will be matched automatically upon submission.");
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.highestQualification?.trim() || !formData.relevantSubjects?.trim()) {
      Alert.alert("Incomplete Profile", "Please enter your highest qualification and select at least one subject.");
      return;
    }
    if (requiresLocation && !formData.homeAddress?.trim()) {
      Alert.alert("Address Required", "Home/service address is required for physical or hybrid tutoring.");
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
      const msg = error.response?.data?.message || "Please ensure all required fields are filled.";
      Alert.alert("Could Not Save Profile", msg);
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
      <SafeAreaView style={styles.successContainer}>
        <View style={styles.successBadge}>
          <Ionicons name="checkmark-circle" size={60} color={COLORS.success} />
        </View>
        <Text style={styles.successTitle}>Tutor Profile Saved!</Text>
        <Text style={styles.successSubtitle}>
          Your teaching mode, subjects, and payout preferences are now active for smart student matching.
        </Text>
        <NeubrutalistButton
          title="Continue to Dashboard"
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          {navigation.canGoBack() ? (
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 36 }} />
          )}
          <Text style={styles.title}>Tutor Profile Setup</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionTitle}>1. Tutoring Delivery Mode</Text>
          <Text style={styles.helperText}>
            Choose how you want to teach students. Physical tutoring matches you with families near your location.
          </Text>

          <View style={styles.modeGrid}>
            {MODE_OPTIONS.map((opt) => {
              const active = formData.tutoringMode === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.modeCard, active && styles.modeCardActive]}
                  onPress={() => handleInputChange("tutoringMode", opt.key)}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={opt.icon}
                    size={20}
                    color={active ? COLORS.brandInk : COLORS.textSecondary}
                  />
                  <Text style={[styles.modeLabel, active && styles.modeLabelActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {requiresLocation && (
            <View style={styles.locationBox}>
              <Text style={styles.label}>Home / Base Area Address *</Text>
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
                  <Text style={styles.label}>Max Travel Distance (km)</Text>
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
                  <Ionicons name="navigate-outline" size={16} color={COLORS.brandInk} />
                  <Text style={styles.pinButtonText}>
                    {isGeocoding
                      ? "Pinning..."
                      : formData.latitude
                      ? "Pinned ✓"
                      : "Verify Area"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <Text style={styles.sectionTitle}>2. Academic Qualifications</Text>

          <Text style={styles.label}>Highest Qualification *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., B.Sc. Mathematics, B.Ed., M.Sc."
            placeholderTextColor={COLORS.textPlaceholder}
            value={formData.highestQualification || ""}
            onChangeText={(v) => handleInputChange("highestQualification", v)}
          />

          <Text style={styles.label}>Subjects You Teach *</Text>
          <TouchableOpacity
            style={[styles.input, styles.subjectSelector]}
            onPress={() => setShowSubjectPicker(true)}
          >
            <Text
              style={{
                color: formData.relevantSubjects ? COLORS.textPrimary : COLORS.textPlaceholder,
                fontSize: 15,
                flex: 1,
              }}
              numberOfLines={2}
            >
              {formData.relevantSubjects || "Tap to choose subjects"}
            </Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} />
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

          <Text style={styles.label}>Teaching Experience</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Years of experience, exam prep track record..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            value={formData.teachingExperience || ""}
            onChangeText={(v) => handleInputChange("teachingExperience", v)}
          />

          <Text style={styles.sectionTitle}>3. Teaching Approach</Text>

          <Text style={styles.label}>Teaching Philosophy</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="How do you help students succeed?"
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            value={formData.teachingPhilosophy || ""}
            onChangeText={(v) => handleInputChange("teachingPhilosophy", v)}
          />

          <Text style={styles.label}>Lesson Planning & Methods</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="How do you structure sessions and track progress?"
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            value={formData.lessonPlanning || ""}
            onChangeText={(v) => handleInputChange("lessonPlanning", v)}
          />

          <Text style={styles.sectionTitle}>4. Guarantor & Safety</Text>

          <Text style={styles.label}>Guarantor's Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name of Guarantor"
            placeholderTextColor={COLORS.textPlaceholder}
            value={formData.guarantorName || ""}
            onChangeText={(v) => handleInputChange("guarantorName", v)}
          />

          <Text style={styles.label}>Guarantor's Contact & Address</Text>
          <TextInput
            style={[styles.input, styles.textAreaSmall]}
            placeholder="Phone number, relationship, and address"
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            value={formData.guarantorAddress || ""}
            onChangeText={(v) => handleInputChange("guarantorAddress", v)}
          />

          <Text style={styles.sectionTitle}>5. Payout Bank Details (For Lesson Earnings)</Text>

          <Text style={styles.label}>Bank Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Access Bank, GTBank, Zenith Bank"
            placeholderTextColor={COLORS.textPlaceholder}
            value={formData.bankName || ""}
            onChangeText={(v) => handleInputChange("bankName", v)}
          />

          <Text style={styles.label}>10-Digit Account Number</Text>
          <TextInput
            style={styles.input}
            placeholder="0123456789"
            placeholderTextColor={COLORS.textPlaceholder}
            keyboardType="number-pad"
            maxLength={10}
            value={formData.accountNumber || ""}
            onChangeText={(v) => handleInputChange("accountNumber", v)}
          />

          <Text style={styles.label}>Account Holder Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Must match your verified legal name"
            placeholderTextColor={COLORS.textPlaceholder}
            value={formData.accountName || ""}
            onChangeText={(v) => handleInputChange("accountName", v)}
          />

          <NeubrutalistButton
            title="Save Tutor Profile"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={{ marginTop: 18 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContainer: { padding: 18, paddingBottom: 44 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 18,
    marginBottom: 6,
  },
  helperText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 19,
  },
  modeGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  modeCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 6,
  },
  modeCardActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.borderStrong,
  },
  modeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  modeLabelActive: {
    color: COLORS.brandInk,
    fontWeight: "800",
  },
  locationBox: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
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
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.brand,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
  },
  pinButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.brandInk,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    minHeight: 50,
    borderRadius: 12,
    fontSize: 15,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  subjectSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  textAreaSmall: { minHeight: 72, paddingTop: 12, textAlignVertical: "top" },
  textArea: { minHeight: 92, paddingTop: 12, textAlignVertical: "top" },
  successContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
  },
  successBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.successLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "800",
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
