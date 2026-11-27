import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import DuoBadge from "../../components/DuoBadge";

const BrowseRequestsScreen = () => {
  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/teachers/browse-requests");
      setRequests(response.data);
    } catch (error) {
      console.error("Failed to fetch browse requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Student Quests</Text>
        <Text style={styles.subtitle}>Open verified requests matching your teaching mode</Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <RequestCard
            subject={item.subject}
            level={item.level}
            status={item.tutoringMode === "online" ? "ONLINE" : "HOME"}
            statusColor={item.tutoringMode === "online" ? COLORS.blue : COLORS.green}
            location={item.location}
            schedule={item.schedule}
            submittedTime="Tap to inspect details"
            onPress={() => navigation.navigate("RequestDetails", { requestId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <DuoBadge icon="compass" color="blue" size={72} style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>All Quests Claimed!</Text>
            <Text style={styles.emptyText}>
              Pull down to refresh—new student requests appear here as parents submit them.
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchData} tintColor={COLORS.brand} />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: "900", color: COLORS.textPrimary, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary, marginTop: 2 },
  listContent: { padding: 16, paddingBottom: 80, flexGrow: 1 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingTop: 40,
  },
  emptyTitle: { fontSize: 21, fontWeight: "900", color: COLORS.textPrimary },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 6, lineHeight: 20 },
});

export default BrowseRequestsScreen;
