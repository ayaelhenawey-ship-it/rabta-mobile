/* eslint-disable @typescript-eslint/no-explicit-any */
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { useDispatch, useSelector } from "react-redux";
import { uploadProfilePicture } from "../../src/api/auth";
import axiosInstance from "../../src/api/axiosInstance";
import { updateProfile } from "../../src/store/slices/authSlice";
import type { RootState } from "../../src/store/store";
import { useTheme } from "../../src/theme/ThemeContext";

export default function SetupProfileScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((s: RootState) => s.auth.user);
  const { colors, isDark } = useTheme();
  const [isUploading, setIsUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    jobTitle: "",
    location: "",
    bioHeadline: "",
    detailedAbout: "",
    contactEmail: "",
    skillsText: "",
    companyName: "",
    industry: "",
  });

  useEffect(() => {
    if (user?.jobTitle || user?.bioHeadline) {
      router.replace("/chats");
    }
  }, [user, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        jobTitle: user.jobTitle || "",
        location: user.location || "",
        bioHeadline: user.bioHeadline || "",
        detailedAbout: user.bio || user.about || "",
        contactEmail: user.contactEmail || "",
        skillsText: Array.isArray(user.skills) ? user.skills.join(", ") : "",
        companyName: user.companyName || "",
        industry: user.industry || "",
      });
    }
  }, [user]);

  const handleImageUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (res.canceled || !res.assets[0]) return;
    const asset = res.assets[0];
    try {
      setIsUploading(true);
      const response = await uploadProfilePicture(asset.uri, asset.fileName || "avatar.jpg", asset.mimeType || "image/jpeg");
      dispatch(updateProfile({ avatar: response.avatar }));
      Toast.show({ type: "success", text1: "Profile photo uploaded!" });
    } catch {
      Toast.show({ type: "error", text1: "Failed to upload image." });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const skills = formData.skillsText
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const response = await axiosInstance.patch("/profile/me", {
        fullName: formData.fullName,
        jobTitle: formData.jobTitle,
        location: formData.location,
        bioHeadline: formData.bioHeadline,
        about: formData.detailedAbout,
        companyName: formData.companyName,
        industry: formData.industry,
        skills,
        profileCompleted: true,
      });
      dispatch(updateProfile({ ...response.data.data.user, profileCompleted: true }));
      Toast.show({ type: "success", text1: "Profile setup complete!" });
      router.replace("/profile");
    } catch {
      Toast.show({ type: "error", text1: "Failed to save profile." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.h1, { color: colors.text }]}>Complete your profile</Text>
      <Pressable style={[styles.imgBtn, { backgroundColor: colors.purple }]} onPress={handleImageUpload} disabled={isUploading}>
        {isUploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.imgBtnT}>Upload photo</Text>}
      </Pressable>

      {(
        [
          ["fullName", "Full name"],
          ["jobTitle", "Job title"],
          ["location", "Location"],
          ["bioHeadline", "Headline"],
          ["detailedAbout", "About"],
          ["contactEmail", "Contact email"],
          ["skillsText", "Skills (comma separated)"],
          ["companyName", "Company name"],
          ["industry", "Industry"],
        ] as const
      ).map(([key, label]) => (
        <View key={key} style={{ marginBottom: 12 }}>
          <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>{label}</Text>
          <TextInput
            value={(formData as any)[key]}
            onChangeText={(t) => setFormData({ ...formData, [key]: t })}
            multiline={key === "detailedAbout"}
            style={[
              styles.input,
              { color: colors.text, borderColor: isDark ? "#4B5563" : "#D1D5DB", backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA" },
            ]}
          />
        </View>
      ))}

      <Pressable style={[styles.submit, { backgroundColor: colors.purple }]} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitT}>Save & Continue</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 24, paddingBottom: 48, maxWidth: 560, width: "100%", alignSelf: "center" },
  h1: { fontSize: 24, fontWeight: "800", marginBottom: 24 },
  imgBtn: { padding: 12, borderRadius: 12, alignItems: "center", marginBottom: 24 },
  imgBtnT: { color: "#fff", fontWeight: "700" },
  lbl: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16, minHeight: 44 },
  submit: { marginTop: 24, padding: 16, borderRadius: 12, alignItems: "center" },
  submitT: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
