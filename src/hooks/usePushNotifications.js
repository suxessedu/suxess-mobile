import { useState, useEffect, useRef, useCallback } from "react";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const usePushNotifications = (onNotificationResponse, userId) => {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(null);
  const notificationListener = useRef(null);
  const responseListener = useRef(null);
  const handledColdStartRef = useRef(false);

  const registerForPushNotificationsAsync = useCallback(async () => {
    if (Platform.OS === "android") {
      try {
        await Notifications.setNotificationChannelAsync("default", {
          name: "Suxess Alerts",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FFC300",
          sound: "default",
        });
      } catch (e) {
        console.log("Channel setup warning:", e);
      }
    }

    if (!Device.isDevice) {
      return "";
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        console.log("Push notification permission not granted.");
        return "";
      }

      const tokenRes = await Notifications.getExpoPushTokenAsync({
        projectId: "a4bc6fda-94fe-44be-8588-b887978b89ad",
      });
      const token = tokenRes?.data || "";
      if (token) {
        setExpoPushToken(token);
      }
      return token;
    } catch (e) {
      console.log("Error getting Expo push token:", e?.message || e);
      return "";
    }
  }, []);

  // Re-verify / acquire push token on mount and whenever logged-in user changes
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, [userId, registerForPushNotificationsAsync]);

  useEffect(() => {
    // Handle cold-start notification tap (when app launched from killed state)
    if (!handledColdStartRef.current) {
      handledColdStartRef.current = true;
      Notifications.getLastNotificationResponseAsync()
        .then((lastResponse) => {
          if (lastResponse && onNotificationResponse) {
            setTimeout(() => onNotificationResponse(lastResponse), 500);
          }
        })
        .catch(() => {});
    }

    notificationListener.current =
      Notifications.addNotificationReceivedListener((incoming) => {
        setNotification(incoming);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        if (onNotificationResponse) {
          onNotificationResponse(response);
        }
      });

    return () => {
      notificationListener.current?.remove?.();
      responseListener.current?.remove?.();
    };
  }, [onNotificationResponse]);

  return {
    expoPushToken,
    notification,
    registerForPushNotificationsAsync,
  };
};
