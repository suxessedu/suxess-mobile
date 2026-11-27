import React, { useState, useContext, useCallback, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import { COLORS, FONTS, SPACE, TYPE } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import api from "../../services/api";
import { RequestDetailSkeleton } from "../../components/SkeletonLoader";
import {
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  Input,
  StepPath,
  BottomSheet,
  EmptyState,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon, { resolveSubjectIconName } from "../../components/icons/SuxessIcon";
import { hapticSelect } from "../../utils/haptics";

const DetailRow = ({ label, value, isLast = false }) => (
  <View style={[styles.detailRow, !isLast && styles.detailRowBorder]}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value || "—"}</Text>
  </View>
);

const LogLessonSheet = ({ visible, onClose, onSubmit }) => {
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
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Log Completed Lesson"
      subtitle="Record your session hours so the parent can confirm."
      primaryAction={{
        label: "Submit Lesson Log",
        variant: "green",
        onPress: handleSubmit,
      }}
      secondaryAction={{
        label: "Cancel",
        onPress: onClose,
      }}
    >
      <Input
        label="Lesson Date (YYYY-MM-DD)"
        placeholder="YYYY-MM-DD"
        icon="calendar"
        value={date}
        onChangeText={setDate}
      />
      <Input
        label="Duration in Hours"
        placeholder="e.g. 1.5 or 2"
        icon="clock"
        keyboardType="numeric"
        value={duration}
        onChangeText={setDuration}
      />
      <Input
        label="Session Notes (Optional)"
        placeholder="Topics covered, homework, progress..."
        multiline
        value={notes}
        onChangeText={setNotes}
        style={{ marginBottom: 4 }}
      />
    </BottomSheet>
  );
};

