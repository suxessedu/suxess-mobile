import React, { useState, useContext, useCallback } from "react";
import { View, Text, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { COLORS, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import { MyRequestsSkeleton } from "../../components/SkeletonLoader";
import { EmptyState, Chip, AmbientGlowBackdrop } from "../../components/ui";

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
        setItems(response.data || []);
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

  const isParent = user?.role === "parent";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AmbientGlowBackdrop tone="green" height={190} />

      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.overline}>
            {isParent ? "YOUR BOOKINGS" : "TEACHING SCHEDULE"}
          </Text>
          <Text style={styles.title}>
            {isParent ? "Bookings" : "My Students"}
          </Text>
        </View>
        <Chip
          label={`${items.length} Total`}
          icon="calendar"
          tone="green"
          size="sm"
        />
      </View>

      {isLoading && items.length === 0 ? (
        <MyRequestsSkeleton />
      ) : (
        <Animated.FlatList
          key="bookings-2col"
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          data={items}
          keyExtractor={(item) => item.id.toString()}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          renderItem={({ item }) => (
            <View style={styles.gridCell}>
              <RequestCard
                subject={item.subject}
                level={item.level}
                status={
                  isParent && item.status === "Pending Acceptance"
                    ? "Matched"
                    : item.status
                }
                location={item.location}
                submittedTime={item.submittedTime}
                onPress={() =>
                  navigation.navigate("RequestDetails", { requestId: item.id })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              illustration="empty-requests"
              tone="yellow"
              title={isParent ? "No Bookings Yet" : "No Active Students Yet"}
              subtitle={
                isParent
                  ? "Start your first tutor request and get matched with vetted educators."
                  : "Explore open student requests to accept your next teaching match."
              }
              actionLabel={isParent ? "Find a Tutor" : "Explore Requests"}
              onAction={() =>
                navigation.navigate(isParent ? "RequestTutor" : "Browse")
              }
            />
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && items.length > 0}
              onRefresh={fetchData}
              tintColor={COLORS.green}
              colors={[COLORS.green, COLORS.yellowEdge]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.xs,
  },
  overline: {
    ...TYPE.overline,
  },
  title: {
    ...TYPE.h1,
  },
  listContent: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
    flexGrow: 1,
  },
  gridRow: {
    justifyContent: "space-between",
  },
  gridCell: {
    width: "48.2%",
  },
});

export default RequestsTab;
