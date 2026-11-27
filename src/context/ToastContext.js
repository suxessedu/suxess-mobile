import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  PanResponder,
  Modal,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "../components/DuoBadge";
import NeubrutalistButton from "../components/NeubrutalistButton";

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

const TOAST_THEMES = {
  success: { badge: "green", icon: "circle-check", border: COLORS.green, lip: COLORS.greenDark, bg: "#F4FDE8" },
  error: { badge: "coral", icon: "triangle-exclamation", border: COLORS.coral, lip: COLORS.coralDark, bg: "#FFF1F2" },
  match: { badge: "gold", icon: "graduation-cap", border: COLORS.brand, lip: COLORS.brandDark, bg: "#FFFBEB" },
  info: { badge: "blue", icon: "bolt", border: COLORS.blue, lip: COLORS.blueDark, bg: "#F0F9FF" },
};

const ToastBanner = ({ toast, onDismiss, topInset }) => {
  const translateY = useRef(new Animated.Value(-120)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 6,
        tension: 85,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 85,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      dismiss();
    }, toast.duration || 4200);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.timing(translateY, {
      toValue: -140,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onDismiss(toast.id));
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 10,
      onPanResponderRelease: (_, g) => {
        if (g.dy < -15) dismiss();
      },
    })
  ).current;

  const theme = TOAST_THEMES[toast.type] || TOAST_THEMES.info;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.toastOuter,
        {
          marginTop: Math.max(topInset + 8, Platform.OS === "android" ? 38 : 12),
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      {/* 3D Lip */}
      <View style={[styles.toastLip, { backgroundColor: theme.lip }]} />

      <View style={[styles.toastFace, { backgroundColor: theme.bg, borderColor: theme.border }]}>
        <DuoBadge icon={theme.icon} color={theme.badge} size={40} style={{ marginRight: 12 }} />

        <View style={styles.textContainer}>
          {!!toast.title && <Text style={styles.toastTitle}>{toast.title}</Text>}
          {!!toast.message && (
            <Text style={styles.toastMessage} numberOfLines={2}>
              {toast.message}
            </Text>
          )}
        </View>

        {toast.action ? (
          <TouchableOpacity
            style={styles.actionPill}
            onPress={() => {
              toast.action.onPress?.();
              dismiss();
            }}
          >
            <Text style={styles.actionPillText}>{toast.action.label || "VIEW"}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={dismiss} style={styles.closeBtn}>
            <FontAwesome6 name="xmark" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

/**
 * Replaces ugly native Android/iOS Alert.alert() rectangles with a bouncy,
 * Duolingo-style 3D Celebration & Status Modal!
 */
const DuoAlertModal = ({ alertConfig, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (alertConfig) {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 95,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [alertConfig]);

  if (!alertConfig) return null;

  const type = alertConfig.type || "success";
  const badgeMap = {
    success: { color: "green", icon: "trophy", variant: "success" },
    celebrate: { color: "gold", icon: "wand-magic-sparkles", variant: "primary" },
    error: { color: "coral", icon: "bolt", variant: "danger" },
    info: { color: "blue", icon: "shield-halved", variant: "primary" },
  };
  const cfg = badgeMap[type] || badgeMap.info;

  return (
    <Modal transparent visible={!!alertConfig} animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.modalOverlay, { opacity: opacityAnim }]}>
        <Animated.View style={[styles.modalWrapper, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.modalLip} />
          <View style={styles.modalCard}>
            <View style={styles.sparkleRow}>
              <View style={[styles.sparkleDot, { backgroundColor: COLORS.brand }]} />
              <DuoBadge icon={alertConfig.icon || cfg.icon} color={cfg.color} size={74} />
              <View style={[styles.sparkleDot, { backgroundColor: COLORS.blue }]} />
            </View>

            <Text style={styles.modalTitle}>{alertConfig.title}</Text>
            {!!alertConfig.message && (
              <Text style={styles.modalMessage}>{alertConfig.message}</Text>
            )}

            <NeubrutalistButton
              title={alertConfig.buttonText || "CONTINUE"}
              variant={alertConfig.variant || cfg.variant}
              onPress={() => {
                const cb = alertConfig.onConfirm;
                onClose();
                if (cb) cb();
              }}
              style={{ width: "100%", marginTop: 18 }}
            />

            {!!alertConfig.secondaryButtonText && (
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={() => {
                  const cb = alertConfig.onSecondary;
                  onClose();
                  if (cb) cb();
                }}
              >
                <Text style={styles.modalSecondaryText}>{alertConfig.secondaryButtonText}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [alertConfig, setAlertConfig] = useState(null);

  let topInset = 0;
  try {
    const insets = useSafeAreaInsets();
    topInset = insets.top;
  } catch {
    topInset = 24;
  }

  const showToast = useCallback(({ title, message, type = "info", duration = 4200, action }) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, title, message, type, duration, action }].slice(-1));
  }, []);

  const showAlert = useCallback((config) => {
    setAlertConfig(config);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, showAlert }}>
      {children}
      <View pointerEvents="box-none" style={styles.topContainer}>
        {toasts.map((toast) => (
          <ToastBanner
            key={toast.id}
            toast={toast}
            topInset={topInset}
            onDismiss={removeToast}
          />
        ))}
      </View>
      <DuoAlertModal alertConfig={alertConfig} onClose={() => setAlertConfig(null)} />
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  topContainer: {
    position: "absolute",
    top: 0,
    left: 14,
    right: 14,
    zIndex: 9999,
  },
  toastOuter: {
    position: "relative",
    paddingBottom: 4,
  },
  toastLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 20,
  },
  toastFace: {
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
  },
  textContainer: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  toastMessage: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  actionPill: {
    backgroundColor: COLORS.brand,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    marginLeft: 8,
  },
  actionPillText: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.brandInk,
  },
  closeBtn: {
    padding: 8,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(18, 22, 28, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  modalWrapper: {
    width: "100%",
    maxWidth: 380,
    position: "relative",
    paddingBottom: 6,
  },
  modalLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 6,
    bottom: 0,
    borderRadius: 28,
    backgroundColor: COLORS.cardLip,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  sparkleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 18,
  },
  sparkleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  modalMessage: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 8,
  },
  modalSecondaryBtn: {
    marginTop: 12,
    paddingVertical: 10,
  },
  modalSecondaryText: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
});
