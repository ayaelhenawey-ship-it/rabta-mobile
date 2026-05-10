/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { AiAssistant } from "../../src/components/shared/AiAssistant";
import type { RootState } from "../../src/store/store";
import { useTheme } from "../../src/theme/ThemeContext";

function FreelancerProfileBody({ user, colors, isDark, router }: any) {
  const getInitials = (name: string) => {
    if (!name) return "??";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.scroll}>
      <View style={styles.cols}>
        <View style={[styles.leftCol, { flex: 1 }]}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
            <View style={[styles.bigAvatar, { backgroundColor: colors.purple }]}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
              ) : (
                <Text style={styles.bigAvatarText}>{getInitials(user?.fullName || "")}</Text>
              )}
            </View>
            <Text style={[styles.pName, { color: colors.text }]}>{user?.fullName || "User Name"}</Text>
            <Text style={[styles.pTitle, { color: colors.purple }]}>{user?.jobTitle || "Front-End Engineer"}</Text>
            <View style={styles.socialRow}>
              {(user?.links || []).map((link: any, index: number) => (
                <Pressable
                  key={index}
                  onPress={() => link.url && Linking.openURL(link.url)}
                  style={[styles.socialBtn, { borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6", backgroundColor: isDark ? "#171717" : "#F9FAFB" }]}
                >
                  <MaterialIcons name="link" size={18} color="#6B7280" />
                </Pressable>
              ))}
            </View>
            <Pressable style={[styles.btnPrimary, { backgroundColor: colors.purple }]} onPress={() => router.push("/edit-profile")}>
              <MaterialIcons name="edit" size={18} color="#fff" />
              <Text style={styles.btnPrimaryText}>Edit Profile</Text>
            </Pressable>
            <Pressable
              style={[styles.btnOutline, { borderColor: colors.purple }]}
              onPress={() => router.push("/freelancer-dashboard")}
            >
              <MaterialIcons name="dashboard" size={18} color={colors.purple} />
              <Text style={[styles.btnOutlineText, { color: colors.purple }]}>My Dashboard</Text>
            </Pressable>
            {user?.role === "admin" && (
              <Pressable style={[styles.btnOutline, { borderColor: colors.purple }]} onPress={() => router.push("/admin/overview")}>
                <MaterialIcons name="admin-panel-settings" size={18} color={colors.purple} />
                <Text style={[styles.btnOutlineText, { color: colors.purple }]}>Admin Dashboard</Text>
              </Pressable>
            )}
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
            <Text style={[styles.secTitle, { color: colors.text }]}>Technical Skills</Text>
            <View style={styles.skills}>
              {(user?.skills || []).map((skill: string, index: number) => (
                <View key={index} style={[styles.skill, { backgroundColor: colors.purpleSoft }]}>
                  <Text style={{ color: colors.purple, fontSize: 12, fontWeight: "700" }}>{skill}</Text>
                </View>
              ))}
              {(!user?.skills || user.skills.length === 0) && (
                <Text style={{ color: colors.textMuted, fontSize: 12, fontStyle: "italic" }}>No skills listed</Text>
              )}
            </View>
          </View>
        </View>

        <View style={{ flex: 2, gap: 32 }}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
            <Text style={[styles.secTitle, { color: colors.text }]}>About Me</Text>
            <View style={[styles.underline, { backgroundColor: colors.purple }]} />
            <Text style={[styles.bio, { color: colors.text }]}>
              {user?.bio ||
                user?.about ||
                "I am a dedicated Front-End Engineer focused on clean code and user-centric design..."}
            </Text>
          </View>

          <View>
            <Text style={[styles.secTitle, { color: colors.text, paddingHorizontal: 8 }]}>Featured Projects</Text>
            <View style={[styles.underline, { backgroundColor: colors.purple, marginLeft: 8, marginBottom: 24 }]} />
            {(user?.projects || []).length > 0 ? (
              (user?.projects || []).map((project: any, index: number) => (
                <View
                  key={index}
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6", marginBottom: 16 },
                  ]}
                >
                  <Text style={[styles.projTitle, { color: colors.text }]}>{project.title}</Text>
                  <Text style={[styles.projDesc, { color: isDark ? "#9CA3AF" : "#4B5563" }]}>{project.description}</Text>
                  <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
                    {project.viewLink ? (
                      <Pressable style={[styles.btnPrimary, { backgroundColor: colors.purple, paddingVertical: 8 }]} onPress={() => Linking.openURL(project.viewLink)}>
                        <Text style={styles.btnPrimaryText}>View Project</Text>
                      </Pressable>
                    ) : null}
                    {project.githubLink ? (
                      <Pressable style={[styles.btnOutline, { borderColor: colors.purple, paddingVertical: 8 }]} onPress={() => Linking.openURL(project.githubLink)}>
                        <Text style={[styles.btnOutlineText, { color: colors.purple }]}>GitHub</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              ))
            ) : (
              <Text style={{ textAlign: "center", color: colors.textMuted, fontStyle: "italic", paddingVertical: 40 }}>No projects added yet.</Text>
            )}
          </View>
        </View>
      </View>

      <View style={{ alignItems: "flex-end", paddingVertical: 24 }}>
        <AiAssistant />
      </View>
    </ScrollView>
  );
}

function EmployerProfileBody({ user, colors, isDark, router }: any) {
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
      <View style={[styles.coverCard, { backgroundColor: colors.surface, borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        <LinearGradient colors={["#7C3AED", "#8B5CF6"]} style={styles.cover} />
        <View style={styles.coverInner}>
          <View style={[styles.empAvatarWrap, { borderColor: isDark ? "#262626" : "#fff", backgroundColor: isDark ? "#171717" : "#fff" }]}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={{ width: "100%", height: "100%", borderRadius: 16 }} contentFit="cover" />
            ) : (
              <Text style={{ fontSize: 36, fontWeight: "900", color: colors.purple }}>{user?.fullName?.charAt(0)}</Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.empName, { color: colors.text }]}>{user?.fullName || "Company Name"}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <MaterialIcons name="verified" size={18} color={colors.purple} />
              <Text style={{ color: colors.purple, fontWeight: "700" }}>Official Partner</Text>
            </View>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
          <Pressable style={[styles.btnPrimary, { backgroundColor: colors.purple }]} onPress={() => router.push("/employer-dashboard")}>
            <MaterialIcons name="dashboard" size={18} color="#fff" />
            <Text style={styles.btnPrimaryText}>Go to Dashboard</Text>
          </Pressable>
          <Pressable style={[styles.btnOutline, { borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6", backgroundColor: isDark ? "#171717" : "#fff" }]} onPress={() => router.push("/edit-profile")}>
            <MaterialIcons name="edit" size={18} color={colors.text} />
            <Text style={[styles.btnOutlineText, { color: colors.text }]}>Edit Company</Text>
          </Pressable>
        </View>

        <View style={[styles.empSection, { borderTopColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
          <Text style={[styles.secTitle, { color: colors.text }]}>About Company</Text>
          <Text style={{ color: isDark ? "#9CA3AF" : "#4B5563", lineHeight: 24, fontSize: 16 }}>
            {user?.bio || user?.about || "No description provided yet. Add information about your company mission and culture."}
          </Text>
        </View>
        <View style={styles.empMeta}>
          <MaterialIcons name="location-on" size={20} color={colors.purple} />
          <Text style={{ fontWeight: "700", color: colors.text }}>{user?.location || "Not specified"}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

export default function ProfileScreen() {
  const user = useSelector((s: RootState) => s.auth.user);
  const router = useRouter();
  const { colors, isDark } = useTheme();

  if (user?.role === "employer") {
    return <EmployerProfileBody user={user} colors={colors} isDark={isDark} router={router} />;
  }
  return <FreelancerProfileBody user={user} colors={colors} isDark={isDark} router={router} />;
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 48 },
  cols: { gap: 32 },
  leftCol: { gap: 24 },
  card: { borderRadius: 12, padding: 32, borderWidth: 1, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  bigAvatar: { width: 128, height: 128, borderRadius: 64, overflow: "hidden", alignItems: "center", justifyContent: "center", marginBottom: 24 },
  bigAvatarText: { color: "#fff", fontSize: 40, fontWeight: "900" },
  pName: { fontSize: 24, fontWeight: "800", marginBottom: 4 },
  pTitle: { fontSize: 16, fontWeight: "600", marginBottom: 24 },
  socialRow: { flexDirection: "row", gap: 16, marginBottom: 24 },
  socialBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  btnPrimary: { flexDirection: "row", alignItems: "center", gap: 8, width: "100%", justifyContent: "center", paddingVertical: 12, borderRadius: 12, marginBottom: 12 },
  btnPrimaryText: { color: "#fff", fontWeight: "700" },
  btnOutline: { flexDirection: "row", alignItems: "center", gap: 8, width: "100%", justifyContent: "center", paddingVertical: 12, borderRadius: 12, borderWidth: 2, marginBottom: 12 },
  btnOutlineText: { fontWeight: "700" },
  secTitle: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  underline: { width: 48, height: 4, borderRadius: 2, marginBottom: 24 },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: 8, width: "100%" },
  skill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  bio: { lineHeight: 24 },
  projTitle: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  projDesc: { fontSize: 14, lineHeight: 22 },
  coverCard: { borderRadius: 24, borderWidth: 1, overflow: "hidden", marginBottom: 16 },
  cover: { height: 120, opacity: 0.9 },
  coverInner: { flexDirection: "row", paddingHorizontal: 24, marginTop: -48, gap: 16, alignItems: "flex-end" },
  empAvatarWrap: { width: 128, height: 128, borderRadius: 24, borderWidth: 4, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  empName: { fontSize: 28, fontWeight: "900" },
  empSection: { padding: 24, borderTopWidth: 1, marginTop: 24 },
  empMeta: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingBottom: 24 },
});
