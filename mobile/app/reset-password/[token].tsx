/* eslint-disable @typescript-eslint/no-explicit-any */
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";
import axiosInstance from "../../src/api/axiosInstance";
import { logout } from "../../src/store/slices/authSlice";
import { useTheme } from "../../src/theme/ThemeContext";

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const dispatch = useDispatch();
  const { colors, isDark } = useTheme();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(logout());
  }, [dispatch]);

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      Toast.show({ type: "error", text1: "Passwords do not match" });
      return;
    }
    if (password.length < 8) {
      Toast.show({ type: "error", text1: "Password must be at least 8 characters long" });
      return;
    }
    try {
      setIsLoading(true);
      const res = await axiosInstance.post(`/auth/reset-password/${token}`, { password });
      Toast.show({ type: "success", text1: res.data.message || "Password updated successfully!" });
      router.replace("/login");
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to reset password. The token may be expired." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.root, { backgroundColor: isDark ? "#121212" : "#FAFAFA" }]} keyboardShouldPersistTaps="handled">
      <View style={styles.inner}>
        <View style={[styles.iconBox, { backgroundColor: colors.purple }]}>
          <MaterialIcons name="password" size={28} color="#fff" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Create new password</Text>
        <Text style={[styles.sub, { color: isDark ? "#9CA3AF" : "#4B5563" }]}>
          Your new password must be different from previous used passwords.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF", borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" }]}>
        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>New Password</Text>
        <View style={styles.inputRow}>
          <MaterialIcons name="lock" size={20} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="••••••••"
            placeholderTextColor="#9CA3AF"
            style={[
              styles.input,
              { backgroundColor: isDark ? "#262626" : "#FFFFFF", borderColor: isDark ? "#374151" : "#D1D5DB", color: colors.text, paddingRight: 44 },
            ]}
          />
          <Pressable style={styles.eye} onPress={() => setShowPassword(!showPassword)}>
            <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={20} color="#9CA3AF" />
          </Pressable>
        </View>

        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151", marginTop: 16 }]}>Confirm New Password</Text>
        <View style={styles.inputRow}>
          <MaterialIcons name="lock-clock" size={20} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            placeholder="••••••••"
            placeholderTextColor="#9CA3AF"
            style={[
              styles.input,
              { backgroundColor: isDark ? "#262626" : "#FFFFFF", borderColor: isDark ? "#374151" : "#D1D5DB", color: colors.text },
            ]}
          />
        </View>

        <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={handleSubmit} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Reset Password</Text>}
        </Pressable>

        <Pressable style={styles.back} onPress={() => router.replace("/login")}>
          <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280", fontSize: 14, fontWeight: "500" }}>Back to Login</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, justifyContent: "center", padding: 24 },
  inner: { alignItems: "center", marginBottom: 32 },
  iconBox: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "800", textAlign: "center" },
  sub: { marginTop: 8, textAlign: "center", fontSize: 14, paddingHorizontal: 16 },
  card: { maxWidth: 400, width: "100%", alignSelf: "center", padding: 32, borderRadius: 16, borderWidth: 1 },
  lbl: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  inputRow: { position: "relative" },
  inputIcon: { position: "absolute", left: 12, top: 14, zIndex: 1 },
  eye: { position: "absolute", right: 12, top: 14 },
  input: { paddingLeft: 40, paddingVertical: 12, borderRadius: 12, borderWidth: 1, fontSize: 14 },
  btn: { marginTop: 24, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  back: { marginTop: 16, alignItems: "center" },
});
