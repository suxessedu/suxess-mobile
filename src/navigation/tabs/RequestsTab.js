import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import { MyRequestsSkeleton } from "../../components/SkeletonLoader";
import AnimatedMascot from "../../components/AnimatedMascot";

const RequestsTab = () => {
  const { user } = useContext(AuthContext);
  const navigation = useNavigation();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(() => {
    const getData = async () => {
      setIsLoading(true);
      const endpoint =
        user.role === "parent" ? "/parents/requests" : "/teachers/assignments";
      try {
        const response = await api.get(endpoint);
        setItems(response.data);
      } catch (error) {
        console.error(
          `Failed to fetch ${endpoint}:`,
          error.response?.data || error.message
        );
      } finally {
        setIsLoading(false);
      }
    };
    getData();
  }, [user]);

  useFocusEffect(fetchData);

  const getStatusColor = (status) => {
    if (status === "Pending" || status === "Matching" || status === "Confirming Payment")
      return COLORS.warning;
    if (status === "Matched" || status === "Active") return COLORS.success;
    if (status === "Pending Acceptance") return COLORS.info;
    if (status === "Cancelled") return COLORS.danger;
    return COLORS.textSecondary;
  };

  const isParent = user?.role === "parent";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isParent ? "My Tutor Requests" : "My Assignments"}
        </Text>
        <Text style={styles.subtitle}>
          {isParent ? "Track all your tutor requests" : "Your active teaching assignments"}
        </Text>
      </View>

      {isLoading && items.length === 0 ? (
        <MyRequestsSkeleton />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <RequestCard
              subject={item.subject}
              level={item.level}
              status={
                isParent && item.status === "Pending Acceptance"
                  ? "Tutor Found (Waiting)"
                  : item.status
              }
              statusColor={getStatusColor(item.status)}
              location={item.location}
              submittedTime={item.submittedTime}
              onPress={() =>
                navigation.navigate("RequestDetails", { requestId: item.id })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AnimatedMascot
                type="empty"
                title={isParent ? "No requests yet" : "No assignments yet"}
                subtitle={
                  isParent
                    ? "Tap 'Request a Tutor' on the Home tab to get matched with verified teachers."
                    : "Browse open requests from the Home tab to accept new opportunities."
                }
              />
            </View>
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={fetchData}
              tintColor={COLORS.brand}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
  },
});

export default RequestsTab;
