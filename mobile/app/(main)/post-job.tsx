/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import axiosInstance from "../../src/api/axiosInstance";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { updateProfile } from "../../src/store/slices/authSlice";
import { useTheme } from "../../src/theme/ThemeContext";

export default function PostJobScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { colors, isDark } = useTheme();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [budget, setBudget] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationLink, setVerificationLink] = useState("");
  const [isSubmittingLink, setIsSubmittingLink] = useState(false);

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      const payload = {
        title,
        description,
        jobType: "full_time",
        requiredSkills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        budgetOrSalary: budget,
      };
      await axiosInstance.post("/jobs", payload);
      Toast.show({ type: "success", text1: "Job posted successfully!" });
      router.replace("/employer-dashboard");
    } catch {
      Toast.show({ type: "error", text1: "Failed to post job. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerificationSubmit = async () => {
    if (!verificationLink.trim()) {
      Toast.show({ type: "error", text1: "Please enter a valid link" });
      return;
    }
    try {
      setIsSubmittingLink(true);
      const res = await axiosInstance.put("/users/verify-request", { verificationLink });
      dispatch(updateProfile(res.data.data.user));
      Toast.show({ type: "success", text1: "Verification link submitted successfully!" });
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to submit verification request." });
    } finally {
      setIsSubmittingLink(false);
    }
  };

  if (user?.role === "employer" && !user?.isVerified) {
    if (user?.verificationLink) {
      return (
        <View style={[styles.center, { backgroundColor: colors.bg, padding: 24 }]}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(251,146,60,0.3)" : "#FED7AA" }]}>
            <MaterialIcons name="hourglass-empty" size={48} color="#F97316" />
            <Text style={[styles.h2, { color: colors.text }]}>Verification Pending</Text>
            <Text style={{ color: "#9CA3AF", textAlign: "center", marginVertical: 16 }}>
              Thank you! Your link has been submitted for review.
            </Text>
            <Pressable style={[styles.btn, { backgroundColor: isDark ? "#1f1f1f" : "#F3F4F6" }]} onPress={() => router.push("/employer-dashboard")}>
              <Text style={{ fontWeight: "700", color: colors.text }}>Back to Dashboard</Text>
            </Pressable>
          </View>
        </View>
      );
    }
    return (
      <ScrollView contentContainerStyle={[styles.center, { backgroundColor: colors.bg, padding: 24 }]}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.h2, { color: colors.text }]}>Company Verification</Text>
          <Text style={{ color: "#9CA3AF", marginBottom: 16 }}>Submit a link to verify your company.</Text>
          <TextInput
            value={verificationLink}
            onChangeText={setVerificationLink}
            placeholder="https://..."
            placeholderTextColor="#9CA3AF"
            style={[styles.input, { color: colors.text, borderColor: isDark ? "#374151" : "#E5E7EB", backgroundColor: isDark ? "#171717" : "#FAFAFA" }]}
          />
          <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={handleVerificationSubmit} disabled={isSubmittingLink}>
            {isSubmittingLink ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnW}>Submit Link</Text>}
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 24 }}>
      <Text style={[styles.h2, { color: colors.text }]}>Post a Job</Text>
      {(["title", "description", "skills", "budget"] as const).map((field) => (
        <View key={field} style={{ marginBottom: 16 }}>
          <Text style={{ color: isDark ? "#D1D5DB" : "#374151", fontWeight: "600", marginBottom: 8 }}>{field}</Text>
          <TextInput
            value={field === "title" ? title : field === "description" ? description : field === "skills" ? skills : budget}
            onChangeText={
              field === "title" ? setTitle : field === "description" ? setDescription : field === "skills" ? setSkills : setBudget
            }
            multiline={field === "description"}
            style={[
              styles.input,
              { color: colors.text, borderColor: isDark ? "#374151" : "#E5E7EB", backgroundColor: isDark ? "#171717" : "#FAFAFA", minHeight: field === "description" ? 120 : 48 },
            ]}
          />
        </View>
      ))}
      <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={onSubmit} disabled={isSubmitting}>
        {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnW}>Publish Job</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flexGrow: 1, justifyContent: "center" },
  card: { borderRadius: 16, padding: 32, alignItems: "center", maxWidth: 400, width: "100%", alignSelf: "center" },
  h2: { fontSize: 24, fontWeight: "800", marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, width: "100%" },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 8, width: "100%" },
  btnW: { color: "#fff", fontWeight: "800" },
});
