import "react-native-gesture-handler"; // MUST BE AT THE TOP
import React, { useContext } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  NavigationContainer,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome6 } from "@expo/vector-icons";
import { AuthContext, AuthProvider } from "./src/context/AuthContext";
import { ToastProvider, useToast } from "./src/context/ToastContext";
import { usePushNotifications } from "./src/hooks/usePushNotifications";
import { COLORS } from "./src/constants/colors";

// Import all screens
import WelcomeScreen from "./src/screens/auth/WelcomeScreen";
import LoginScreen from "./src/screens/auth/LoginScreen";
import SignUpScreen from "./src/screens/auth/SignUpScreen";
import ForgotPasswordScreen from "./src/screens/auth/ForgotPasswordScreen";
import VerificationScreen from "./src/screens/onboarding/VerificationScreen";
import VerificationSuccessScreen from "./src/screens/onboarding/VerificationSuccessScreen";
import PendingVerificationScreen from "./src/screens/onboarding/PendingVerificationScreen";
import TeacherOnboardingScreen from "./src/screens/onboarding/TeacherOnboardingScreen";
import RequestTutorScreen from "./src/screens/parent/RequestTutorScreen";
import RequestSuccessScreen from "./src/screens/parent/RequestSuccessScreen";
import TutorSuggestionsScreen from "./src/screens/parent/TutorSuggestionsScreen";
import PaymentInstructionsScreen from "./src/screens/parent/PaymentInstructionsScreen";
import RequestDetailScreen from "./src/screens/common/RequestDetailScreen";
import ChatScreen from "./src/screens/common/ChatScreen";
import LegalScreen from "./src/screens/common/LegalScreen";
import ContactAdminScreen from "./src/screens/common/ContactAdminScreen";
import BrowseRequestsScreen from "./src/screens/teacher/BrowseRequestsScreen";
import HomeTab from "./src/navigation/tabs/HomeTab";
import RequestsTab from "./src/navigation/tabs/RequestsTab";
import AccountTab from "./src/navigation/tabs/AccountTab";
import NotificationsScreen from "./src/screens/common/NotificationsScreen";
import NewsListScreen from "./src/screens/common/NewsListScreen";
import NewsDetailScreen from "./src/screens/common/NewsDetailScreen";

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

export const navigationRef = createNavigationContainerRef();

const TAB_CONFIG = {
  Home: { icon: "house", color: "#D99B00", activeBg: "#FFF8D6", activeBorder: COLORS.brand },
  Browse: { icon: "compass", color: COLORS.blue, activeBg: COLORS.blueSoft, activeBorder: COLORS.blue },
  "My Requests": { icon: "layer-group", color: COLORS.green, activeBg: COLORS.greenSoft, activeBorder: COLORS.green },
  Account: { icon: "user-shield", color: COLORS.purple, activeBg: COLORS.purpleSoft, activeBorder: COLORS.purple },
};

function MainAppTabs() {
  const { user } = useContext(AuthContext);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontWeight: "800",
          fontSize: 11,
          marginBottom: 6,
          letterSpacing: 0.2,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 2,
          borderTopColor: COLORS.border,
          height: 72,
          paddingTop: 6,
          elevation: 0,
        },
        tabBarIcon: ({ focused }) => {
          const cfg = TAB_CONFIG[route.name] || TAB_CONFIG.Home;
          return (
            <View
              style={[
                styles.tabIconBox,
                focused && {
                  backgroundColor: cfg.activeBg,
                  borderColor: cfg.activeBorder,
                  borderWidth: 2,
                },
              ]}
            >
              <FontAwesome6
                name={cfg.icon}
                size={19}
                color={focused ? cfg.color : "#9CA3AF"}
                solid
              />
            </View>
          );
        },
        tabBarActiveTintColor: COLORS.textPrimary,
        tabBarInactiveTintColor: "#9CA3AF",
      })}
    >
      <Tab.Screen name="Home" component={HomeTab} />
      {user?.role === "teacher" && user?.verificationStatus === "Verified" && (
        <Tab.Screen name="Browse" component={BrowseRequestsScreen} />
      )}
      <Tab.Screen name="My Requests" component={RequestsTab} />
      <Tab.Screen name="Account" component={AccountTab} />
    </Tab.Navigator>
  );
}

