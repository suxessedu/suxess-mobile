import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { COLORS, TONES, FONTS, RADII, SPRINGS, DURATIONS, EDGE_DEPTH } from "../theme/tokens";
import SuxessIcon from "../components/icons/SuxessIcon";
import BottomSheet from "../components/ui/BottomSheet";
import CelebrationOverlay from "../components/ui/CelebrationOverlay";
import SuxessIllustration from "../components/icons/SuxessIllustration";
import { hapticError, hapticTap } from "../utils/haptics";

const ToastContext = createContext();

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
};

const TOAST_TONES = {
  success: { ...TONES.green, icon: "check" },
  error: {
    bg: COLORS.dangerTint,
    border: COLORS.dangerBorder,
    edge: COLORS.dangerEdge,
    accent: COLORS.danger,
    ink: COLORS.ink,
    subInk: COLORS.dangerEdge,
    icon: "alert",
  },
  match: { ...TONES.yellow, icon: "tutor" },
  info: { ...TONES.blue, icon: "notifications" },
};

const ToastBanner = ({ toast, topInset, onDismiss }) => {
  const translateY = useSharedValue(-130);
  const cfg = TOAST_TONES[toast.type] || TOAST_TONES.info;

  const hide = useCallback(() => {
    translateY.value = withTiming(-140, { duration: DURATIONS.fast }, (done) => {
      if (done) runOnJS(onDismiss)(toast.id);
    });
  }, [onDismiss, toast.id]);

  useEffect(() => {
    if (toast.type === "error") hapticError();
    translateY.value = withSpring(0, SPRINGS.bouncy);
    const t = setTimeout(hide, toast.duration || 3800);
    return () => clearTimeout(t);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.toastOuter,
        {
          marginTop: Math.max(topInset + 8, Platform.OS === "android" ? 36 : 12),
          paddingBottom: EDGE_DEPTH,
        },
        animStyle,
      ]}
    >
      <View style={[styles.toastEdge, { backgroundColor: cfg.edge }]} />
      <Pressable onPress={hide} style={[styles.toastFace, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
        <View style={[styles.iconPill, { backgroundColor: cfg.accent }]}>
          <SuxessIcon
            name={cfg.icon}
            size={18}
            color={toast.type === "match" ? COLORS.ink : COLORS.white}
            accentColor={COLORS.white}
          />
        </View>

        <View style={{ flex: 1 }}>
          {toast.title ? <Text style={styles.toastTitle}>{toast.title}</Text> : null}
          {toast.message ? (
            <Text style={styles.toastMessage} numberOfLines={2}>
              {toast.message}
            </Text>
          ) : null}
        </View>

        {toast.action ? (
          <Pressable
            onPress={() => {
              hapticTap();
              toast.action.onPress?.();
              hide();
            }}
            style={styles.actionBtn}
          >
            <Text style={styles.actionBtnText}>{toast.action.label || "View"}</Text>
          </Pressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [sheetAlert, setSheetAlert] = useState(null);

  let topInset = 24;
  try {
    topInset = useSafeAreaInsets().top;
  } catch {}

  const showToast = useCallback(({ title, message, type = "info", duration = 3800, action }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, type, duration, action }].slice(-1));
  }, []);

  const showAlert = useCallback((config) => {
    setSheetAlert(config);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isCelebration = sheetAlert?.type === "celebrate" || sheetAlert?.type === "success";

  return (
    <ToastContext.Provider value={{ showToast, showAlert }}>
      {children}

      <View pointerEvents="box-none" style={styles.topHost}>
        {toasts.map((toast) => (
          <ToastBanner
            key={toast.id}
            toast={toast}
            topInset={topInset}
            onDismiss={removeToast}
          />
        ))}
      </View>

      <BottomSheet
        visible={!!sheetAlert}
        onClose={() => setSheetAlert(null)}
        title={sheetAlert?.title}
        subtitle={sheetAlert?.message}
        icon={
          isCelebration ? (
            <CelebrationOverlay size={76} />
          ) : (
            <SuxessIllustration variant="verification" size={120} />
          )
        }
        primaryAction={
          sheetAlert
            ? {
                label: sheetAlert.buttonText || "Continue",
                variant:
                  sheetAlert.type === "error"
                    ? "danger"
                    : sheetAlert.type === "success"
                    ? "green"
                    : "primary",
                onPress: () => {
                  const cb = sheetAlert.onConfirm;
                  setSheetAlert(null);
                  cb?.();
                },
              }
            : null
        }
        secondaryAction={
          sheetAlert?.secondaryButtonText
            ? {
                label: sheetAlert.secondaryButtonText,
                onPress: () => {
                  const cb = sheetAlert.onSecondary;
                  setSheetAlert(null);
                  cb?.();
                },
              }
            : null
        }
      />
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  topHost: {
    position: "absolute",
    top: 0,
    left: 14,
    right: 14,
    zIndex: 9999,
  },
  toastOuter: {
    position: "relative",
  },
  toastEdge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: EDGE_DEPTH,
    bottom: 0,
    borderRadius: RADII.lg,
  },
  toastFace: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.lg,
    borderWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  toastTitle: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
  },
  toastMessage: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.inkSoft,
    marginTop: 1,
    lineHeight: 18,
  },
  actionBtn: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    marginLeft: 8,
  },
  actionBtnText: {
    fontFamily: FONTS.black,
    fontSize: 12,
    color: COLORS.ink,
  },
});
