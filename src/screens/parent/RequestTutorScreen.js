import React, { useState, useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PickerInput from "../../components/PickerInput";
import ToggleSwitch from "../../components/ToggleSwitch";
import SubjectPicker from "../../components/SubjectPicker";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import RadarSearchModal from "../../components/RadarSearchModal";
import DuoBadge from "../../components/DuoBadge";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const scheduleOptions = [
  { label: "Weekly (Once a week)", value: "Weekly" },
  { label: "Bi-Weekly (Twice a week)", value: "Bi-Weekly" },
  { label: "3 Times a Week", value: "3 Times a Week" },
  { label: "Every Working Day (Mon - Fri)", value: "Every Working Day" },
];

const durationOptions = Array.from({ length: 12 }, (_, i) => ({
  label: `${i + 1} Hour${i > 0 ? "s" : ""}`,
  value: `${i + 1} Hour${i > 0 ? "s" : ""}`,
}));

const FormInput = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  keyboardType = "default",
  multiline = false,
  returnKeyType = "next",
  onSubmitEditing,
  inputRef,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          !!error && styles.inputError,
          multiline && styles.textAreaContainer,
        ]}
      >
        <TextInput
          ref={inputRef}
          style={[styles.input, multiline && styles.textAreaInput]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textPlaceholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          multiline={multiline}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          cursorColor={COLORS.brandInk}
        />
      </View>
      {!!error && (
        <View style={styles.errorRow}>
          <FontAwesome6 name="circle-exclamation" size={12} color={COLORS.coral} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const RequestTutorScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ tutoringMode: "physical" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  const [showRadar, setShowRadar] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);
  const pendingSuggestionsRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const ageInputRef = useRef();
  const gradeInputRef = useRef();
  const styleInputRef = useRef();
  const contactInputRef = useRef();
  const addressInputRef = useRef();

  const isPhysical = formData.tutoringMode !== "online";

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.studentName?.trim()) newErrors.studentName = "Student's name is required";
    if (!formData.studentAge?.trim()) newErrors.studentAge = "Age is required";
    if (!formData.studentGrade?.trim()) newErrors.studentGrade = "Grade/level is required";
    if (!formData.subjects?.trim()) newErrors.subjects = "Select at least one subject";
    if (!formData.parentContact?.trim()) newErrors.parentContact = "Contact phone number is required";
    if (isPhysical && !formData.houseAddress?.trim()) {
      newErrors.houseAddress = "Home address is required for physical tutoring";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    Keyboard.dismiss();

    if (!validateForm()) {
      showToast({
        title: "Check Highlighted Fields",
        message: "Fill in all required fields marked in red.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    setIsApiReady(false);
    pendingSuggestionsRef.current = null;
    hasNavigatedRef.current = false;
    setShowRadar(true);

    try {
      const response = await api.post("/parents/request", {
        ...formData,
        parentId: user.id,
      });

      pendingSuggestionsRef.current = response.data;
      setIsApiReady(true);
    } catch (error) {
      setShowRadar(false);
      setIsSubmitting(false);
      setIsApiReady(false);
      showToast({
        title: "Submission Error",
        message: error.response?.data?.message || "Could not submit your request.",
        type: "error",
      });
    }
  };

  const handleRadarNavigate = () => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    setShowRadar(false);
    setIsSubmitting(false);

    if (pendingSuggestionsRef.current) {
      navigation.replace("TutorSuggestions", {
        suggestions: pendingSuggestionsRef.current.suggestions,
        requestId: pendingSuggestionsRef.current.requestId,
        amountNgn: pendingSuggestionsRef.current.amountNgn,
        tutoringMode: pendingSuggestionsRef.current.tutoringMode,
      });
    }
  };

  const handleRadarCancel = () => {
    setShowRadar(false);
    setIsSubmitting(false);
    setIsApiReady(false);
    pendingSuggestionsRef.current = null;
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Find a Tutor</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardSafeScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.sectionTitle}>1. How Should They Teach?</Text>
        <View style={styles.modeToggleRow}>
          <TouchableOpacity
            style={styles.modeOuter}
            onPress={() => handleInputChange("tutoringMode", "physical")}
            activeOpacity={0.9}
          >
            <View
              style={[
                styles.modeLip,
                isPhysical && { backgroundColor: COLORS.brandDark },
              ]}
            />
            <View style={[styles.modeFace, isPhysical && styles.modeFaceActive]}>
              <DuoBadge icon="house-chimney" color={isPhysical ? "gold" : "neutral"} size={38} />
              <Text style={[styles.modeOptionText, isPhysical && styles.modeOptionTextActive]}>
                Physical (Home)
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modeOuter}
            onPress={() => handleInputChange("tutoringMode", "online")}
            activeOpacity={0.9}
          >
            <View
              style={[
                styles.modeLip,
                !isPhysical && { backgroundColor: COLORS.blueDark },
              ]}
            />
            <View style={[styles.modeFace, !isPhysical && styles.modeFaceOnline]}>
              <DuoBadge icon="laptop-code" color={!isPhysical ? "blue" : "neutral"} size={38} />
              <Text style={[styles.modeOptionText, !isPhysical && { color: COLORS.blueDark, fontWeight: "900" }]}>
                Online Session
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>2. Student Details</Text>

        <FormInput
          label="STUDENT'S FULL NAME *"
          placeholder="e.g. Samuel Ade"
          value={formData.studentName}
          onChangeText={(v) => handleInputChange("studentName", v)}
          error={errors.studentName}
          returnKeyType="next"
          onSubmitEditing={() => ageInputRef.current?.focus()}
        />

        <View style={styles.twoColumnRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <FormInput
              inputRef={ageInputRef}
              label="AGE *"
              placeholder="e.g. 14"
              keyboardType="numeric"
              value={formData.studentAge}
              onChangeText={(v) => handleInputChange("studentAge", v)}
              error={errors.studentAge}
              returnKeyType="next"
              onSubmitEditing={() => gradeInputRef.current?.focus()}
            />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <FormInput
              inputRef={gradeInputRef}
              label="GRADE / LEVEL *"
              placeholder="e.g. JSS 3"
              value={formData.studentGrade}
              onChangeText={(v) => handleInputChange("studentGrade", v)}
              error={errors.studentGrade}
            />
          </View>
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>SUBJECTS NEEDED *</Text>
          <TouchableOpacity
            style={[
              styles.inputContainer,
              styles.pickerTrigger,
              !!errors.subjects && styles.inputError,
            ]}
            onPress={() => setShowSubjectPicker(true)}
            activeOpacity={0.85}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: formData.subjects ? COLORS.textPrimary : COLORS.textPlaceholder,
                flex: 1,
              }}
            >
              {formData.subjects || "Tap to select subjects"}
            </Text>
            <FontAwesome6 name="chevron-down" size={14} color={COLORS.textSecondary} />
          </TouchableOpacity>
          {!!errors.subjects && (
            <View style={styles.errorRow}>
              <FontAwesome6 name="circle-exclamation" size={12} color={COLORS.coral} />
              <Text style={styles.errorText}>{errors.subjects}</Text>
            </View>
          )}
        </View>

        <SubjectPicker
          visible={showSubjectPicker}
          onClose={() => setShowSubjectPicker(false)}
          selectedSubjects={
            formData.subjects ? formData.subjects.split(",").map((s) => s.trim()) : []
          }
          onSelectSubjects={(subjects) =>
            handleInputChange("subjects", subjects.join(", "))
          }
        />

        <Text style={styles.sectionTitle}>3. Schedule & Goals</Text>
        <PickerInput
          label="Preferred Tuition Schedule"
          selectedValue={formData.schedule}
          onValueChange={(v) => handleInputChange("schedule", v)}
          items={scheduleOptions}
        />
        <PickerInput
          label="Preferred Duration per Session"
          selectedValue={formData.duration}
          onValueChange={(v) => handleInputChange("duration", v)}
          items={durationOptions}
        />

        <FormInput
          label="LEARNING GOALS (OPTIONAL)"
          placeholder="e.g. Prepare for WAEC/JSCE exams, build Math confidence"
          value={formData.learningGoals}
          onChangeText={(v) => handleInputChange("learningGoals", v)}
          multiline
        />

        <ToggleSwitch
          label="Any Previous Tuition Experience?"
          value={formData.previousExperience}
          onValueChange={(v) => handleInputChange("previousExperience", v)}
        />

        <FormInput
          inputRef={styleInputRef}
          label="TEACHING STYLE PREFERENCE"
          placeholder="e.g. Patient, structured, uses visual examples..."
          value={formData.stylePreference}
          onChangeText={(v) => handleInputChange("stylePreference", v)}
          multiline
        />

        <Text style={styles.sectionTitle}>
          {isPhysical ? "4. Contact & Home Location" : "4. Parent Contact"}
        </Text>

        <FormInput
          inputRef={contactInputRef}
          label="PARENT PHONE NUMBER *"
          placeholder="e.g. 08012345678"
          keyboardType="phone-pad"
          value={formData.parentContact}
          onChangeText={(v) => handleInputChange("parentContact", v)}
          error={errors.parentContact}
          returnKeyType={isPhysical ? "next" : "done"}
          onSubmitEditing={() => isPhysical && addressInputRef.current?.focus()}
        />

        {isPhysical ? (
          <FormInput
            inputRef={addressInputRef}
            label="HOME / LESSON ADDRESS *"
            placeholder="Street address, neighborhood & city (e.g. Lekki Phase 1, Lagos)"
            value={formData.houseAddress}
            onChangeText={(v) => handleInputChange("houseAddress", v)}
            error={errors.houseAddress}
            multiline
          />
        ) : (
          <View style={styles.onlineBanner}>
            <DuoBadge icon="earth-africa" color="blue" size={38} />
            <Text style={styles.onlineBannerText}>
              Online mode active — we'll match you with top verified tutors nationwide without needing your street address!
            </Text>
          </View>
        )}

        <View style={styles.ctaContainer}>
          <NeubrutalistButton
            title="FIND TUTORS NOW"
            onPress={handleSubmit}
            disabled={isSubmitting}
            loading={isSubmitting}
            icon={<FontAwesome6 name="magnifying-glass" size={15} color={COLORS.brandInk} />}
          />
        </View>
      </KeyboardSafeScrollView>

      <RadarSearchModal
        visible={showRadar}
        studentName={formData.studentName}
        subject={formData.subjects || "Subject"}
        isApiReady={isApiReady}
        onCancel={handleRadarCancel}
        onReadyToNavigate={handleRadarNavigate}
      />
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
  scrollContainer: { padding: 16, paddingBottom: 44 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 16,
    marginBottom: 10,
  },
  modeToggleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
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
    borderRadius: 18,
    backgroundColor: COLORS.cardLip,
  },
  modeFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingVertical: 14,
    alignItems: "center",
    gap: 8,
  },
  modeFaceActive: {
    backgroundColor: "#FFFDF0",
    borderColor: COLORS.brand,
  },
  modeFaceOnline: {
    backgroundColor: "#F0F9FF",
    borderColor: COLORS.blue,
  },
  modeOptionText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textSecondary,
  },
  modeOptionTextActive: {
    color: COLORS.brandInk,
    fontWeight: "900",
  },
  onlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 2,
    borderColor: COLORS.blue,
    borderRadius: 18,
    padding: 14,
    marginTop: 4,
  },
  onlineBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.blueDark,
    lineHeight: 19,
  },
  fieldWrapper: { marginBottom: 14 },
  twoColumnRow: { flexDirection: "row" },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
    letterSpacing: 0.5,
  },
  inputContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    minHeight: 54,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  pickerTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputFocused: {
    borderColor: COLORS.brand,
  },
  inputError: {
    borderColor: COLORS.coral,
    backgroundColor: "#FFF5F5",
  },
  input: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
    paddingVertical: 10,
  },
  textAreaContainer: {
    minHeight: 92,
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  textAreaInput: {
    minHeight: 72,
    textAlignVertical: "top",
    width: "100%",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    marginLeft: 2,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.coralDark,
    marginLeft: 5,
    fontWeight: "700",
  },
  ctaContainer: {
    marginTop: 22,
    marginBottom: 10,
  },
});

export default RequestTutorScreen;
