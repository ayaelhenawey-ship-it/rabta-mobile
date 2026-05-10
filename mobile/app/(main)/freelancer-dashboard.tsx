/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import axiosInstance from "../../src/api/axiosInstance";
import { useTheme } from "../../src/theme/ThemeContext";

export default function FreelancerDashboardScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await axiosInstance.get("/jobs/applied");
        setApplications(response.data.data.applications);
      } catch {
        Toast.show({ type: "error", text1: "Failed to load your applications." });
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const statusColor = (status: string) => {
    if (status === "Pending") return { bg: "#FEF9C3", text: "#A16207" };
    if (status === "Reviewed") return { bg: "#DBEAFE", text: "#1D4ED8" };
    if (status === "Accepted") return { bg: "#DCFCE7", text: "#15803D" };
    return { bg: isDark ? "#374151" : "#F3F4F6", text: "#6B7280" };
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.headRow}>
        <View>
          <Text style={[styles.h1, { color: colors.text }]}>Freelancer Dashboard</Text>
          <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280", fontWeight: "500", marginTop: 4 }}>
            Manage your job applications and track your success.
          </Text>
        </View>
        <Pressable style={[styles.cta, { backgroundColor: colors.purple }]} onPress={() => router.push("/jobs")}>
          <MaterialIcons name="search" size={18} color="#fff" />
          <Text style={styles.ctaT}>Find More Jobs</Text>
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        <View style={[styles.cardHead, { borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
          <MaterialIcons name="work" size={22} color={colors.purple} />
          <Text style={[styles.h2, { color: colors.text }]}>Applied Projects ({applications.length})</Text>
        </View>
        {isLoading ? (
          <ActivityIndicator style={{ margin: 40 }} color={colors.purple} />
        ) : applications.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="assignment" size={40} color="#D1D5DB" />
            <Text style={{ color: "#9CA3AF", marginTop: 12 }}>You haven&apos;t applied to any projects yet.</Text>
          </View>
        ) : (
          <FlatList
            data={applications}
            keyExtractor={(item, i) => item._id || String(i)}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const st = statusColor(item.status || "Pending");
              return (
                <Pressable style={[styles.row, { borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]} onPress={() => item.jobId && router.push(`/jobs/${item.jobId}`)}>
                  <Text style={[styles.cell, { color: colors.text, fontWeight: "700", flex: 2 }]} numberOfLines={1}>
                    {item.jobTitle || "Project"}
                  </Text>
                  <View style={[styles.badge, { backgroundColor: st.bg }]}>
                    <Text style={{ color: st.text, fontSize: 12, fontWeight: "800" }}>{item.status || "Pending"}</Text>
                  </View>
                </Pressable>
              );
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16 },
  headRow: { marginBottom: 32, gap: 16 },
  h1: { fontSize: 28, fontWeight: "900" },
  cta: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  ctaT: { color: "#fff", fontWeight: "800" },
  card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 8, padding: 24, borderBottomWidth: 1 },
  h2: { fontSize: 20, fontWeight: "800" },
  empty: { padding: 48, alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderBottomWidth: 1 },
  cell: { fontSize: 14 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
});
