/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import axiosInstance from "../../src/api/axiosInstance";
import { useSelector } from "react-redux";
import type { RootState } from "../../src/store/store";
import { useTheme } from "../../src/theme/ThemeContext";

export default function EmployerDashboardScreen() {
  const router = useRouter();
  const user = useSelector((s: RootState) => s.auth.user);
  const { colors, isDark } = useTheme();
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const response = await axiosInstance.get("/jobs");
        const allJobs = response.data.data.jobs || [];
        const myJobs = allJobs.filter(
          (job: any) => job.publisherId?._id === user?._id || job.publisherId === user?._id,
        );
        setJobs(myJobs);
      } catch {
        /* ignore */
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user?._id]);

  const activeProjects = jobs.length;
  const totalApplicants = jobs.reduce((sum, job) => sum + (job.applicantsCount || 0), 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.top}>
        <View>
          <Text style={[styles.h1, { color: colors.text }]}>Employer Workspace</Text>
          <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280", fontWeight: "500", marginTop: 4 }}>
            Here is an overview of your hiring activity and projects.
          </Text>
        </View>
        <Pressable style={[styles.cta, { backgroundColor: colors.purple }]} onPress={() => router.push("/post-job")}>
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.ctaT}>Post New Job</Text>
        </Pressable>
      </View>

      <Text style={[styles.sec, { color: colors.text }]}>
        <MaterialIcons name="bar-chart" size={22} color={colors.purple} /> Projects Overview
      </Text>
      <View style={styles.stats}>
        {[
          { icon: "work" as const, val: isLoading ? "-" : activeProjects, label: "Active Projects", color: "#2563EB" },
          { icon: "groups" as const, val: isLoading ? "-" : totalApplicants, label: "Total Applicants", color: colors.purple },
          { icon: "event-available" as const, val: "0", label: "Interviews", color: "#16A34A" },
        ].map((s) => (
          <View key={s.label} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
            <View style={[styles.statIcon, { backgroundColor: `${s.color}22` }]}>
              <MaterialIcons name={s.icon} size={24} color={s.color} />
            </View>
            <Text style={[styles.statNum, { color: colors.text }]}>{s.val}</Text>
            <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280", fontWeight: "800", fontSize: 12, letterSpacing: 1 }}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sec, { color: colors.text, marginTop: 24 }]}>Your Listings</Text>
      {isLoading ? (
        <ActivityIndicator color={colors.purple} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(j) => j._id}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={{ color: "#9CA3AF", marginTop: 16 }}>No jobs posted yet.</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.jobRow, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}
              onPress={() => router.push(`/manage-project/${item._id}`)}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{item.title}</Text>
                <Text style={{ color: "#9CA3AF", fontSize: 13, marginTop: 4 }}>{item.applicantsCount || 0} applicants</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16 },
  top: { marginBottom: 32, gap: 16 },
  h1: { fontSize: 28, fontWeight: "900" },
  cta: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  ctaT: { color: "#fff", fontWeight: "800" },
  sec: { fontSize: 20, fontWeight: "800", marginBottom: 16, flexDirection: "row", alignItems: "center", gap: 8 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  statCard: { flex: 1, minWidth: 140, borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center" },
  statIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  statNum: { fontSize: 32, fontWeight: "900", marginBottom: 4 },
  jobRow: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
});
