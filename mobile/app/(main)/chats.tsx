/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import axiosInstance from "../../src/api/axiosInstance";
import { useTheme } from "../../src/theme/ThemeContext";

export default function ChatsScreen() {
  const { colors, isDark } = useTheme();
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/chats");
        setChats(res.data.data.chats || []);
      } catch (e: any) {
        setError(e.response?.data?.message || "Failed to load chats");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.purple} />
        <Text style={{ color: colors.textMuted, marginTop: 12 }}>Loading chats...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, padding: 24 }]}>
        <MaterialIcons name="error-outline" size={40} color="#EF4444" />
        <Text style={{ color: "#EF4444", textAlign: "center", marginTop: 8 }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        <Text style={[styles.title, { color: colors.text }]}>Chats</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>{chats.length} conversations</Text>
      </View>
      <FlatList
        data={chats}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: 48 }}>No chats yet.</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.row,
              { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: colors.purple10 }]}>
              <MaterialIcons name="chat-bubble" size={22} color={colors.purple} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                {item.isGroup ? item.groupName || "Group" : "Direct chat"}
              </Text>
              <Text style={[styles.preview, { color: colors.textMuted }]} numberOfLines={1}>
                {item.latestMessage?.content || "No messages yet"}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { paddingHorizontal: 20, paddingVertical: 20, borderBottomWidth: 1 },
  title: { fontSize: 24, fontWeight: "800" },
  sub: { fontSize: 14, marginTop: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 16, fontWeight: "700" },
  preview: { fontSize: 13, marginTop: 4 },
});
