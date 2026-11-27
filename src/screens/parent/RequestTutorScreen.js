import React, { useState, useContext, useRef } from "react";
import { View, Text, StyleSheet, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { COLORS, FONTS, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PickerInput from "../../components/PickerInput";
import SubjectPicker from "../../components/SubjectPicker";
import RadarSearchModal from "../../components/RadarSearchModal";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";
import {
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  Input,
  CleanScreenHeader,
  AmbientGlowBackdrop,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon, { resolveSubjectIconName } from "../../components/icons/SuxessIcon";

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

const RequestTutorScreen = ({ navigation }) => {
  const route = useRoute();
  const preselectedTutor = route.params?.preselectedTutor || null;
  const initialSubject = route.params?.initialSubject || preselectedTutor?.subjects || "";

  const { user } = useContext(AuthContext);
  const { showToast } = useToast();

  const initialMode =
    preselectedTutor?.tutoringMode === "online" ? "online" : "physical";

  const [formData, setFormData] = useState({
    tutoringMode: initialMode,
    subjects: initialSubject,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);

  const [showRadar, setShowRadar] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);
  const pendingSuggestionsRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const ageInputRef = useRef();
  const gradeInputRef = useRef();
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
    if (!formData.studentName?.trim())
      newErrors.studentName = "Student's name is required";
    if (!formData.studentAge?.trim()) newErrors.studentAge = "Age is required";
    if (!formData.studentGrade?.trim())
      newErrors.studentGrade = "Grade/level is required";
    if (!formData.subjects?.trim())
      newErrors.subjects = "Select at least one subject";
    if (!formData.parentContact?.trim())
      newErrors.parentContact = "Contact phone number is required";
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
        preferredTutorId: preselectedTutor?.id || undefined,
      });

      pendingSuggestionsRef.current = response.data;
      setIsApiReady(true);
    } catch (error) {
      setShowRadar(false);
      setIsSubmitting(false);
      setIsApiReady(false);
      showToast({
        title: "Submission Error",
        message:
          error.response?.data?.message || "Could not submit your request.",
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
        preselectedTutorId: preselectedTutor?.id,
      });
    }
  };

  const handleRadarCancel = () => {
    setShowRadar(false);
    setIsSubmitting(false);
    setIsApiReady(false);
    pendingSuggestionsRef.current = null;
  };

  const selectedSubjectsList = formData.subjects
    ? formData.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="yellow" height={180} />

      <CleanScreenHeader
        title={preselectedTutor ? "Book Tutor" : "Request a Tutor"}
        onBack={() => navigation.goBack()}
      />

      <KeyboardSafeScrollView contentContainerStyle={styles.scrollContainer}>
        {preselectedTutor && (
          <StaggerItem index={0}>
            <Card tone="green" style={styles.preselectedBanner}>
              <View style={styles.preselectedRow}>
                <Avatar
                  name={preselectedTutor.name}
                  uri={preselectedTutor.avatarUrl}
                  size={48}
                  verified
                />
                <View style={{ flex: 1, marginLeft: SPACE.sm }}>
                  <Text style={styles.overline}>PREFERRED EDUCATOR</Text>
                  <Text style={styles.preselectedName}>
                    {preselectedTutor.name}
                  </Text>
                  <Text style={styles.preselectedSub} numberOfLines={1}>
                    {preselectedTutor.qualification || preselectedTutor.subjects}
                  </Text>
                </View>
              </View>
            </Card>
          </StaggerItem>
        )}

        <StaggerItem index={1}>
          <Text style={styles.sectionTitle}>Delivery Mode</Text>
          <View style={styles.modeRow}>
            <Card
              onPress={() => handleInputChange("tutoringMode", "physical")}
              tone={isPhysical ? "yellow" : undefined}
              style={styles.modeCard}
              contentStyle={styles.modeInner}
            >
              <SuxessIcon
                name="location"
                size={22}
                color={COLORS.ink}
                accentColor={COLORS.yellow}
              />
              <Text style={styles.modeTitle}>Home Visit</Text>
              <Text style={styles.modeSub}>In-person lessons</Text>
            </Card>

            <Card
              onPress={() => handleInputChange("tutoringMode", "online")}
              tone={!isPhysical ? "blue" : undefined}
              style={styles.modeCard}
              contentStyle={styles.modeInner}
            >
              <SuxessIcon
                name="online"
                size={22}
                color={COLORS.ink}
                accentColor={COLORS.blue}
              />
              <Text style={styles.modeTitle}>Online Live</Text>
              <Text style={styles.modeSub}>Video sessions</Text>
            </Card>
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <Text style={styles.sectionTitle}>Student Details</Text>

          <Input
            label="Student's Full Name *"
            placeholder="e.g. Samuel Ade"
            icon="parent"
            value={formData.studentName || ""}
            onChangeText={(v) => handleInputChange("studentName", v)}
            error={errors.studentName}
            returnKeyType="next"
            onSubmitEditing={() => ageInputRef.current?.focus()}
          />

          <View style={styles.twoColumnRow}>
            <View style={{ flex: 1, marginRight: SPACE.xs }}>
              <Input
                inputRef={ageInputRef}
                label="Age *"
                placeholder="e.g. 14"
                keyboardType="numeric"
                value={formData.studentAge || ""}
                onChangeText={(v) => handleInputChange("studentAge", v)}
                error={errors.studentAge}
                returnKeyType="next"
                onSubmitEditing={() => gradeInputRef.current?.focus()}
              />
            </View>
            <View style={{ flex: 1, marginLeft: SPACE.xs }}>
              <Input
                inputRef={gradeInputRef}
                label="Grade / Level *"
                placeholder="e.g. JSS 3"
                value={formData.studentGrade || ""}
                onChangeText={(v) => handleInputChange("studentGrade", v)}
                error={errors.studentGrade}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Subjects Needed *</Text>
          <Card
            onPress={() => setShowSubjectPicker(true)}
            tone={selectedSubjectsList.length > 0 ? "yellow" : undefined}
            style={{ marginBottom: errors.subjects ? 4 : SPACE.md }}
            contentStyle={styles.subjectTrigger}
          >
            <View style={{ flex: 1 }}>
              {selectedSubjectsList.length > 0 ? (
                <View style={styles.subjectChipsWrap}>
                  {selectedSubjectsList.map((subj) => (
                    <Chip
                      key={subj}
                      label={subj}
                      icon={resolveSubjectIconName(subj)}
                      tone="white"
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

          {!!errors.subjects && (
            <View style={styles.errorRow}>
              <SuxessIcon
                name="alert"
                size={14}
                color={COLORS.danger}
                accentColor={COLORS.white}
              />
              <Text style={styles.errorText}>{errors.subjects}</Text>
            </View>
          )}

          <SubjectPicker
            visible={showSubjectPicker}
            onClose={() => setShowSubjectPicker(false)}
            selectedSubjects={selectedSubjectsList}
            onSelectSubjects={(subjects) =>
              handleInputChange("subjects", subjects.join(", "))
            }
          />
        </StaggerItem>

        <StaggerItem index={3}>
          <Text style={styles.sectionTitle}>Schedule & Preferences</Text>

          <PickerInput
            label="Preferred Tuition Schedule"
            selectedValue={formData.schedule}
            onValueChange={(v) => handleInputChange("schedule", v)}
            items={scheduleOptions}
          />

          <PickerInput
            label="Session Duration"
            selectedValue={formData.duration}
            onValueChange={(v) => handleInputChange("duration", v)}
            items={durationOptions}
          />

          <Input
            label="Learning Goals (Optional)"
            placeholder="e.g. Prepare for WAEC/JSCE exams, build Math confidence"
            multiline
            value={formData.learningGoals || ""}
            onChangeText={(v) => handleInputChange("learningGoals", v)}
          />

          <Text style={styles.fieldLabel}>Any Previous Tuition Experience?</Text>
          <View style={styles.experienceRow}>
            <Chip
              label="Yes, had a tutor"
              icon="check"
              tone="green"
              selected={formData.previousExperience === true}
              onPress={() => handleInputChange("previousExperience", true)}
            />
            <Chip
              label="First time"
              tone="yellow"
              selected={formData.previousExperience === false}
              onPress={() => handleInputChange("previousExperience", false)}
            />
          </View>

          <Input
            label="Teaching Style Preference"
            placeholder="e.g. Patient, structured, uses visual examples..."
            multiline
            value={formData.stylePreference || ""}
            onChangeText={(v) => handleInputChange("stylePreference", v)}
          />
        </StaggerItem>

        <StaggerItem index={4}>
          <Text style={styles.sectionTitle}>
            {isPhysical ? "Contact & Home Location" : "Parent Contact"}
          </Text>

          <Input
            inputRef={contactInputRef}
            label="Parent Phone Number *"
            placeholder="e.g. 08012345678"
            icon="phone"
            keyboardType="phone-pad"
            value={formData.parentContact || ""}
            onChangeText={(v) => handleInputChange("parentContact", v)}
            error={errors.parentContact}
            returnKeyType={isPhysical ? "next" : "done"}
            onSubmitEditing={() => isPhysical && addressInputRef.current?.focus()}
          />

          {isPhysical ? (
            <Input
              inputRef={addressInputRef}
              label="Home / Lesson Address *"
              placeholder="Street address, neighborhood & city (e.g. Lekki Phase 1, Lagos)"
              icon="location"
              value={formData.houseAddress || ""}
              onChangeText={(v) => handleInputChange("houseAddress", v)}
              error={errors.houseAddress}
              multiline
            />
          ) : (
            <DecoCard tone="blue" style={{ marginBottom: SPACE.md }}>
              <Text style={styles.onlineTitle}>Nationwide Online Matching</Text>
              <Text style={styles.onlineBody}>
                We will match your child with top verified video-session tutors without needing your street address.
              </Text>
            </DecoCard>
          )}

          <Button
            title={
              preselectedTutor
                ? `Continue with ${preselectedTutor.name.split(" ")[0]}`
                : "Find Matching Tutors"
            }
            variant="green"
            onPress={handleSubmit}
            disabled={isSubmitting}
            loading={isSubmitting}
            style={{ marginTop: SPACE.sm }}
          />
        </StaggerItem>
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
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  scrollContainer: {
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.xs,
    paddingBottom: SPACE.xxl,
  },
  preselectedBanner: {
    marginBottom: SPACE.md,
  },
  preselectedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  overline: {
    ...TYPE.overline,
    fontSize: 10,
  },
  preselectedName: {
    ...TYPE.h3,
  },
  preselectedSub: {
    ...TYPE.caption,
  },
  sectionTitle: {
    ...TYPE.h2,
    marginTop: SPACE.xs,
    marginBottom: SPACE.sm,
  },
  modeRow: {
    flexDirection: "row",
    gap: SPACE.sm,
    marginBottom: SPACE.md,
  },
  modeCard: {
    flex: 1,
  },
  modeInner: {
    alignItems: "center",
    paddingVertical: SPACE.sm,
    gap: 4,
  },
  modeTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  modeSub: {
    ...TYPE.caption,
  },
  twoColumnRow: {
    flexDirection: "row",
  },
  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.inkSoft,
    marginBottom: 6,
    marginLeft: 2,
  },
  subjectTrigger: {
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
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: SPACE.md,
    marginLeft: 2,
  },
  errorText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.dangerEdge,
  },
  experienceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACE.xs,
    marginBottom: SPACE.md,
  },
  onlineTitle: {
    ...TYPE.h3,
    marginBottom: 4,
  },
  onlineBody: {
    ...TYPE.body,
    fontSize: 14,
  },
});

export default RequestTutorScreen;
