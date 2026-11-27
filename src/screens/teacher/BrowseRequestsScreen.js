import React, { useState, useCallback, useRef } from "react";
import { View, Text, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { COLORS, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import RadarSearchModal from "../../components/RadarSearchModal";
import { MyRequestsSkeleton } from "../../components/SkeletonLoader";
import { EmptyState, Chip } from "../../components/ui";

const BrowseRequestsScreen = () => {
  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBookScanner, setShowBookScanner] = useState(false);
  const [scanApiDone, setScanApiDone] = useState(false);
  const hasPlayedInitialScanRef = useRef(false);

  const fetchData = async (withScanner = false) => {
    setIsLoading(true);
    if (withScanner) {
      setScanApiDone(false);
      setShowBookScanner(true);
    }

    try {
      const response = await api.get("/teachers/browse-requests");
      setRequests(response.data || []);
    } catch (error) {
      console.error("Failed to fetch browse requests:", error);
    } finally {
      setIsLoading(false);
      if (withScanner) {
        setScanApiDone(true);
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!hasPlayedInitialScanRef.current) {
        hasPlayedInitialScanRef.current = true;
        fetchData(true);
      } else {
        fetchData(false);
      }
    }, [])
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.overline}>OPEN OPPORTUNITIES</Text>
          <Text style={styles.title}>Explore Requests</Text>
        </View>
        <Chip
          label="Scan Live"
          icon="search"
          tone="yellow"
          size="sm"
          onPress={() => fetchData(true)}
        />
      </View>

      {isLoading && requests.length === 0 && !showBookScanner ? (
        <MyRequestsSkeleton />
      ) : (
        <Animated.FlatList
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          renderItem={({ item }) => (
            <RequestCard
              subject={item.subject}
              level={item.level}
              status={item.tutoringMode === "online" ? "ONLINE" : "HOME"}
              location={item.location}
              schedule={item.schedule}
              submittedTime="Tap to inspect & accept"
              onPress={() =>
                navigation.navigate("RequestDetails", { requestId: item.id })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              illustration="empty-browse"
              tone="blue"
              title="All Caught Up!"
              subtitle="Tap Scan Live to flip through newly posted parent requests matching your teaching mode."
              actionLabel="Scan for Students"
              onAction={() => fetchData(true)}
            />
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && requests.length > 0 && !showBookScanner}
              onRefresh={() => fetchData(false)}
              tintColor={COLORS.blueEdge}
              colors={[COLORS.blueEdge, COLORS.yellowEdge]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <RadarSearchModal
        visible={showBookScanner}
        mode="tutor"
        minDurationMs={2500}
        isApiReady={scanApiDone}
        onCancel={() => setShowBookScanner(false)}
        onReadyToNavigate={() => setShowBookScanner(false)}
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
    paddingTop: SPACE.md,
    paddingBottom: SPACE.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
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
});

export default BrowseRequestsScreen;
