/* eslint-disable @typescript-eslint/no-explicit-any */
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import axiosInstance from "../../src/api/axiosInstance";
import { Input } from "../../src/components/ui/Input";
import { setCredentials } from "../../src/store/slices/authSlice";
import { useTheme } from "../../src/theme/ThemeContext";
import { MaterialIcons } from "@expo/vector-icons";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Name is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function EmployerRegisterScreen() {
  const { token: tokenParam } = useLocalSearchParams<{ token?: string }>();
  const token = typeof tokenParam === "string" ? tokenParam : undefined;
  const router = useRouter();
  const dispatch = useDispatch();
  const { colors, isDark } = useTheme();
  const [companyInfo, setCompanyInfo] = useState<{ name: string; email: string } | null>(null);
  const [validating, setValidating] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (!token) {
      router.replace("/employer/request-access");
      return;
    }
    const validate = async () => {
      try {
        const response = await axiosInstance.get(`/employer/validate-token/${token}`);
        setCompanyInfo({
          name: response.data.data.companyName,
          email: response.data.data.companyEmail,
        });
      } catch {
        Toast.show({ type: "error", text1: "Invitation link is invalid or expired." });
        router.replace("/employer/request-access");
      } finally {
        setValidating(false);
      }
    };
    void validate();
  }, [token, router]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const response = await axiosInstance.post("/employer/register", {
        token,
        fullName: data.fullName,
        password: data.password,
      });
      dispatch(setCredentials({
        user: response.data.data.user,
        token: response.data.token,
      }));
      Toast.show({ type: "success", text1: "Registration successful!" });
      router.replace("/employer/setup");
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Registration failed" });
    }
  };

  if (validating) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.root, { backgroundColor: colors.bg }]} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "#374151" : "#F3F4F6" }]}>
        <Text style={[styles.h2, { color: colors.text }]}>Complete Registration</Text>
        <Text style={[styles.sub, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
          Welcome to Rabta, <Text style={{ fontWeight: "700", color: colors.purple }}>{companyInfo?.name}</Text>
        </Text>

        <View style={[styles.emailBox, { backgroundColor: isDark ? "#1f1f1f" : "#F9FAFB" }]}>
          <Text style={[styles.lblSm, { color: "#9CA3AF" }]}>COMPANY EMAIL</Text>
          <Text style={[styles.email, { color: colors.text }]}>{companyInfo?.email}</Text>
        </View>

        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Your Full Name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.fullName?.message} />
          )}
        />

        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Password</Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <View>
              <View style={styles.passWrap}>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  style={[
                    styles.input,
                    { backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA", borderColor: errors.password ? "#EF4444" : isDark ? "#374151" : "#D1D5DB", color: colors.text },
                  ]}
                />
                <Pressable style={styles.eye} onPress={() => setShowPassword(!showPassword)}>
                  <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={22} color="#9CA3AF" />
                </Pressable>
              </View>
              {errors.password ? <Text style={styles.err}>{errors.password.message}</Text> : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Confirm Password" value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry={!showPassword} error={errors.confirmPassword?.message} />
          )}
        />

        <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={handleSubmit(onSubmit)} disabled={isSubmitting}>
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  root: { flexGrow: 1, justifyContent: "center", padding: 16 },
  card: { maxWidth: 400, width: "100%", alignSelf: "center", borderRadius: 24, padding: 40, borderWidth: 1 },
  h2: { fontSize: 28, fontWeight: "900", textAlign: "center", marginBottom: 8 },
  sub: { textAlign: "center", marginBottom: 24 },
  emailBox: { padding: 16, borderRadius: 12, marginBottom: 24 },
  lblSm: { fontSize: 10, fontWeight: "700", letterSpacing: 1, marginBottom: 4 },
  email: { fontWeight: "700" },
  lbl: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  passWrap: { position: "relative" },
  input: { paddingHorizontal: 16, paddingVertical: 12, paddingRight: 48, borderRadius: 8, borderWidth: 1, fontSize: 16 },
  eye: { position: "absolute", right: 12, top: 14 },
  err: { color: "#EF4444", fontSize: 12, marginBottom: 8 },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 16 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
