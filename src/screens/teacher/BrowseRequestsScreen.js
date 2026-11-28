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
import { EmptyState, Chip, AmbientGlowBackdrop } from "../../components/ui";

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
      <AmbientGlowBackdrop tone="blue" height={190} />

      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.overline}>OPEN OPPORTUNITIES</Text>
          <Text style={styles.title}>Explore Requests</Text>
        </View>
        <Chip
          label="Scan Live"
          icon="search"
          tone="blue"
          size="sm"
          onPress={() => fetchData(true)}
        />
      </View>

      {isLoading && requests.length === 0 && !showBookScanner ? (
        <MyRequestsSkeleton />
      ) : (
        <Animated.FlatList
          key="explore-2col"
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          renderItem={({ item }) => (
            <View style={styles.gridCell}>
              <RequestCard
                subject={item.subject}
                level={item.level}
                status={item.tutoringMode === "online" ? "Online" : "Home"}
                location={item.location}
                schedule={item.schedule}
                submittedTime="Inspect"
                onPress={() =>
                  navigation.navigate("RequestDetails", { requestId: item.id })
                }
              />
            </View>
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
              tintColor={COLORS.blue}
              colors={[COLORS.blue, COLORS.green]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <RadarSearchModal
        visible={showBookScanner}
        mode="tutor"
        minDurationMs={2400}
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

export default BrowseRequestsScreen;