function AppRouter() {
  const { showToast } = useToast();

  const handleNotificationResponse = (response) => {
    const data = response.notification.request.content.data;
    if (data?.requestId && navigationRef.isReady()) {
      navigationRef.navigate("RequestDetails", { requestId: data.requestId });
    }
  };

  const { expoPushToken, notification } = usePushNotifications(handleNotificationResponse);
  const { user, isLoading, navKey, registerPushToken } = useContext(AuthContext);

  React.useEffect(() => {
    if (user && expoPushToken) {
      registerPushToken(expoPushToken);
    }
  }, [user, expoPushToken]);

  React.useEffect(() => {
    if (notification) {
      const content = notification.request?.content;
      if (content) {
        showToast({
          title: content.title || "Notification",
          message: content.body || "",
          type: content.data?.type === "match" ? "match" : "info",
          action: content.data?.requestId
            ? {
                label: "VIEW",
                onPress: () => {
                  if (navigationRef.isReady()) {
                    navigationRef.navigate("RequestDetails", {
                      requestId: content.data.requestId,
                    });
                  }
                },
              }
            : undefined,
        });
      }
    }
  }, [notification]);

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.brand} />
      </View>
    );
  }

  const renderScreens = () => {
    if (!user) {
      return (
        <RootStack.Group>
          <RootStack.Screen name="Welcome" component={WelcomeScreen} />
          <RootStack.Screen name="Login" component={LoginScreen} />
          <RootStack.Screen name="SignUp" component={SignUpScreen} />
          <RootStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </RootStack.Group>
      );
    }

    if (user.verificationStatus === "Not Submitted") {
      return (
        <RootStack.Group>
          <RootStack.Screen name="Verification" component={VerificationScreen} />
          <RootStack.Screen name="VerificationSuccess" component={VerificationSuccessScreen} />
        </RootStack.Group>
      );
    }

    if (user.role === "teacher") {
      if (user.verificationStatus === "Pending") {
        return (
          <RootStack.Screen name="PendingVerification" component={PendingVerificationScreen} />
        );
      }
      if (!user.profileComplete) {
        return (
          <RootStack.Screen name="TeacherOnboarding" component={TeacherOnboardingScreen} />
        );
      }
    }

    return (
      <RootStack.Group>
        <RootStack.Screen name="MainApp" component={MainAppTabs} />
        <RootStack.Screen name="RequestTutor" component={RequestTutorScreen} />
        <RootStack.Screen name="RequestSuccess" component={RequestSuccessScreen} />
        <RootStack.Screen name="TutorSuggestions" component={TutorSuggestionsScreen} />
        <RootStack.Screen name="PaymentInstructions" component={PaymentInstructionsScreen} />
        <RootStack.Screen name="RequestDetails" component={RequestDetailScreen} />
        <RootStack.Screen name="TeacherOnboarding" component={TeacherOnboardingScreen} />
        <RootStack.Screen name="VerificationSuccess" component={VerificationSuccessScreen} />
        <RootStack.Screen name="ContactAdmin" component={ContactAdminScreen} />
        <RootStack.Screen name="Legal" component={LegalScreen} />
        <RootStack.Screen name="Chat" component={ChatScreen} />
        <RootStack.Screen name="Notifications" component={NotificationsScreen} />
        <RootStack.Screen name="NewsList" component={NewsListScreen} />
        <RootStack.Screen name="NewsDetail" component={NewsDetailScreen} />
        <RootStack.Screen name="Verification" component={VerificationScreen} />
      </RootStack.Group>
    );
  };

  return (
    <NavigationContainer key={navKey} ref={navigationRef}>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          animationDuration: 280,
          gestureEnabled: true,
        }}
      >
        {renderScreens()}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.bg,
  },
  tabIconBox: {
    width: 44,
    height: 34,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="transparent" translucent />
      <AuthProvider>
        <ToastProvider>
          <AppRouter />
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
