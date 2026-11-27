import React, { useState, useCallback, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useFocusEffect } from "@react-navigation/native";
import Animated, {
  LinearTransition,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, TYPE, SPRINGS, EDGE_DEPTH } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import { ChatScreenSkeleton } from "../../components/SkeletonLoader";
import { Avatar, Card, EmptyState } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

const ChatScreen = ({ navigation }) => {
  const route = useRoute();
  const { requestId, otherUserName } = route.params || {};
  const { user } = useContext(AuthContext);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [androidKbHeight, setAndroidKbHeight] = useState(0);
  const sendPressed = useSharedValue(0);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setAndroidKbHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setAndroidKbHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const fetchMessages = useCallback(() => {
    const getData = async () => {
      try {
        const response = await api.get(`/messages/${requestId}`);
        setMessages((response.data || []).slice().reverse());
      } catch (error) {
        console.error("Failed to fetch messages", error);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, [requestId]);

  useFocusEffect(fetchMessages);

  const handleSend = async () => {
    if (newMessage.trim() === "") return;
    hapticTap();
    const tempMessage = newMessage;
    setNewMessage("");
    try {
      await api.post(`/messages/${requestId}`, { body: tempMessage });
      fetchMessages();
    } catch (error) {
      console.error("Failed to send message", error);
      setNewMessage(tempMessage);
    }
  };

  const sendFaceStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: sendPressed.value * EDGE_DEPTH },
      { scale: 1 - sendPressed.value * 0.03 },
    ],
  }));

  const canSend = newMessage.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Card
          onPress={() => navigation.goBack()}
          padding={8}
          radius={12}
          style={styles.backBtn}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Card>

        <View style={styles.headerCenter}>
          <Avatar name={otherUserName || "Match"} size={36} verified />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {otherUserName || "Lesson Chat"}
            </Text>
            <Text style={styles.headerSubtitle}>VERIFIED MATCH</Text>
          </View>
        </View>

        <View style={{ width: 42 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[
          styles.keyboardAvoidingView,
          Platform.OS === "android" && androidKbHeight > 0
            ? { paddingBottom: androidKbHeight }
            : null,
        ]}
      >
        {loading ? (
          <ChatScreenSkeleton />
        ) : messages.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              illustration="empty-chat"
              tone="yellow"
              title="Say Hello!"
              subtitle="Coordinate lesson times, study materials, and goals directly here."
            />
          </View>
        ) : (
          <Animated.FlatList
            data={messages}
            keyExtractor={(item) => item.id.toString()}
            inverted
            itemLayoutAnimation={LinearTransition.springify()
              .damping(SPRINGS.smooth.damping)
              .stiffness(SPRINGS.smooth.stiffness)}
            renderItem={({ item }) => {
              const isMine = item.senderId === user.id;
              return (
                <View
                  style={[
                    styles.messageBubble,
                    isMine ? styles.myMessage : styles.theirMessage,
                  ]}
                >
                  <Text style={styles.messageText}>{item.body}</Text>
                </View>
              );
            }}
            contentContainerStyle={styles.messageList}
            keyboardShouldPersistTaps="handled"
          />
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Write a message..."
            placeholderTextColor={COLORS.placeholder}
            multiline
            cursorColor={COLORS.ink}
          />

          <View style={styles.sendOuter}>
            <View
              style={[
                styles.sendEdge,
                {
                  backgroundColor: canSend
                    ? COLORS.yellowEdge
                    : COLORS.borderStrong,
                },
              ]}
            />
            <Pressable
              disabled={!canSend}
              onPressIn={() => {
                if (canSend) sendPressed.value = withSpring(1, SPRINGS.snappy);
              }}
              onPressOut={() => {
                sendPressed.value = withSpring(0, SPRINGS.snappy);
              }}
              onPress={handleSend}
            >
              <Animated.View
                style={[
                  styles.sendFace,
                  {
                    backgroundColor: canSend
                      ? COLORS.yellow
                      : COLORS.surfaceMuted,
                  },
                  sendFaceStyle,
                ]}
              >
                <SuxessIcon
                  name="send"
                  size={18}
                  color={canSend ? COLORS.ink : COLORS.placeholder}
                  accentColor={COLORS.white}
                />
              </Animated.View>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    paddingVertical: SPACE.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACE.xs,
  },
  headerTitle: {
    fontFamily: FONTS.black,
    fontSize: 16,
    color: COLORS.ink,
  },
  headerSubtitle: {
    ...TYPE.overline,
    fontSize: 10,
    color: COLORS.greenEdge,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACE.lg,
  },
  messageList: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.md,
  },
  // Static bubbles follow the flat 2px solid border rule (no shadow, no 3D lip)
  messageBubble: {
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: RADII.lg,
    maxWidth: "80%",
    marginBottom: 8,
    borderWidth: 2,
  },
  myMessage: {
    backgroundColor: COLORS.yellowTint,
    borderColor: COLORS.yellowBorder,
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },
  theirMessage: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
  },
  messageText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
    lineHeight: 21,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: SPACE.md,
    paddingVertical: 10,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 104,
    backgroundColor: COLORS.cream,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 10,
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  sendOuter: {
    position: "relative",
    paddingBottom: EDGE_DEPTH,
  },
  sendEdge: {
    position: "absolute",
    left: 0,
    right: 0,
    top: EDGE_DEPTH,
    bottom: 0,
    borderRadius: RADII.sm,
  },
  sendFace: {
    width: 48,
    height: 48,
    borderRadius: RADII.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ChatScreen;
