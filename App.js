import "react-native-gesture-handler";
import React, { useContext } from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useFonts } from "@expo-google-fonts/nunito/useFonts";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_700Bold } from "@expo-google-fonts/nunito/700Bold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { AuthContext, AuthProvider } from "./src/context/AuthContext";
import { ToastProvider, useToast } from "./src/context/ToastContext";
import { usePushNotifications } from "./src/hooks/usePushNotifications";
import { COLORS, DURATIONS, SPACE } from "./src/theme/tokens";
import DuoTabBar from "./src/components/ui/DuoTabBar";
import { HomeScreenSkeleton } from "./src/components/SkeletonLoader";

// Screens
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

const SuxessNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.cream,
    card: COLORS.surface,
    text: COLORS.ink,
    border: COLORS.border,
    primary: COLORS.yellow,
  },
};

function MainAppTabs() {
  const { user } = useContext(AuthContext);
  return (
    <Tab.Navigator
      tabBar={(props) => <DuoTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        lazy: false,
        sceneStyle: { backgroundColor: COLORS.cream },
        animation: "fade",
      }}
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

function AppRouter({ fontsLoaded }) {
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

  if (isLoading || !fontsLoaded) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <View style={styles.skeletonPad}>
          <HomeScreenSkeleton />
        </View>
      </SafeAreaView>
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
    <NavigationContainer key={navKey} ref={navigationRef} theme={SuxessNavTheme}>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "ios_from_right",
          animationDuration: DURATIONS.normal,
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          contentStyle: { backgroundColor: COLORS.cream },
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
    backgroundColor: COLORS.cream,
  },
  skeletonPad: {
    paddingHorizontal: SPACE.md,
    paddingTop: SPACE.lg,
  },
});

export default function App() {
  const [fontsLoaded] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="transparent" translucent />
      <AuthProvider>
        <ToastProvider>
          <AppRouter fontsLoaded={fontsLoaded} />
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
