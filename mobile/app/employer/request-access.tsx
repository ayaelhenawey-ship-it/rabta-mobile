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
import Toast from "react-native-toast-message";
import { z } from "zod";
import axiosInstance from "../../src/api/axiosInstance";
import { Input } from "../../src/components/ui/Input";
import { useTheme } from "../../src/theme/ThemeContext";

const requestSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  companyEmail: z.string().email("Invalid company email"),
  linkedinUrl: z
    .string()
    .optional()
    .refine((val) => !val || val.startsWith("https://www.linkedin.com/company/"), {
      message: "Must be a valid LinkedIn company URL",
    }),
  contactPersonName: z.string().min(2, "Contact name is required"),
  industry: z.string().min(1, "Please select an industry"),
  companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "500+"]),
  website: z.string().url().optional().or(z.literal("")),
  message: z.string().optional(),
});

type RequestFormData = z.infer<typeof requestSchema>;

const industries = ["", "Technology", "Design", "Marketing", "Finance", "Healthcare", "Other"];
const sizes = ["1-10", "11-50", "51-200", "201-500", "500+"] as const;

export default function RequestAccessScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      companyName: "",
      companyEmail: "",
      linkedinUrl: "",
      contactPersonName: "",
      industry: "Technology",
      companySize: "1-10",
      website: "",
      message: "",
    },
  });

  const onSubmit = async (data: RequestFormData) => {
    try {
      setLoading(true);
      await axiosInstance.post("/employer/request", data);
      setSubmitted(true);
      Toast.show({ type: "success", text1: "Request submitted successfully!" });
    } catch (error: any) {
      Toast.show({ type: "error", text1: error.response?.data?.message || "Failed to submit request" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg, padding: 24 }]}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: isDark ? "#374151" : "#F3F4F6" }]}>
          <View style={[styles.ok, { backgroundColor: isDark ? "rgba(34,197,94,0.2)" : "#DCFCE7" }]}>
            <MaterialIcons name="check-circle" size={48} color="#16A34A" />
          </View>
          <Text style={[styles.h2, { color: colors.text }]}>Request Sent!</Text>
          <Text style={[styles.p, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
            We&apos;ve received your partnership request. Our team will review your application within 2-3 business days.
          </Text>
          <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={() => router.replace("/login")}>
            <Text style={styles.btnText}>Back to Login</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={[styles.hero, { color: colors.purple }]}>Partner with Rabta</Text>
      <Text style={[styles.heroSub, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
        Join our network of elite companies and hire top talent
      </Text>

      <View style={[styles.form, { backgroundColor: colors.surface, borderColor: isDark ? "#374151" : "#F3F4F6" }]}>
        <Controller
          control={control}
          name="companyName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Company Name" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="e.g. TechVortex" error={errors.companyName?.message} />
          )}
        />
        <Controller
          control={control}
          name="companyEmail"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Official Company Email" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="name@company.com" keyboardType="email-address" autoCapitalize="none" error={errors.companyEmail?.message} />
          )}
        />
        <Controller
          control={control}
          name="linkedinUrl"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="LinkedIn Company Page (Recommended)" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="https://linkedin.com/company/..." error={errors.linkedinUrl?.message} />
          )}
        />
        <Controller
          control={control}
          name="contactPersonName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Contact Person Name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.contactPersonName?.message} />
          )}
        />

        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Industry</Text>
        <Controller
          control={control}
          name="industry"
          render={({ field: { onChange, value } }) => (
            <View style={[styles.pickerRow, { borderColor: isDark ? "#374151" : "#E5E7EB", backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA" }]}>
              {industries.filter(Boolean).map((ind) => (
                <Pressable key={ind} onPress={() => onChange(ind)} style={[styles.chip, value === ind && { backgroundColor: colors.purple10 }]}>
                  <Text style={{ color: colors.text, fontSize: 13 }}>{ind}</Text>
                </Pressable>
              ))}
            </View>
          )}
        />
        {errors.industry ? <Text style={styles.err}>{errors.industry.message}</Text> : null}

        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151", marginTop: 8 }]}>Company Size</Text>
        <Controller
          control={control}
          name="companySize"
          render={({ field: { onChange, value } }) => (
            <View style={styles.sizeRow}>
              {sizes.map((size) => (
                <Pressable
                  key={size}
                  onPress={() => onChange(size)}
                  style={[
                    styles.sizeBtn,
                    { borderColor: isDark ? "#374151" : "#F3F4F6" },
                    value === size && { backgroundColor: colors.purple, borderColor: colors.purple },
                  ]}
                >
                  <Text style={[styles.sizeText, value === size && { color: "#fff" }]}>{size}</Text>
                </Pressable>
              ))}
            </View>
          )}
        />

        <Controller
          control={control}
          name="website"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Company Website (Optional)" value={value} onChangeText={onChange} onBlur={onBlur} placeholder="https://..." error={errors.website?.message} />
          )}
        />

        <Text style={[styles.lbl, { color: isDark ? "#D1D5DB" : "#374151" }]}>Why do you want to join Rabta? (Optional)</Text>
        <Controller
          control={control}
          name="message"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              placeholder="Tell us about your hiring needs..."
              placeholderTextColor="#9CA3AF"
              style={[
                styles.area,
                { backgroundColor: isDark ? "#1f1f1f" : "#FAFAFA", borderColor: isDark ? "#374151" : "#F3F4F6", color: colors.text },
              ]}
            />
          )}
        />

        <Pressable style={[styles.btn, { backgroundColor: colors.purple }]} onPress={handleSubmit(onSubmit)} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Submit Request</Text>}
        </Pressable>
      </View>

      <Text style={[styles.footer, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
        Already have an account?{" "}
        <Text style={{ color: colors.purple, fontWeight: "700" }} onPress={() => router.replace("/login")}>
          Log In
        </Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 48 },
  centered: { flex: 1, justifyContent: "center" },
  card: { borderRadius: 24, padding: 40, borderWidth: 1, maxWidth: 400, width: "100%", alignSelf: "center", alignItems: "center" },
  ok: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  h2: { fontSize: 28, fontWeight: "900", marginBottom: 16 },
  p: { textAlign: "center", marginBottom: 32, lineHeight: 22 },
  hero: { fontSize: 32, fontWeight: "900", textAlign: "center", marginBottom: 12 },
  heroSub: { textAlign: "center", marginBottom: 32 },
  form: { borderRadius: 24, padding: 24, borderWidth: 1 },
  lbl: { fontSize: 14, fontWeight: "700", marginBottom: 8, opacity: 0.8 },
  pickerRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 8, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  err: { color: "#EF4444", fontSize: 12, marginBottom: 8 },
  sizeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  sizeBtn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1 },
  sizeText: { fontSize: 13, fontWeight: "700", color: "#374151" },
  area: { minHeight: 120, borderRadius: 12, borderWidth: 1, padding: 16, textAlignVertical: "top", marginBottom: 16 },
  btn: { paddingVertical: 16, borderRadius: 16, alignItems: "center", marginTop: 8 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  footer: { textAlign: "center", marginTop: 32, fontSize: 14 },
});
