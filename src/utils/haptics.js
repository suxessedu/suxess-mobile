import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export const hapticTap = () => {
  if (Platform.OS === "web") return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export const hapticSelect = () => {
  if (Platform.OS === "web") return;
  Haptics.selectionAsync().catch(() => {});
};

export const hapticSuccess = () => {
  if (Platform.OS === "web") return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

export const hapticError = () => {
  if (Platform.OS === "web") return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
};