const RateTutorSheet = ({ visible, initialReview, onClose, onSubmit }) => {
  const [rating, setRating] = useState(initialReview?.rating || 5);
  const [comment, setComment] = useState(initialReview?.comment || "");

  useEffect(() => {
    if (visible) {
      setRating(initialReview?.rating || 5);
      setComment(initialReview?.comment || "");
    }
  }, [visible, initialReview]);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Rate Your Tutor"
      subtitle="How has your child's learning experience been?"
      primaryAction={{
        label: "Save Rating",
        onPress: () => onSubmit({ rating, comment }),
      }}
      secondaryAction={{
        label: "Cancel",
        onPress: onClose,
      }}
    >
      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= rating;
          return (
            <Pressable
              key={star}
              onPress={() => {
                hapticSelect();
                setRating(star);
              }}
              style={[
                styles.starButton,
                active && styles.starButtonActive,
              ]}
            >
              <SuxessIcon
                name="star"
                size={26}
                color={active ? COLORS.yellow : COLORS.borderStrong}
                accentColor={active ? COLORS.white : COLORS.border}
              />
            </Pressable>
          );
        })}
      </View>

      <Input
        label="Feedback (Optional)"
        placeholder="Share notes on punctuality, clarity, and progress..."
        multiline
        value={comment}
        onChangeText={setComment}
        style={{ marginBottom: 4 }}
      />
    </BottomSheet>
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
      showToast({
        title: "Error",
        message: "Could not cancel the request.",
        type: "error",
      });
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
        title:
          res.data?.status === "Matched"
            ? "Tutor Confirmed!"
            : "Approval Saved!",
        message: res.data?.message || "Your confirmation has been recorded.",
        type: "success",
      });
    } catch {
      showToast({
        title: "Error",
        message: "Failed to confirm tutor match.",
        type: "error",
      });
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
      showToast({
        title: "Error",
        message: "Failed to decline match.",
        type: "error",
      });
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
        title:
          res.data?.status === "Matched" ? "Match Active!" : "Offer Accepted!",
        message: res.data?.message || "Your acceptance has been recorded.",
        type: "success",
      });
    } catch {
      showToast({
        title: "Error",
        message: "Failed to accept assignment.",
        type: "error",
      });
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
      showToast({
        title: "Error",
        message: "Failed to decline assignment.",
        type: "error",
      });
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
      showToast({
        title: "Logging Error",
        message: "Failed to log lesson.",
        type: "error",
      });
    }
  };

  const handleConfirmLesson = async (logId) => {
    try {
      await api.post(`/requests/lessons/${logId}/confirm`);
      fetchData();
      showToast({
        title: "Lesson Confirmed",
        message: "Session hours verified.",
        type: "success",
      });
    } catch {
      showToast({
        title: "Error",
        message: "Could not confirm lesson.",
        type: "error",
      });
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
      showToast({
        title: "Error",
        message: "Could not flag lesson.",
        type: "error",
      });
    }
  };

  const handleSaveReview = async (reviewData) => {
    try {
      await api.post(`/requests/${requestId}/review`, reviewData);
      setRateModalVisible(false);
      fetchData();
      showToast({
        title: "Rating Saved",
        message: "Thank you for your feedback!",
        type: "success",
      });
    } catch (error) {
      showToast({
        title: "Error",
        message:
          error.response?.data?.message || "Could not submit rating.",
        type: "error",
      });
    }
  };

  if (isLoading) {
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
          <Text style={styles.headerTitle}>Lesson Details</Text>
          <View style={{ width: 42 }} />
        </View>
        <RequestDetailSkeleton />
      </SafeAreaView>
    );
  }

  if (fetchError || !details) {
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
          <Text style={styles.headerTitle}>Lesson Details</Text>
          <View style={{ width: 42 }} />
        </View>
        <View style={{ padding: SPACE.lg }}>
          <EmptyState
            illustration="empty-requests"
            tone="cream"
            title="Could Not Load Details"
            subtitle="Please check your internet connection and retry."
            actionLabel="Retry"
            onAction={fetchData}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isParent = user?.role === "parent";
  const isTeacher = user?.role === "teacher";
  const waitingForCounterparty =
    details.status === "Pending Acceptance" &&
    ((isParent && details.parentAccepted) ||
      (isTeacher && details.teacherAccepted));

  const subjectsList = (details.subjects || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const isMatched =
    details.status === "Matched" || details.status === "Completed";
  const isCompleted = details.status === "Completed";
  const isPendingAcceptance = details.status === "Pending Acceptance";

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
        <Text style={styles.headerTitle}>Lesson Details</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <StaggerItem index={0}>
          <DecoCard
            tone={isMatched ? "green" : isPendingAcceptance ? "blue" : "yellow"}
            style={styles.heroCard}
          >
            <View style={styles.heroTopRow}>
              <Text style={styles.overline}>
                {details.studentName} • {details.studentGrade}
              </Text>
              <Chip
                label={details.status || "Pending"}
                tone={isMatched ? "green" : isPendingAcceptance ? "blue" : "yellow"}
                size="sm"
              />
            </View>

            <Text style={styles.subjectHeroTitle}>{details.subjects}</Text>

            <View style={styles.chipsWrap}>
              {subjectsList.map((subj) => (
                <Chip
                  key={subj}
                  label={subj}
                  icon={resolveSubjectIconName(subj)}
                  tone="cream"
                  size="sm"
                />
              ))}
              <Chip
                label={
                  details.tutoringMode === "online"
                    ? "Online Live"
                    : "Home Visit"
                }
                icon={details.tutoringMode === "online" ? "online" : "location"}
                tone="blue"
                size="sm"
              />
            </View>
          </DecoCard>

          <StepPath
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Submitted", icon: "check", state: "done" },
              {
                label: "Acceptance",
                icon: "tutor",
                state: isMatched
                  ? "done"
                  : isPendingAcceptance
                  ? "active"
                  : "locked",
              },
              {
                label: "Active",
                icon: "calendar",
                state: isCompleted
                  ? "done"
                  : details.status === "Matched"
                  ? "active"
                  : "locked",
              },
            ]}
          />
        </StaggerItem>

        {waitingForCounterparty && (
          <StaggerItem index={1}>
            <Card tone="yellow" style={{ marginBottom: SPACE.md }}>
              <View style={styles.waitingRow}>
                <SuxessIcon
                  name="clock"
                  size={20}
                  color={COLORS.ink}
                  accentColor={COLORS.yellow}
                />
                <Text style={styles.waitingText}>
                  You have confirmed! Waiting for the{" "}
                  {isParent ? "tutor" : "parent"} to confirm so chat unlocks.
                </Text>
              </View>
            </Card>
          </StaggerItem>
        )}

        {details.assignedTeacher && (
          <StaggerItem index={2}>
            <DecoCard tone="green" style={{ marginBottom: SPACE.md }}>
              <View style={styles.tutorHeaderRow}>
                <Avatar
                  name={details.assignedTeacher.name}
                  uri={details.assignedTeacher.avatarUrl}
                  size={56}
                  verified
                />
                <View style={{ flex: 1, marginLeft: SPACE.sm }}>
                  <Text style={styles.overline}>MATCHED EDUCATOR</Text>
                  <Text style={styles.tutorName}>
                    {details.assignedTeacher.name}
                  </Text>
                </View>
                {details.assignedTeacher.averageRating > 0 && (
                  <Chip
                    label={String(details.assignedTeacher.averageRating)}
                    icon="star"
                    tone="yellow"
                    size="sm"
                  />
                )}
              </View>

              <DetailRow label="Email" value={details.assignedTeacher.email} />
              <DetailRow label="Phone" value={details.assignedTeacher.phone} />
              <DetailRow
                label="Qualification"
                value={details.assignedTeacher.qualification}
                isLast
              />
            </DecoCard>
          </StaggerItem>
        )}

        <StaggerItem index={3}>
          <Card style={{ marginBottom: SPACE.md }}>
            <Text style={styles.sectionTitle}>Tuition Requirements</Text>
            <DetailRow
              label="Delivery Mode"
              value={
                details.tutoringMode === "online"
                  ? "Online Session"
                  : "Physical (Home)"
              }
            />
            <DetailRow label="Schedule" value={details.schedule} />
            <DetailRow label="Duration" value={details.duration} />
            <DetailRow label="Location" value={details.location} />
            <DetailRow
              label="Learning Goals"
              value={details.learningGoals}
              isLast
            />
          </Card>

          {details.parentName && isTeacher && (
            <Card style={{ marginBottom: SPACE.md }}>
              <Text style={styles.sectionTitle}>Parent Contact</Text>
              <DetailRow label="Parent Name" value={details.parentName} />
              <DetailRow
                label="Contact Number"
                value={details.parentContact}
                isLast
              />
            </Card>
          )}

          {details.lessonLogs?.length > 0 && (
            <Card style={{ marginBottom: SPACE.md }}>
              <Text style={styles.sectionTitle}>
                Logged Lessons ({details.lessonLogs.length})
              </Text>
              {details.lessonLogs.map((log, idx) => (
                <View
                  key={log.id}
                  style={[
                    styles.lessonRow,
                    idx < details.lessonLogs.length - 1 &&
                      styles.detailRowBorder,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonDateText}>
                      {log.date} • {log.durationHours}h
                    </Text>
                    {!!log.notes && (
                      <Text style={styles.lessonNotesText}>{log.notes}</Text>
                    )}
                    <Chip
                      label={log.status}
                      tone={
                        log.status === "Confirmed"
                          ? "green"
                          : log.status === "Disputed"
                          ? "danger"
                          : "yellow"
                      }
                      size="sm"
                      style={{ alignSelf: "flex-start", marginTop: 6 }}
                    />
                  </View>

                  {isParent && log.status === "Pending" && (
                    <View style={styles.lessonActions}>
                      <Chip
                        label="Confirm"
                        icon="check"
                        tone="green"
                        size="sm"
                        onPress={() => handleConfirmLesson(log.id)}
                      />
                      <Chip
                        label="Flag"
                        tone="danger"
                        size="sm"
                        onPress={() => handleDisputeLesson(log.id)}
                      />
                    </View>
                  )}
                </View>
              ))}
            </Card>
          )}
        </StaggerItem>

        <StaggerItem index={4}>
          {details.status === "Matched" && (
            <Button
              title={`Message ${isParent ? "Tutor" : "Parent"}`}
              icon={<SuxessIcon name="chat" size={18} color={COLORS.ink} accentColor={COLORS.white} />}
              onPress={() =>
                navigation.navigate("Chat", {
                  requestId,
                  otherUserName: isParent
                    ? details.assignedTeacher?.name
                    : details.parentName,
                })
              }
            />
          )}

          {isTeacher && details.status === "Matched" && (
            <Button
              title="Log Completed Lesson"
              variant="secondary"
              icon={<SuxessIcon name="calendar" size={18} color={COLORS.ink} accentColor={COLORS.green} />}
              onPress={() => setLogModalVisible(true)}
              style={{ marginTop: SPACE.xs }}
            />
          )}

          {isParent &&
            (details.status === "Matched" ||
              details.status === "Completed") && (
              <Button
                title={
                  details.review
                    ? `Update Rating (${details.review.rating}/5)`
                    : "Rate Your Tutor"
                }
                variant="secondary"
                icon={<SuxessIcon name="star" size={18} color={COLORS.ink} accentColor={COLORS.yellow} />}
                onPress={() => setRateModalVisible(true)}
                style={{ marginTop: SPACE.xs }}
              />
            )}

          {isParent &&
            (details.status === "Pending" ||
              details.status === "Confirming Payment") && (
              <Button
                title="Cancel This Request"
                variant="ghost"
                textStyle={{ color: COLORS.dangerEdge }}
                onPress={() => setActiveSheet("cancel")}
                style={{ marginTop: SPACE.sm }}
              />
            )}
        </StaggerItem>
      </ScrollView>

      {isParent &&
        details.status === "Pending Acceptance" &&
        !details.parentAccepted && (
          <View style={styles.bottomBar}>
            <Text style={styles.bottomBarTitle}>A Tutor Match is Ready!</Text>
            <View style={styles.bottomBarButtons}>
              <Button
                title="Decline"
                variant="secondary"
                size="sm"
                onPress={() => setActiveSheet("reject_parent")}
                style={{ flex: 0.4 }}
              />
              <Button
                title="Accept Tutor"
                variant="green"
                size="sm"
                onPress={() => setActiveSheet("accept_parent")}
                style={{ flex: 0.6 }}
              />
            </View>
          </View>
        )}

      {isTeacher &&
        details.status === "Pending Acceptance" &&
        !details.teacherAccepted && (
          <View style={styles.bottomBar}>
            <Text style={styles.bottomBarTitle}>New Teaching Offer!</Text>
            <View style={styles.bottomBarButtons}>
              <Button
                title="Decline"
                variant="secondary"
                size="sm"
                onPress={() => setActiveSheet("decline_teacher")}
                style={{ flex: 0.4 }}
              />
              <Button
                title="Accept Student"
                variant="green"
                size="sm"
                onPress={() => setActiveSheet("accept_teacher")}
                style={{ flex: 0.6 }}
              />
            </View>
          </View>
        )}

      <BottomSheet
        visible={activeSheet === "accept_parent"}
        onClose={() => setActiveSheet(null)}
        title="Accept Tutor Match?"
        subtitle={`Confirm ${
          details?.assignedTeacher?.name || "this tutor"
        } for your ${details?.subjects} lessons?`}
        primaryAction={{
          label: "Yes, Confirm Tutor",
          variant: "green",
          onPress: handleConfirmParentMatch,
          loading: isProcessingAction,
        }}
        secondaryAction={{
          label: "Review Details Again",
          onPress: () => setActiveSheet(null),
        }}
      />

      <BottomSheet
        visible={activeSheet === "reject_parent"}
        onClose={() => setActiveSheet(null)}
        title="Decline This Tutor?"
        subtitle="We will return your request to the matching pool to find another verified tutor."
        primaryAction={{
          label: "Decline & Find Another",
          variant: "danger",
          onPress: handleRejectParentMatch,
          loading: isProcessingAction,
        }}
        secondaryAction={{
          label: "Keep Current Match",
          onPress: () => setActiveSheet(null),
        }}
      />

      <BottomSheet
        visible={activeSheet === "accept_teacher"}
        onClose={() => setActiveSheet(null)}
        title="Accept Teaching Assignment?"
        subtitle={`Confirm that you are available to teach ${details?.subjects} on the requested schedule.`}
        primaryAction={{
          label: "Accept Assignment",
          variant: "green",
          onPress: handleAcceptTeacherOffer,
          loading: isProcessingAction,
        }}
        secondaryAction={{
          label: "Not Now",
          onPress: () => setActiveSheet(null),
        }}
      />

      <BottomSheet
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
        secondaryAction={{
          label: "Go Back",
          onPress: () => setActiveSheet(null),
        }}
      />

      <BottomSheet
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
        secondaryAction={{
          label: "Keep Request Active",
          onPress: () => setActiveSheet(null),
        }}
      />

      <LogLessonSheet
        visible={logModalVisible}
        onClose={() => setLogModalVisible(false)}
        onSubmit={handleLogLesson}
      />

      <RateTutorSheet
        visible={rateModalVisible}
        initialReview={details.review}
        onClose={() => setRateModalVisible(false)}
        onSubmit={handleSaveReview}
      />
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...TYPE.h2,
  },
  scrollContainer: {
    padding: SPACE.md,
    paddingBottom: 120,
  },
  heroCard: {
    marginBottom: SPACE.sm,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  overline: {
    ...TYPE.overline,
  },
  subjectHeroTitle: {
    ...TYPE.h1,
    marginBottom: SPACE.sm,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  waitingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  waitingText: {
    ...TYPE.bodyBold,
    fontSize: 14,
    flex: 1,
  },
  tutorHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACE.sm,
    paddingBottom: SPACE.sm,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.greenBorder,
  },
  tutorName: {
    ...TYPE.h2,
  },
  sectionTitle: {
    ...TYPE.h3,
    marginBottom: SPACE.xs,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLabel: {
    ...TYPE.caption,
    fontSize: 13,
  },
  detailValue: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.ink,
    maxWidth: "62%",
    textAlign: "right",
  },
  lessonRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  lessonDateText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  lessonNotesText: {
    ...TYPE.body,
    fontSize: 13,
    marginTop: 2,
  },
  lessonActions: {
    flexDirection: "row",
    gap: 6,
    marginLeft: SPACE.xs,
  },
  bottomBar: {
    padding: SPACE.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
  },
  bottomBarTitle: {
    ...TYPE.h3,
    marginBottom: SPACE.xs,
  },
  bottomBarButtons: {
    flexDirection: "row",
    gap: SPACE.xs,
  },
  starRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: SPACE.md,
  },
  starButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  starButtonActive: {
    borderColor: COLORS.yellowEdge,
    backgroundColor: COLORS.yellowTint,
  },
});

export default RequestDetailScreen;
