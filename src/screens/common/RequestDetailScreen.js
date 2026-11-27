import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { FontAwesome6 } from "@expo/vector-icons";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import BottomSheetModal from "../../components/BottomSheetModal";
import DuoBadge from "../../components/DuoBadge";
import { RequestDetailSkeleton } from "../../components/SkeletonLoader";

const DetailRow = ({ label, value, isHighlight }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text
      style={[
        styles.detailValue,
        isHighlight && { color: COLORS.brandInk, fontWeight: "700" },
      ]}
    >
      {value || "N/A"}
    </Text>
  </View>
);

const LogLessonModal = ({ visible, onClose, onSubmit }) => {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!date || !duration) return;
    onSubmit({
      lessonDate: date,
      durationHours: duration,
      teacherNotes: notes,
    });
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Log Completed Lesson</Text>
          <Text style={styles.modalSubtitle}>Record tuition session details</Text>

          <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.modalInput}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textPlaceholder}
          />

          <Text style={styles.inputLabel}>Duration in hours</Text>
          <TextInput
            style={styles.modalInput}
            value={duration}
            onChangeText={setDuration}
            placeholder="e.g. 1.5 or 2"
            placeholderTextColor={COLORS.textPlaceholder}
            keyboardType="numeric"
          />

          <Text style={styles.inputLabel}>Session Notes (Optional)</Text>
          <TextInput
            style={[styles.modalInput, { height: 75, textAlignVertical: "top" }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Topics covered, student progress..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <NeubrutalistButton
              title="Submit Log"
              onPress={handleSubmit}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const RateTutorModal = ({ visible, initialReview, onClose, onSubmit }) => {
  const [rating, setRating] = useState(initialReview?.rating || 5);
  const [comment, setComment] = useState(initialReview?.comment || "");

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Rate Your Tutor</Text>
          <Text style={styles.modalSubtitle}>How has your child's learning experience been?</Text>

          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)} style={{ padding: 6 }}>
                <FontAwesome6
                  name="star"
                  size={30}
                  color={star <= rating ? COLORS.brand : "#E5E7EB"}
                  solid
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Feedback (Optional)</Text>
          <TextInput
            style={[styles.modalInput, { height: 80, textAlignVertical: "top" }]}
            value={comment}
            onChangeText={setComment}
            placeholder="Share feedback on punctuality, clarity, and results..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <NeubrutalistButton
              title="Save Rating"
              onPress={() => onSubmit({ rating, comment })}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const RequestDetailScreen = ({ navigation }) => {
  const route = useRoute();
  const requestId = route.params?.requestId || route.params?.id;
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();

  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [rateModalVisible, setRateModalVisible] = useState(false);

  const [activeSheet, setActiveSheet] = useState(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const fetchData = useCallback(() => {
    if (!requestId) {
      setIsLoading(false);
      setFetchError(true);
      return;
    }

    const getData = async () => {
      setIsLoading(true);
      setFetchError(false);
      try {
        const response = await api.get(`/requests/${requestId}`);
        setDetails(response.data);
      } catch (error) {
        console.error("Failed to fetch request details:", error);
        setFetchError(true);
        showToast({
          title: "Error",
          message: "Could not load request details.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    };
    getData();
  }, [requestId]);

  useFocusEffect(fetchData);

  const handleCancelRequest = async () => {
    setIsProcessingAction(true);
    try {
      await api.post(`/requests/${requestId}/cancel`);
      setActiveSheet(null);
      showToast({
        title: "Request Cancelled",
        message: "Your request has been cancelled.",
        type: "info",
      });
      navigation.goBack();
    } catch {
      showToast({ title: "Error", message: "Could not cancel the request.", type: "error" });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleConfirmParentMatch = async () => {
    setIsProcessingAction(true);
    try {
      const res = await api.post(`/requests/${requestId}/confirm-match`);
      setActiveSheet(null);
      fetchData();
      showToast({
        title: res.data?.status === "Matched" ? "Tutor Confirmed! 🎉" : "Approval Saved!",
        message: res.data?.message || "Your confirmation has been recorded.",
        type: "success",
      });
    } catch {
      showToast({ title: "Error", message: "Failed to confirm tutor match.", type: "error" });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleRejectParentMatch = async () => {
    setIsProcessingAction(true);
    try {
      await api.post(`/requests/${requestId}/reject-match`);
      setActiveSheet(null);
      fetchData();
      showToast({
        title: "Match Declined",
        message: "We are looking for another tutor for you.",
        type: "info",
      });
    } catch {
      showToast({ title: "Error", message: "Failed to decline match.", type: "error" });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleAcceptTeacherOffer = async () => {
    setIsProcessingAction(true);
    try {
      const res = await api.post(`/teachers/assignments/${requestId}/accept`);
      setActiveSheet(null);
      fetchData();
      showToast({
        title: res.data?.status === "Matched" ? "Match Active! 🎓" : "Offer Accepted!",
        message: res.data?.message || "Your acceptance has been recorded.",
        type: "success",
      });
    } catch {
      showToast({ title: "Error", message: "Failed to accept assignment.", type: "error" });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleDeclineTeacherOffer = async () => {
    setIsProcessingAction(true);
    try {
      await api.post(`/teachers/assignments/${requestId}/decline`);
      setActiveSheet(null);
      showToast({
        title: "Assignment Declined",
        message: "The request has been returned to the matching pool.",
        type: "info",
      });
      navigation.goBack();
    } catch {
      showToast({ title: "Error", message: "Failed to decline assignment.", type: "error" });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleLogLesson = async (logData) => {
    try {
      await api.post("/teachers/log-lesson", { ...logData, requestId });
      setLogModalVisible(false);
      fetchData();
      showToast({
        title: "Lesson Logged",
        message: "Parent has been notified to confirm the session.",
        type: "success",
      });
    } catch {
      showToast({ title: "Logging Error", message: "Failed to log lesson.", type: "error" });
    }
  };

  const handleConfirmLesson = async (logId) => {
    try {
      await api.post(`/requests/lessons/${logId}/confirm`);
      fetchData();
      showToast({ title: "Lesson Confirmed", message: "Session hours verified.", type: "success" });
    } catch {
      showToast({ title: "Error", message: "Could not confirm lesson.", type: "error" });
    }
  };

  const handleDisputeLesson = async (logId) => {
    try {
      await api.post(`/requests/lessons/${logId}/dispute`, {
        reason: "Parent flagged session hours/attendance for review.",
      });
      fetchData();
      showToast({
        title: "Lesson Flagged",
        message: "Suxess admin has been notified to review.",
        type: "info",
      });
    } catch {
      showToast({ title: "Error", message: "Could not flag lesson.", type: "error" });
    }
  };

  const handleSaveReview = async (reviewData) => {
    try {
      await api.post(`/requests/${requestId}/review`, reviewData);
      setRateModalVisible(false);
      fetchData();
      showToast({ title: "Rating Saved ⭐", message: "Thank you for your feedback!", type: "success" });
    } catch (error) {
      showToast({
        title: "Error",
        message: error.response?.data?.message || "Could not submit rating.",
        type: "error",
      });
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Request Details</Text>
          <View style={{ width: 36 }} />
        </View>
        <RequestDetailSkeleton />
      </SafeAreaView>
    );
  }

  if (fetchError || !details) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Request Details</Text>
          <View style={{ width: 36 }} />
        </View>
        <View style={styles.errorContainer}>
          <DuoBadge icon="triangle-exclamation" color="coral" size={64} />
          <Text style={styles.errorTitle}>Could not load details</Text>
          <Text style={styles.errorSubtitle}>Please check your connection and try again.</Text>
          <NeubrutalistButton title="Retry" onPress={fetchData} style={{ marginTop: 16, width: 140 }} />
        </View>
      </SafeAreaView>
    );
  }

  const isParent = user?.role === "parent";
  const isTeacher = user?.role === "teacher";
  const waitingForCounterparty =
    details.status === "Pending Acceptance" &&
    ((isParent && details.parentAccepted) || (isTeacher && details.teacherAccepted));

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Request Details</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusLabel}>Current Status</Text>
            <View
              style={[
                styles.statusBadge,
                details.status === "Matched"
                  ? styles.statusMatched
                  : details.status === "Completed"
                  ? styles.statusCompleted
                  : styles.statusPending,
              ]}
            >
              <Text style={styles.statusBadgeText}>{details.status || "Pending"}</Text>
            </View>
          </View>
          <Text style={styles.subjectHighlight}>{details.subjects}</Text>
          <Text style={styles.studentSubtext}>
            For {details.studentName} ({details.studentGrade}) •{" "}
            {details.tutoringMode === "online" ? "Online" : "Physical Home"}
          </Text>
        </View>

        {waitingForCounterparty && (
          <View style={styles.waitingBanner}>
            <DuoBadge icon="clock" color="gold" size={34} />
            <Text style={styles.waitingBannerText}>
              You've confirmed! Waiting for the {isParent ? "tutor" : "parent"} to confirm so chat unlocks.
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tuition Requirements</Text>
          <DetailRow
            label="Delivery Mode"
            value={details.tutoringMode === "online" ? "Online Session" : "Physical (Home)"}
            isHighlight
          />
          <DetailRow label="Schedule" value={details.schedule} />
          <DetailRow label="Duration" value={details.duration} />
          <DetailRow label="Location" value={details.location} />
          <DetailRow label="Learning Goals" value={details.learningGoals} />
        </View>

        {details.assignedTeacher && (
          <View style={[styles.card, styles.highlightCard]}>
            <View style={styles.tutorHeader}>
              <DuoBadge icon="chalkboard-user" color="gold" size={44} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.tutorTitle}>Matched Tutor</Text>
                <Text style={styles.tutorName}>{details.assignedTeacher.name}</Text>
              </View>
              {details.assignedTeacher.averageRating > 0 && (
                <View style={styles.ratingTag}>
                  <FontAwesome6 name="star" size={12} color="#B45309" solid />
                  <Text style={styles.ratingTagText}>{details.assignedTeacher.averageRating}</Text>
                </View>
              )}
            </View>
            <DetailRow label="Email" value={details.assignedTeacher.email} />
            <DetailRow label="Phone" value={details.assignedTeacher.phone} />
            <DetailRow label="Qualification" value={details.assignedTeacher.qualification} />
          </View>
        )}

        {details.parentName && isTeacher && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Parent Contact</Text>
            <DetailRow label="Parent Name" value={details.parentName} />
            <DetailRow label="Contact Number" value={details.parentContact} />
          </View>
        )}

        {details.lessonLogs?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Logged Lessons ({details.lessonLogs.length})</Text>
            {details.lessonLogs.map((log) => (
              <View key={log.id} style={styles.lessonItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lessonDateText}>
                    {log.date} • {log.durationHours}h
                  </Text>
                  {!!log.notes && <Text style={styles.lessonNotesText}>{log.notes}</Text>}
                  <Text
                    style={[
                      styles.lessonStatusText,
                      log.status === "Confirmed"
                        ? { color: COLORS.success }
                        : log.status === "Disputed"
                        ? { color: COLORS.error }
                        : { color: "#B45309" },
                    ]}
                  >
                    {log.status}
                  </Text>
                </View>
                {isParent && log.status === "Pending" && (
                  <View style={styles.lessonActions}>
                    <TouchableOpacity
                      style={styles.confirmPill}
                      onPress={() => handleConfirmLesson(log.id)}
                    >
                      <Text style={styles.confirmPillText}>Confirm</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.disputePill}
                      onPress={() => handleDisputeLesson(log.id)}
                    >
                      <Text style={styles.disputePillText}>Flag</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {details.status === "Matched" && (
          <NeubrutalistButton
            title={`MESSAGE ${isParent ? "TUTOR" : "PARENT"}`}
            onPress={() =>
              navigation.navigate("Chat", {
                requestId,
                otherUserName: isParent ? details.assignedTeacher?.name : details.parentName,
              })
            }
            icon={<FontAwesome6 name="comments" size={16} color={COLORS.brandInk} solid />}
            style={{ marginTop: 6 }}
          />
        )}

        {isTeacher && details.status === "Matched" && (
          <NeubrutalistButton
            title="LOG COMPLETED LESSON"
            variant="secondary"
            onPress={() => setLogModalVisible(true)}
            icon={<FontAwesome6 name="circle-check" size={16} color={COLORS.green} solid />}
            style={{ marginTop: 8 }}
          />
        )}

        {isParent && (details.status === "Matched" || details.status === "Completed") && (
          <NeubrutalistButton
            title={details.review ? `UPDATE RATING (${details.review.rating}★)` : "RATE YOUR TUTOR"}
            variant="secondary"
            onPress={() => setRateModalVisible(true)}
            icon={<FontAwesome6 name="star" size={15} color={COLORS.brandDark} solid />}
            style={{ marginTop: 8 }}
          />
        )}

        {isParent && (details.status === "Pending" || details.status === "Confirming Payment") && (
          <TouchableOpacity style={styles.cancelLink} onPress={() => setActiveSheet("cancel")}>
            <Text style={styles.cancelLinkText}>Cancel This Request</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {isParent && details.status === "Pending Acceptance" && !details.parentAccepted && (
        <View style={styles.bottomBar}>
          <Text style={styles.bottomBarTitle}>A Tutor is Ready!</Text>
          <View style={styles.bottomBarButtons}>
            <TouchableOpacity
              style={styles.barSecondaryBtn}
              onPress={() => setActiveSheet("reject_parent")}
            >
              <Text style={styles.barSecondaryText}>Decline</Text>
            </TouchableOpacity>
            <NeubrutalistButton
              title="Accept Tutor"
              onPress={() => setActiveSheet("accept_parent")}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      )}

      {isTeacher && details.status === "Pending Acceptance" && !details.teacherAccepted && (
        <View style={styles.bottomBar}>
          <Text style={styles.bottomBarTitle}>New Tuition Job Offer!</Text>
          <View style={styles.bottomBarButtons}>
            <TouchableOpacity
              style={styles.barSecondaryBtn}
              onPress={() => setActiveSheet("decline_teacher")}
            >
              <Text style={styles.barSecondaryText}>Decline</Text>
            </TouchableOpacity>
            <NeubrutalistButton
              title="Accept Job"
              onPress={() => setActiveSheet("accept_teacher")}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      )}

      <BottomSheetModal
        visible={activeSheet === "accept_parent"}
        onClose={() => setActiveSheet(null)}
        title="Accept Tutor Match?"
        subtitle={`Would you like to confirm ${details?.assignedTeacher?.name || "this tutor"} for your ${details?.subjects} lessons?`}
        primaryAction={{
          label: "Yes, Confirm Tutor",
          onPress: handleConfirmParentMatch,
          loading: isProcessingAction,
        }}
        secondaryAction={{ label: "Review Details Again", onPress: () => setActiveSheet(null) }}
      />

      <BottomSheetModal
        visible={activeSheet === "reject_parent"}
        onClose={() => setActiveSheet(null)}
        title="Decline This Tutor?"
        subtitle="We will immediately return your request to the matching pool to find an alternative tutor."
        primaryAction={{
          label: "Decline & Find Another",
          variant: "danger",
          onPress: handleRejectParentMatch,
          loading: isProcessingAction,
        }}
        secondaryAction={{ label: "Keep Current Match", onPress: () => setActiveSheet(null) }}
      />

      <BottomSheetModal
        visible={activeSheet === "accept_teacher"}
        onClose={() => setActiveSheet(null)}
        title="Accept Teaching Assignment?"
        subtitle={`Confirm that you are available to teach ${details?.subjects} on the requested schedule.`}
        primaryAction={{
          label: "Accept Assignment",
          onPress: handleAcceptTeacherOffer,
          loading: isProcessingAction,
        }}
        secondaryAction={{ label: "Not Now", onPress: () => setActiveSheet(null) }}
      />

      <BottomSheetModal
        visible={activeSheet === "decline_teacher"}
        onClose={() => setActiveSheet(null)}
        title="Decline Teaching Offer?"
        subtitle="This student will be reassigned to another verified tutor."
        primaryAction={{
          label: "Decline Offer",
          variant: "danger",
          onPress: handleDeclineTeacherOffer,
          loading: isProcessingAction,
        }}
        secondaryAction={{ label: "Go Back", onPress: () => setActiveSheet(null) }}
      />

      <BottomSheetModal
        visible={activeSheet === "cancel"}
        onClose={() => setActiveSheet(null)}
        title="Cancel Request?"
        subtitle="Are you sure you want to cancel this tutor request? This action cannot be undone."
        primaryAction={{
          label: "Yes, Cancel Request",
          variant: "danger",
          onPress: handleCancelRequest,
          loading: isProcessingAction,
        }}
        secondaryAction={{ label: "Keep Request Active", onPress: () => setActiveSheet(null) }}
      />

      <LogLessonModal
        visible={logModalVisible}
        onClose={() => setLogModalVisible(false)}
        onSubmit={handleLogLesson}
      />

      <RateTutorModal
        visible={rateModalVisible}
        initialReview={details.review}
        onClose={() => setRateModalVisible(false)}
        onSubmit={handleSaveReview}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  errorTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary, marginTop: 12 },
  errorSubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 4 },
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
  scrollContainer: { padding: 16, paddingBottom: 110 },
  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  statusLabel: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, textTransform: "uppercase" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusMatched: { backgroundColor: "#E8F5E9" },
  statusPending: { backgroundColor: "#FFF8E1" },
  statusCompleted: { backgroundColor: "#EDE7F6" },
  statusBadgeText: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  subjectHighlight: { fontSize: 20, fontWeight: "800", color: COLORS.textPrimary },
  studentSubtext: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  waitingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  waitingBannerText: { flex: 1, fontSize: 13, fontWeight: "600", color: COLORS.brandInk, lineHeight: 18 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  highlightCard: { borderWidth: 2, borderColor: COLORS.brand, backgroundColor: "#FFFEFA" },
  tutorHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tutorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.brand,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  tutorTitle: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, textTransform: "uppercase" },
  tutorName: { fontSize: 17, fontWeight: "700", color: COLORS.textPrimary },
  ratingTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingTagText: { fontSize: 13, fontWeight: "800", color: "#92400E" },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 12 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F5F3EC",
  },
  detailLabel: { fontSize: 14, color: COLORS.textSecondary, fontWeight: "500" },
  detailValue: { fontSize: 14, color: COLORS.textPrimary, fontWeight: "600", maxWidth: "60%", textAlign: "right" },
  lessonItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F3EC",
  },
  lessonDateText: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  lessonNotesText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  lessonStatusText: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  lessonActions: { flexDirection: "row", gap: 6, marginLeft: 8 },
  confirmPill: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  confirmPillText: { fontSize: 12, fontWeight: "700", color: COLORS.success },
  disputePill: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  disputePillText: { fontSize: 12, fontWeight: "700", color: COLORS.error },
  cancelLink: { alignItems: "center", paddingVertical: 14, marginTop: 6 },
  cancelLinkText: { fontSize: 14, color: COLORS.error, fontWeight: "600" },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomBarTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary, textAlign: "center", marginBottom: 8 },
  bottomBarButtons: { flexDirection: "row", alignItems: "center" },
  barSecondaryBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  barSecondaryText: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  modalTitle: { fontSize: 19, fontWeight: "800", color: COLORS.textPrimary },
  modalSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 14 },
  starRow: { flexDirection: "row", justifyContent: "center", marginVertical: 10 },
  inputLabel: { fontSize: 13, fontWeight: "600", color: COLORS.textPrimary, marginBottom: 6, marginTop: 8 },
  modalInput: {
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  modalButtons: { flexDirection: "row", alignItems: "center", marginTop: 18 },
  modalCancelBtn: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  modalCancelText: { fontSize: 14, fontWeight: "700", color: COLORS.textSecondary },
});

export default RequestDetailScreen;
