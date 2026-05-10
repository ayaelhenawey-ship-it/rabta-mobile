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
import axiosInstance from "../src/api/axiosInstance";
import { useTheme } from "../src/theme/ThemeContext";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      Toast.show({ type: "error", text1: "Please enter your email address" });
      return;
    }
    try {
      setIsLoading(true);
      await axiosInstance.post("/auth/forgot-password", { email });
      setIsSent(true);
      Toast.show({ type: "success", text1: "Reset link sent!" });
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to send reset link" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.root, { backgroundColor: isDark ? "#121212" : "#FAFAFA" }]} keyboardShouldPersistTaps="handled">
      <View style={styles.inner}>
        <View style={[styles.iconBox, { backgroundColor: colors.purple }]}>
          <MaterialIcons name="lock-reset" size={28} color="#fff" style={{ transform: [{ rotate: "-12deg" }] }} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Reset your password</Text>
        <Text style={[styles.sub, { color: isDark ? "#9CA3AF" : "#4B5563" }]}>
          Or{" "}
          <Text style={{ color: colors.purple, fontWeight: "600" }} onPress={() => router.replace("/login")}>
            return to login
          </Text>
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF", borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        {isSent ? (
          <View style={styles.sent}>
            <View style={[styles.okCircle, { backgroundColor: isDark ? "rgba(34,197,94,0.2)" : "#DCFCE7" }]}>
              <MaterialIcons name="mark-email-read" size={28} color="#16A34A" />
            </View>
            <Text style={[styles.sentTitle, { color: colors.text }]}>Check your email</Text>
            <Text style={[styles.sentP, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
              If an account exists for <Text style={{ fontWeight: "700", color: colors.text }}>{email}</Text>, a reset link has been sent to your email.
            </Text>
            <Pressable onPress={() => setIsSent(false)}>
              <Text style={{ color: colors.purple, fontWeight: "700", fontSize: 14 }}>Try another email</Text>
            </Pressable>
          </View>
        ) : (
          <View>
            <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Email address</Text>
            <View style={styles.inputRow}>
              <MaterialIcons name="email" size={20} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                style={[
                  styles.input,
                  { backgroundColor: isDark ? "#262626" : "#FFFFFF", borderColor: isDark ? "#374151" : "#D1D5DB", color: colors.text },
                ]}
              />
            </View>
            <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={handleSubmit} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Send Reset Link</Text>
              )}
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, justifyContent: "center", padding: 24 },
  inner: { alignItems: "center", marginBottom: 32 },
  iconBox: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 24, transform: [{ rotate: "12deg" }] },
  title: { fontSize: 28, fontWeight: "800", textAlign: "center" },
  sub: { marginTop: 8, textAlign: "center", fontSize: 14 },
  card: { maxWidth: 400, width: "100%", alignSelf: "center", padding: 32, borderRadius: 16, borderWidth: 1 },
  lbl: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  inputRow: { position: "relative" },
  inputIcon: { position: "absolute", left: 12, top: 14, zIndex: 1 },
  input: { paddingLeft: 40, paddingVertical: 12, borderRadius: 12, borderWidth: 1, fontSize: 14 },
  btn: { marginTop: 24, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  sent: { alignItems: "center" },
  okCircle: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  sentTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
  sentP: { fontSize: 14, textAlign: "center", marginBottom: 24, lineHeight: 20 },
});
