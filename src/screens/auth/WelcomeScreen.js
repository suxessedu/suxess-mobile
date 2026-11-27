import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";

const WelcomeScreen = ({ navigation }) => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.heroArea}>
        <Animated.View
          style={[
            styles.crestCluster,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }, { translateY: floatAnim }],
            },
          ]}
        >
          <View style={styles.floatingLeft}>
            <DuoBadge icon="shield-halved" color="green" size={44} />
          </View>

          <View style={styles.logoOuter}>
            <View style={styles.logoLip} />
            <View style={styles.logoFace}>
              <Image
                source={require("../../../assets/logo.jpeg")}
                style={styles.logo}
              />
            </View>
          </View>

          <View style={styles.floatingRight}>
            <DuoBadge icon="graduation-cap" color="blue" size={44} />
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim, alignItems: "center" }}>
          <View style={styles.pillTag}>
            <Text style={styles.pillTagText}>ONLINE & HOME TUTORING</Text>
          </View>
          <Text style={styles.title}>Learn Smarter with Suxess</Text>
          <Text style={styles.subtitle}>
            Get matched with background-checked, top-rated tutors online or right at your doorstep.
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <NeubrutalistButton
          title="GET STARTED"
          onPress={() => navigation.navigate("SignUp")}
        />
        <NeubrutalistButton
          title="I ALREADY HAVE AN ACCOUNT"
          variant="secondary"
          onPress={() => navigation.navigate("Login")}
          style={{ marginTop: 8 }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: "space-between",
  },
  heroArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  crestCluster: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  logoOuter: {
    position: "relative",
    paddingBottom: 8,
  },
  logoLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 8,
    bottom: 0,
    borderRadius: 36,
    backgroundColor: COLORS.brandDark,
  },
  logoFace: {
    width: 128,
    height: 128,
    borderRadius: 36,
    backgroundColor: COLORS.surface,
    borderWidth: 4,
    borderColor: COLORS.brand,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  floatingLeft: {
    position: "absolute",
    left: -38,
    bottom: -6,
    zIndex: 2,
  },
  floatingRight: {
    position: "absolute",
    right: -38,
    top: -10,
    zIndex: 2,
  },
  pillTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
    marginBottom: 14,
  },
  pillTagText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#92400E",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.6,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 22,
    paddingBottom: 24,
  },
});

export default WelcomeScreen;
