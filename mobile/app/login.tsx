/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { MaterialIcons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../src/store/store";
import { Controller, useForm } from "react-hook-form";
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
import Constants from "expo-constants";
import { z } from "zod";
import { loginUser } from "../src/api/auth";
import { getApiErrorMessage } from "../src/api/getApiErrorMessage";
import { Input } from "../src/components/ui/Input";
import { setCredentials } from "../src/store/slices/authSlice";
import { useTheme } from "../src/theme/ThemeContext";

const loginSchema = z.object({
  email: z.string().min(1, "Email or phone is required").email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

const getApiBase = () =>
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  "http://localhost:5000/api/v1";

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);
  const authUser = useSelector((s: RootState) => s.auth.user);
  const { colors, isDark } = useTheme();
  const [apiError, setApiError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url?.includes("error=not_registered")) {
        setApiError("This account is not registered. Please create an account first.");
      }
    });
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!authUser?.jobTitle && !authUser?.bioHeadline) {
      router.replace("/setup-profile");
    } else {
      router.replace("/chats");
    }
  }, [isAuthenticated, authUser, router]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleGoogleLogin = () => {
    const baseURL = getApiBase();
    void Linking.openURL(`${baseURL}/auth/google`);
  };

  const onSubmit = async (data: LoginFormInputs) => {
    setApiError(null);
    try {
      const responseData = await loginUser({ email: data.email, password: data.password });
      dispatch(setCredentials({ user: responseData.user, token: responseData.token }));
      Toast.show({ type: "success", text1: "Successfully logged in!" });
      if (responseData.user.role === "employer" && responseData.profileComplete) {
        router.replace("/employer-dashboard");
      } else if (!responseData.profileComplete) {
        router.replace("/setup-profile");
      } else {
        router.replace("/freelancer-dashboard");
      }
    } catch (error: unknown) {
      const errorMessage = getApiErrorMessage(error, "Login failed. Please check your credentials.");
      setApiError(errorMessage);
      Toast.show({ type: "error", text1: errorMessage });
    }
  };

  const headerBg = isDark ? "#262626" : "#FFFFFF";
  const cardBg = isDark ? "#262626" : "#FFFFFF";

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: headerBg, borderBottomColor: isDark ? "#374151" : "#F3F4F6" }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <MaterialIcons name="arrow-back" size={24} color={colors.purple} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Log In</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? "#374151" : "#F3F4F6" }]}>
          <View style={styles.centerBlock}>
            <Text style={[styles.h2, { color: colors.text }]}>Welcome Back</Text>
            <Text style={[styles.sub, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
              Enter your credentials to continue
            </Text>
          </View>

          {apiError ? (
            <View style={[styles.banner, { backgroundColor: isDark ? "rgba(127,29,29,0.3)" : "#FEF2F2", borderColor: isDark ? "#7F1D1D" : "#FECACA" }]}>
              <Text style={[styles.bannerText, { color: isDark ? "#FCA5A5" : "#DC2626" }]}>{apiError}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="Enter your email" autoCapitalize="none" keyboardType="email-address" error={errors.email?.message} />
            )}
          />

          <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.passWrap}>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                  style={[
                    styles.passInput,
                    {
                      backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA",
                      borderColor: errors.password ? "#EF4444" : isDark ? "#4B5563" : "#D1D5DB",
                      color: colors.text,
                    },
                  ]}
                />
                <Pressable style={styles.eye} onPress={() => setShowPassword(!showPassword)}>
                  <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={22} color="#9CA3AF" />
                </Pressable>
              </View>
            )}
          />
          {errors.password ? <Text style={styles.errSmall}>{errors.password.message}</Text> : null}

          <Pressable onPress={() => router.push("/forgot-password")} style={styles.forgotRow}>
            <Text style={[styles.forgot, { color: colors.purple }]}>Forgot Password?</Text>
          </Pressable>

          <Pressable
            style={[styles.primaryBtn, { backgroundColor: colors.purple }]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Log In</Text>}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={[styles.line, { backgroundColor: isDark ? "#374151" : "#E5E7EB" }]} />
            <Text style={[styles.dividerMid, { backgroundColor: cardBg, color: isDark ? "#9CA3AF" : "#6B7280" }]}>
              Or continue with
            </Text>
            <View style={[styles.line, { backgroundColor: isDark ? "#374151" : "#E5E7EB" }]} />
          </View>

          <Pressable
            style={[
              styles.googleBtn,
              { backgroundColor: isDark ? "#1f1f1f" : "#FFFFFF", borderColor: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6" },
            ]}
            onPress={handleGoogleLogin}
          >
            <Text style={[styles.googleBtnText, { color: colors.text }]}>Login with Google</Text>
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280" }}>Don&apos;t have an account? </Text>
            <Pressable onPress={() => router.push("/signup")}>
              <Text style={[styles.link, { color: colors.purple }]}>Sign Up</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    elevation: 2,
  },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  scroll: { paddingHorizontal: 16, paddingVertical: 48, alignItems: "center" },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  centerBlock: { alignItems: "center", marginBottom: 32 },
  h2: { fontSize: 24, fontWeight: "700", marginBottom: 8 },
  sub: { fontSize: 14 },
  banner: { padding: 12, borderRadius: 8, borderWidth: 1, marginBottom: 16 },
  bannerText: { fontSize: 14, fontWeight: "600", textAlign: "center" },
  lbl: { fontSize: 14, fontWeight: "500", marginBottom: 8 },
  passWrap: { position: "relative", marginBottom: 8 },
  passInput: { paddingHorizontal: 16, paddingVertical: 12, paddingRight: 48, borderRadius: 8, borderWidth: 1, fontSize: 16 },
  eye: { position: "absolute", right: 12, top: 14 },
  errSmall: { fontSize: 12, color: "#EF4444", marginBottom: 8 },
  forgotRow: { alignSelf: "flex-end", marginBottom: 24 },
  forgot: { fontSize: 14, fontWeight: "600" },
  primaryBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  dividerRow: { flexDirection: "row", alignItems: "center", marginVertical: 24 },
  line: { flex: 1, height: 1 },
  dividerMid: { paddingHorizontal: 16, fontSize: 14, fontWeight: "600" },
  googleBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
  },
  googleBtnText: { fontWeight: "700", fontSize: 16 },
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  link: { fontWeight: "700" },
});
