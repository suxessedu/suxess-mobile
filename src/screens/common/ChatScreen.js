import React, { useState, useCallback, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, useFocusEffect } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import { ChatScreenSkeleton } from "../../components/SkeletonLoader";
import DuoBadge from "../../components/DuoBadge";

const ChatScreen = ({ navigation }) => {
  const route = useRoute();
  const { requestId, otherUserName } = route.params || {};
  const { user } = useContext(AuthContext);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [androidKbHeight, setAndroidKbHeight] = useState(0);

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
        setMessages(response.data.reverse());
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

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{otherUserName || "Chat"}</Text>
          <Text style={styles.headerSubtitle}>VERIFIED MATCH CHAT</Text>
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
          <View style={styles.emptyContainer}>
            <DuoBadge icon="comments" color="gold" size={72} style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>Say Hello!</Text>
            <Text style={styles.emptySubtitle}>
              Coordinate your lesson schedule, goals, and study materials here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id.toString()}
            inverted
            renderItem={({ item }) => {
              const isMine = item.senderId === user.id;
              return (
                <View
                  style={[
                    styles.messageBubble,
                    isMine ? styles.myMessage : styles.theirMessage,
                  ]}
                >
                  <Text style={isMine ? styles.myMessageText : styles.theirMessageText}>
                    {item.body}
                  </Text>
                </View>
              );
            }}
            contentContainerStyle={styles.messageList}
            keyboardShouldPersistTaps="handled"
          />
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            cursorColor={COLORS.brandInk}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { opacity: newMessage.trim().length > 0 ? 1 : 0.5 },
            ]}
            onPress={handleSend}
            disabled={newMessage.trim().length === 0}
            activeOpacity={0.85}
          >
            <FontAwesome6 name="paper-plane" size={16} color={COLORS.brandInk} solid />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: { alignItems: "center" },
  headerTitle: { fontSize: 17, fontWeight: "900", color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 10, fontWeight: "900", color: COLORS.greenDark, letterSpacing: 0.6, marginTop: 2 },
  keyboardAvoidingView: { flex: 1 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  emptyTitle: { fontSize: 22, fontWeight: "900", color: COLORS.textPrimary },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 6, lineHeight: 20 },
  messageList: { paddingHorizontal: 16, paddingVertical: 14 },
  messageBubble: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    maxWidth: "80%",
    marginBottom: 10,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  myMessage: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brandDark,
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },
  theirMessage: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
  },
  myMessageText: { fontSize: 15, color: COLORS.brandInk, lineHeight: 21, fontWeight: "700" },
  theirMessageText: { fontSize: 15, color: COLORS.textPrimary, lineHeight: 21, fontWeight: "600" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 100,
    backgroundColor: COLORS.bg,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.brand,
    borderBottomWidth: 4,
    borderBottomColor: COLORS.brandDark,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ChatScreen;
