import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { useTheme } from "../../src/theme/ThemeContext";

export default function PrivacyScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [privacySettings, setPrivacySettings] = useState({
    showOnlineStatus: true,
    allowDirectMessages: false,
  });

  const toggleSetting = (key: keyof typeof privacySettings) => {
    setPrivacySettings((prev) => ({ ...prev, [key]: !prev[key] }));
    Toast.show({ type: "success", text1: "Privacy setting updated" });
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.scroll}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <MaterialIcons name="arrow-back" size={24} color={isDark ? "rgba(255,255,255,0.7)" : "#6B7280"} />
        </Pressable>
        <Text style={[styles.h1, { color: colors.text }]}>Privacy</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        <Text style={[styles.sectionLbl, { color: isDark ? "rgba(255,255,255,0.6)" : "#6B7280" }]}>PROFILE VISIBILITY</Text>
        <Pressable
          style={[styles.row, { borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#F9FAFB" }]}
          onPress={() => toggleSetting("showOnlineStatus")}
        >
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>Show Online Status</Text>
            <Text style={[styles.rowSub, { color: isDark ? "rgba(255,255,255,0.4)" : "#6B7280" }]}>
              Let connections see when you are active on Rabta.
            </Text>
          </View>
          <View style={[styles.toggleTrack, { backgroundColor: privacySettings.showOnlineStatus ? colors.purple : isDark ? "#4B5563" : "#D1D5DB" }]}>
            <View style={[styles.knob, privacySettings.showOnlineStatus && { transform: [{ translateX: 22 }] }]} />
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 24, maxWidth: 672, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 32 },
  back: { padding: 8, borderRadius: 999 },
  h1: { fontSize: 24, fontWeight: "800" },
  card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  sectionLbl: { fontSize: 12, fontWeight: "800", letterSpacing: 2, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.04)" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 20, borderBottomWidth: 1 },
  rowTitle: { fontSize: 14, fontWeight: "600" },
  rowSub: { fontSize: 12, marginTop: 4, lineHeight: 18 },
  toggleTrack: { width: 48, height: 28, borderRadius: 14, padding: 3, justifyContent: "center" },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 2 },
});
