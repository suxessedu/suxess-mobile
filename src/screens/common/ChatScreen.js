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
import { COLORS, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import { ChatScreenSkeleton } from "../../components/SkeletonLoader";
import { Avatar, EmptyState } from "../../components/ui";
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
  const sendScale = useSharedValue(1);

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

  const sendAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const canSend = newMessage.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            hapticTap();
            navigation.goBack();
          }}
          style={styles.backCircle}
          hitSlop={8}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Avatar name={otherUserName || "Match"} size={36} verified />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {otherUserName || "Lesson Chat"}
            </Text>
            <Text style={styles.headerSubtitle}>VERIFIED MATCH</Text>
          </View>
        </View>

        <View style={{ width: 40 }} />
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
              tone="cream"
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
                  <Text
                    style={[
                      styles.messageText,
                      isMine && { color: COLORS.white },
                    ]}
                  >
                    {item.body}
                  </Text>
                </View>
              );
            }}
            contentContainerStyle={styles.messageList}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {/* Fluentify Capsule Chat Input Bar (Image 3 right phone) */}
        <View style={styles.inputBar}>
          <View style={styles.inputPill}>
            <TextInput
              style={styles.input}
              value={newMessage}
              onChangeText={setNewMessage}
              placeholder="Write a message..."
              placeholderTextColor={COLORS.placeholder}
              multiline
              cursorColor={COLORS.ink}
            />

            <Pressable
              disabled={!canSend}
              onPressIn={() => {
                if (canSend) sendScale.value = withSpring(0.92, SPRINGS.snappy);
              }}
              onPressOut={() => {
                sendScale.value = withSpring(1, SPRINGS.snappy);
              }}
              onPress={handleSend}
            >
              <Animated.View
                style={[
                  styles.sendCircle,
                  {
                    backgroundColor: canSend
                      ? COLORS.green
                      : COLORS.surfaceMuted,
                  },
                  sendAnimStyle,
                ]}
              >
                <SuxessIcon
                  name="send"
                  size={16}
                  color={canSend ? COLORS.white : COLORS.placeholder}
                  accentColor={COLORS.yellow}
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSoft,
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
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  headerSubtitle: {
    ...TYPE.overline,
    fontSize: 10,
    color: COLORS.green,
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
  messageBubble: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 20,
    maxWidth: "80%",
    marginBottom: 8,
  },
  myMessage: {
    backgroundColor: COLORS.green,
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },
  theirMessage: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
  },
  messageText: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.ink,
    lineHeight: 21,
  },
  inputBar: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 10,
    backgroundColor: COLORS.cream,
  },
  inputPill: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: COLORS.white,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 100,
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.ink,
    paddingVertical: 8,
    marginRight: 8,
  },
  sendCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ChatScreen;
