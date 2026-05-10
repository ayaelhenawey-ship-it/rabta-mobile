/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import axiosInstance from "../../src/api/axiosInstance";
import { useTheme } from "../../src/theme/ThemeContext";

export default function AdminJobsScreen() {
  const { colors, isDark } = useTheme();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await axiosInstance.get("/admin/jobs");
      setJobs(data.data?.jobs || []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const del = (jobId: string) => {
    Alert.alert("Delete job", "Confirm?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await axiosInstance.delete(`/admin/jobs/${jobId}`);
          void load();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: isDark ? "#0F0F12" : "#F9FAFB" }]}>
        <ActivityIndicator color={colors.purple} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#0F0F12" : "#F9FAFB", padding: 24 }}>
      <Text style={[styles.h1, { color: isDark ? "#fff" : "#111827" }]}>Jobs</Text>
      <FlatList
        data={jobs}
        keyExtractor={(j) => j._id}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: isDark ? "#141419" : "#fff", borderColor: isDark ? "rgba(255,255,255,0.05)" : "#E5E7EB" }]}>
            <Text style={{ color: isDark ? "#fff" : "#111827", flex: 1, fontWeight: "600" }}>{item.title}</Text>
            <Pressable onPress={() => del(item._id)}>
              <Text style={{ color: "#EF4444", fontWeight: "700" }}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  h1: { fontSize: 28, fontWeight: "900", marginBottom: 24 },
  row: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
});
