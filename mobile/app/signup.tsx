/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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
import { z } from "zod";
import { registerUser } from "../src/api/auth";
import { getApiErrorMessage } from "../src/api/getApiErrorMessage";
import { Input } from "../src/components/ui/Input";
import { setCredentials } from "../src/store/slices/authSlice";
import { useTheme } from "../src/theme/ThemeContext";

const signupSchema = z
  .object({
    fullname: z.string().min(3, "Full name must be at least 3 characters"),
    email: z.string().min(1, "Email is required").email("Invalid email format"),
    phone: z.string().min(1, "Phone number is required").regex(/^01[0125][0-9]{8}$/, "Invalid Egyptian phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z.enum(["freelancer", "employer"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupFormInputs = z.infer<typeof signupSchema>;

export default function SignupScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { colors, isDark } = useTheme();
  const [apiError, setApiError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: "freelancer", fullname: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: SignupFormInputs) => {
    setApiError(null);
    try {
      const responseData = await registerUser({
        fullName: data.fullname,
        email: data.email,
        phoneNumber: data.phone,
        password: data.password,
        role: data.role,
      });
      dispatch(setCredentials({ user: responseData.user, token: responseData.token }));
      Toast.show({ type: "success", text1: "Account created! Let's set up your profile." });
      router.replace("/setup-profile");
    } catch (error: unknown) {
      const errorMessage = getApiErrorMessage(error, "Registration failed. Please try again.");
      setApiError(errorMessage);
      Toast.show({ type: "error", text1: errorMessage });
    }
  };

  const headerBg = isDark ? "#262626" : "#FFFFFF";
  const cardBg = isDark ? "#262626" : "#FFFFFF";

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: headerBg, borderBottomColor: isDark ? "#374151" : "#F3F4F6" }]}>
        <Pressable onPress={() => router.replace("/login")} hitSlop={12}>
          <MaterialIcons name="arrow-back" size={24} color={colors.purple} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Sign Up</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? "#374151" : "#F3F4F6" }]}>
          <View style={styles.centerBlock}>
            <Text style={[styles.h2, { color: colors.text }]}>Create Account</Text>
            <Text style={[styles.sub, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>Join the Rabta community</Text>
          </View>

          {apiError ? (
            <View style={[styles.banner, { backgroundColor: isDark ? "rgba(127,29,29,0.3)" : "#FEF2F2", borderColor: isDark ? "#7F1D1D" : "#FECACA" }]}>
              <Text style={[styles.bannerText, { color: isDark ? "#FCA5A5" : "#DC2626" }]}>{apiError}</Text>
            </View>
          ) : null}

          <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Register as:</Text>
          <Controller
            control={control}
            name="role"
            render={({ field: { onChange, value } }) => (
              <View style={[styles.select, { borderColor: isDark ? "#374151" : "#E5E7EB", backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA" }]}>
                <Pressable onPress={() => onChange("freelancer")} style={[styles.selectOpt, value === "freelancer" && { backgroundColor: colors.purple10 }]}>
                  <Text style={{ color: colors.text, fontWeight: "600" }}>Freelancer</Text>
                </Pressable>
                <Pressable onPress={() => onChange("employer")} style={[styles.selectOpt, value === "employer" && { backgroundColor: colors.purple10 }]}>
                  <Text style={{ color: colors.text, fontWeight: "600" }}>Employer / Company</Text>
                </Pressable>
              </View>
            )}
          />

          <Controller
            control={control}
            name="fullname"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Full Name" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="Enter your full name" error={errors.fullname?.message} />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="example@mail.com" keyboardType="email-address" autoCapitalize="none" error={errors.email?.message} />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Phone Number" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="01xxxxxxxxx" keyboardType="phone-pad" error={errors.phone?.message} />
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
                  placeholder="Min. 8 characters"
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

          <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Confirm Password</Text>
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.passWrap}>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showConfirmPassword}
                  placeholder="Confirm your password"
                  placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                  style={[
                    styles.passInput,
                    {
                      backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA",
                      borderColor: errors.confirmPassword ? "#EF4444" : isDark ? "#4B5563" : "#D1D5DB",
                      color: colors.text,
                    },
                  ]}
                />
                <Pressable style={styles.eye} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <MaterialIcons name={showConfirmPassword ? "visibility-off" : "visibility"} size={22} color="#9CA3AF" />
                </Pressable>
              </View>
            )}
          />
          {errors.confirmPassword ? <Text style={styles.errSmall}>{errors.confirmPassword.message}</Text> : null}

          <Pressable style={[styles.primaryBtn, { backgroundColor: colors.purple }]} onPress={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Sign Up</Text>}
          </Pressable>

          <View style={[styles.footerRow, { borderTopColor: isDark ? "#374151" : "#F3F4F6" }]}>
            <Text style={{ color: isDark ? "#9CA3AF" : "#6B7280" }}>Already have an account? </Text>
            <Pressable onPress={() => router.replace("/login")}>
              <Text style={[styles.link, { color: colors.purple }]}>Log In</Text>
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
  },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  scroll: { paddingHorizontal: 16, paddingVertical: 32, alignItems: "center", paddingBottom: 48 },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    elevation: 4,
  },
  centerBlock: { alignItems: "center", marginBottom: 32 },
  h2: { fontSize: 24, fontWeight: "700", marginBottom: 8 },
  sub: { fontSize: 14 },
  banner: { padding: 12, borderRadius: 8, borderWidth: 1, marginBottom: 16 },
  bannerText: { fontSize: 14, fontWeight: "600", textAlign: "center" },
  lbl: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  select: { flexDirection: "row", borderRadius: 8, borderWidth: 1, marginBottom: 16, overflow: "hidden" },
  selectOpt: { flex: 1, paddingVertical: 12, alignItems: "center" },
  passWrap: { position: "relative", marginBottom: 4 },
  passInput: { paddingHorizontal: 16, paddingVertical: 12, paddingRight: 48, borderRadius: 8, borderWidth: 1, fontSize: 16 },
  eye: { position: "absolute", right: 12, top: 14 },
  errSmall: { fontSize: 12, color: "#EF4444", marginBottom: 12 },
  primaryBtn: { width: "100%", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 16 },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 32, paddingTop: 24, borderTopWidth: 1 },
  link: { fontWeight: "700" },
});
