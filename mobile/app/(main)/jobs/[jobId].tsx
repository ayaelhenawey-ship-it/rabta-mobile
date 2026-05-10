/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as DocumentPicker from "expo-document-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { isAxiosError, type AxiosResponse } from "axios";
import axiosInstance from "../../../src/api/axiosInstance";
import { useAppDispatch, useAppSelector } from "../../../src/store/hooks";
import { updateProfile } from "../../../src/store/slices/authSlice";
import { useTheme } from "../../../src/theme/ThemeContext";

export interface JobDetailType {
  _id: string;
  title: string;
  companyName: string;
  companyLogo: string;
  location: string;
  postedAt: string;
  projectType: string;
  salaryOrBudget: string;
  tags: string[];
  aboutJob: string;
  responsibilities: string[];
  requiredSkills: string[];
  companyDescription: string;
  matchPercentage: number;
  publisherId?: any;
}

interface JobDetailApiResponse {
  status: string;
  data: {
    job: JobDetailType;
    hasApplied?: boolean;
    matchPercentage?: number;
  };
}

export default function JobDetailsScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { colors, isDark } = useTheme();

  const [job, setJob] = useState<JobDetailType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [applicationNote, setApplicationNote] = useState("");
  const [cvFile, setCvFile] = useState<{ uri: string; name: string; mimeType?: string | null } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setIsLoading(true);
        setErr(null);
        const response: AxiosResponse<JobDetailApiResponse> = await axiosInstance.get(`/jobs/${jobId}`);
        const rawJob = response.data.data.job as any;
        const publisher = rawJob.publisherId || {};
        const formattedJob: JobDetailType = {
          _id: rawJob._id,
          title: rawJob.title || "Untitled Job",
          companyName: publisher.companyName || publisher.fullName || "Unknown Company",
          companyLogo: publisher.avatar || "",
          location: publisher.location || rawJob.location || "Remote",
          postedAt: rawJob.createdAt || new Date().toISOString(),
          projectType: (rawJob.jobType || "freelance").replace("_", "-").toUpperCase(),
          salaryOrBudget: rawJob.budgetOrSalary || "Negotiable",
          tags: rawJob.requiredSkills || [],
          aboutJob: rawJob.description || "No description provided.",
          responsibilities: rawJob.responsibilities || [],
          requiredSkills: rawJob.requiredSkills || [],
          companyDescription: publisher.industry || "No company description available.",
          matchPercentage: (response.data.data as any).matchPercentage || 85,
          publisherId: rawJob.publisherId,
        };
        setJob(formattedJob);
        setHasApplied((response.data.data as any).hasApplied === true);
      } catch (e: unknown) {
        if (isAxiosError(e)) {
          setErr(e.response?.data?.message || "Failed to load job details.");
        } else {
          setErr("An unexpected error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    if (jobId) void fetchJobDetails();
  }, [jobId]);

  const isSaved = user?.savedProjects?.includes(job?._id || jobId);

  const handleSaveJob = async () => {
    const targetId = job?._id || jobId;
    if (!targetId) return;
    try {
      setIsSaving(true);
      const res = await axiosInstance.post(`/users/toggle-save-project/${targetId}`);
      dispatch(updateProfile(res.data.data.user));
      Toast.show({ type: "success", text1: res.data.message });
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to save job." });
    } finally {
      setIsSaving(false);
    }
  };

  const pickCv = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    setCvFile({ uri: a.uri, name: a.name, mimeType: a.mimeType });
  };

  const handleApply = async () => {
    try {
      setIsSending(true);
      const formData = new FormData();
      formData.append("note", applicationNote);
      if (cvFile) {
        formData.append("cv", { uri: cvFile.uri, name: cvFile.name, type: cvFile.mimeType || "application/pdf" } as any);
      }
      await axiosInstance.post(`/jobs/${jobId}/apply`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      Toast.show({ type: "success", text1: "Application submitted and sent to the employer via chat." });
      setHasApplied(true);
      setIsModalOpen(false);
      setApplicationNote("");
      setCvFile(null);
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to send application." });
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <MaterialIcons name="refresh" size={40} color={colors.purple} />
        <Text style={{ color: "#9CA3AF", marginTop: 8 }}>Loading job details...</Text>
      </View>
    );
  }

  if (err || !job) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, padding: 24 }]}>
        <MaterialIcons name="error-outline" size={48} color="#EF4444" />
        <Text style={{ color: "#DC2626", fontWeight: "600", marginTop: 8 }}>{err || "Job not found"}</Text>
        <Pressable onPress={() => router.push("/jobs")}>
          <Text style={{ color: colors.purple, marginTop: 16, fontWeight: "600" }}>← Back to Jobs</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.scroll}>
      <Pressable onPress={() => router.push("/jobs")} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 24 }}>
        <MaterialIcons name="arrow-back" size={20} color="#9CA3AF" />
        <Text style={{ color: "#9CA3AF", fontSize: 14 }}>Back to Jobs</Text>
      </Pressable>

      <View style={{ gap: 32 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            <Text style={styles.badgeGreen}>OPEN</Text>
            <Text style={[styles.badgePur, { color: colors.purple, backgroundColor: colors.purple10 }]}>{job.projectType}</Text>
            <Text style={[styles.badgeGray, { color: isDark ? "#D1D5DB" : "#374151" }]}>{job.location}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{job.title}</Text>
          <Text style={{ color: "#9CA3AF", fontSize: 14, marginTop: 8 }}>
            Posted {new Date(job.postedAt).toLocaleDateString()} • {job.matchPercentage || 24} proposals received
          </Text>

          <View style={[styles.hr, { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#E5E7EB" }]} />

          <Text style={[styles.sec, { color: colors.text }]}>Job Description</Text>
          <Text style={{ color: "#9CA3AF", lineHeight: 24 }}>{job.aboutJob}</Text>

          <Text style={[styles.sec, { color: colors.text, marginTop: 24 }]}>Key Responsibilities</Text>
          {job.responsibilities.map((resp, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
              <MaterialIcons name="check-circle" size={22} color={colors.purple} />
              <Text style={{ color: "#9CA3AF", flex: 1 }}>{resp}</Text>
            </View>
          ))}

          <Text style={[styles.sec, { color: colors.text, marginTop: 24 }]}>Required Skills</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {job.tags.map((skill) => (
              <Text key={skill} style={[styles.skill, { backgroundColor: colors.purpleSoft, color: colors.purple }]}>
                {skill}
              </Text>
            ))}
          </View>

          <View style={[styles.clientCard, { backgroundColor: isDark ? "#262626" : "#F9FAFB", borderColor: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB" }]}>
            <View style={[styles.cliAva, { backgroundColor: colors.purple }]}>
              {job.companyLogo ? (
                <Image source={{ uri: job.companyLogo }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800" }}>{job.companyName.charAt(0)}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cliName, { color: colors.text }]}>{job.companyName}</Text>
              <Text style={{ color: "#9CA3AF", fontSize: 14, marginTop: 4 }}>
                {job.companyDescription} • {job.location}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.side, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
          <Text style={[styles.sumTitle, { color: colors.text }]}>Job Summary</Text>
          <View style={styles.sumRow}>
            <MaterialIcons name="payments" size={24} color={colors.purple} style={{ padding: 12, backgroundColor: colors.purple10, borderRadius: 12 }} />
            <View>
              <Text style={{ color: "#9CA3AF", fontSize: 10, fontWeight: "800" }}>SALARY RANGE</Text>
              <Text style={{ color: colors.text, fontWeight: "700" }}>{job.salaryOrBudget}</Text>
            </View>
          </View>
          {user?.role === "freelancer" && (
            <>
              <Pressable
                style={[styles.applyBtn, { backgroundColor: hasApplied ? "#E5E7EB" : colors.purple }]}
                onPress={() => !hasApplied && setIsModalOpen(true)}
                disabled={hasApplied}
              >
                <Text style={{ color: hasApplied ? "#9CA3AF" : "#fff", fontWeight: "800", fontSize: 16 }}>
                  {hasApplied ? "Already Applied" : "Apply Now"}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.saveJobBtn, { borderColor: isDark ? "#374151" : "#E5E7EB" }]}
                onPress={handleSaveJob}
                disabled={isSaving}
              >
                <MaterialIcons name={isSaved ? "bookmark" : "bookmark-border"} size={22} color={colors.text} />
                <Text style={{ color: colors.text, fontWeight: "800" }}>{isSaved ? "Saved" : "Save Job"}</Text>
              </Pressable>
            </>
          )}
          {user?.role === "employer" &&
            job.publisherId &&
            String(user?._id) === String(job.publisherId._id ?? job.publisherId) && (
            <Pressable style={[styles.applyBtn, { backgroundColor: colors.purple }]} onPress={() => router.push(`/manage-project/${jobId}`)}>
              <MaterialIcons name="group" size={22} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "800" }}>View Applicants</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Modal visible={isModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
            <View style={[styles.modalHead, { borderBottomColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Apply for {job.title}</Text>
              <Pressable onPress={() => setIsModalOpen(false)}>
                <MaterialIcons name="close" size={24} color="#9CA3AF" />
              </Pressable>
            </View>
            <Text style={{ color: colors.text, fontWeight: "800", marginBottom: 8 }}>Upload CV / Resume *</Text>
            <Pressable style={[styles.uploadZone, { borderColor: isDark ? "#4B5563" : "#D1D5DB", backgroundColor: isDark ? "#171717" : "#F9FAFB" }]} onPress={pickCv}>
              <MaterialIcons name="cloud-upload" size={40} color="#9CA3AF" />
              <Text style={{ color: "#9CA3AF", fontWeight: "600", marginTop: 8 }}>Tap to upload</Text>
              {cvFile ? <Text style={{ color: colors.purple, marginTop: 8 }}>{cvFile.name}</Text> : null}
            </Pressable>
            <Text style={{ color: colors.text, fontWeight: "800", marginTop: 16, marginBottom: 8 }}>Cover Letter / Notes</Text>
            <TextInput
              multiline
              numberOfLines={4}
              value={applicationNote}
              onChangeText={setApplicationNote}
              placeholder="Why are you a great fit for this role?"
              placeholderTextColor="#9CA3AF"
              style={[
                styles.area,
                { color: colors.text, borderColor: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB", backgroundColor: isDark ? "#171717" : "#FAFAFA" },
              ]}
            />
            <View style={[styles.modalActions, { borderTopColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6", backgroundColor: isDark ? "#171717" : "#F9FAFB" }]}>
              <Pressable onPress={() => setIsModalOpen(false)} style={styles.cancelBtn}>
                <Text style={{ color: "#6B7280", fontWeight: "800" }}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.sendBtn, { backgroundColor: colors.purple, opacity: !cvFile || isSending ? 0.5 : 1 }]}
                onPress={handleApply}
                disabled={!cvFile || isSending}
              >
                {isSending ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", fontWeight: "800" }}>Send Application</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scroll: { padding: 24, paddingBottom: 48 },
  badgeGreen: { backgroundColor: "#DCFCE7", color: "#15803D", fontSize: 12, fontWeight: "800", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  badgePur: { fontSize: 12, fontWeight: "800", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  badgeGray: { backgroundColor: "rgba(0,0,0,0.06)", fontSize: 12, fontWeight: "800", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  title: { fontSize: 28, fontWeight: "800" },
  hr: { height: 1, marginVertical: 24 },
  sec: { fontSize: 20, fontWeight: "800", marginBottom: 16 },
  skill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, fontWeight: "700", fontSize: 14 },
  clientCard: { flexDirection: "row", gap: 20, padding: 24, borderRadius: 16, borderWidth: 1, marginTop: 24 },
  cliAva: { width: 64, height: 64, borderRadius: 32, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  cliName: { fontSize: 18, fontWeight: "800" },
  side: { borderRadius: 16, borderWidth: 1, padding: 24 },
  sumTitle: { fontSize: 20, fontWeight: "800", marginBottom: 24 },
  sumRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 20 },
  applyBtn: { paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  saveJobBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, paddingVertical: 16, borderRadius: 12, borderWidth: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", padding: 16 },
  modalBox: { borderRadius: 16, borderWidth: 1, overflow: "hidden", maxWidth: 520, width: "100%", alignSelf: "center" },
  modalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 24, borderBottomWidth: 1 },
  modalTitle: { fontSize: 20, fontWeight: "800", flex: 1 },
  uploadZone: { borderWidth: 2, borderStyle: "dashed", borderRadius: 12, padding: 32, alignItems: "center", marginHorizontal: 24 },
  area: { marginHorizontal: 24, borderWidth: 1, borderRadius: 12, padding: 16, minHeight: 100, textAlignVertical: "top" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, padding: 24, borderTopWidth: 1, marginTop: 16 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  sendBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
});
