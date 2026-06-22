import React, { useState } from "react";
import { Alert, ScrollView, Text, View, StyleSheet } from "react-native";
import { GradientHeader } from "../../components/GradientHeader";
import { Screen } from "../../components/Screen";
import { AppButton } from "../../components/AppButton";
import { ProductionChecklistCard } from "../../components/ProductionChecklistCard";
import { StatCard } from "../../components/StatCard";
import { colors, spacing } from "../../constants/theme";
import { phaseSevenApi } from "../../services/phaseSeven";

export function ProductionReadyScreen() {
  const [status, setStatus] = useState("Ready to verify Phase 7 modules");

  const verify = async () => {
    try {
      const data = await phaseSevenApi.readiness();
      setStatus(data.readiness.finalStage);
      Alert.alert("Production readiness", data.readiness.finalStage);
    } catch (error) {
      setStatus("Backend not connected yet. Connect API URL and MongoDB, then test again.");
    }
  };

  const uploadDemo = async () => {
    try {
      await phaseSevenApi.registerDemoUpload();
      Alert.alert("Upload metadata saved", "Demo proof upload record created.");
    } catch (_error) {
      Alert.alert("Upload test", "Connect backend token first, then test upload metadata.");
    }
  };

  return (
    <Screen>
      <GradientHeader title="Final Complete Pack" subtitle="Security, deployment, storage, chat, audit and viva-ready testing" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          <StatCard icon="rocket-outline" label="Stage" value="Phase 7" />
          <StatCard icon="shield-checkmark-outline" label="Status" value="Complete" />
        </View>
        <Text style={styles.status}>{status}</Text>
        <ProductionChecklistCard title="Production Additions" items={["Refresh token auth", "Password reset OTP", "Rate limiting", "Audit logs", "Error logs", "Cloud storage ready", "Booking chat", "Postman collection"]} />
        <ProductionChecklistCard title="Deployment Pack" items={["MongoDB Atlas guide", "Render/Railway backend", "Vercel website", "Expo APK guide", "Docker compose", "GitHub Actions CI"]} />
        <ProductionChecklistCard title="No More Add Stage" items={["Worker full flow", "Work Giver full flow", "Admin fraud/review flow", "Website + docs + testing", "Demo script ready"]} />
        <AppButton title="Verify Backend Readiness" onPress={verify} />
        <AppButton title="Test Demo Upload Metadata" variant="secondary" onPress={uploadDemo} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 120 },
  grid: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  status: { backgroundColor: "#EEF6FF", color: colors.primaryDark, fontWeight: "900", padding: spacing.md, borderRadius: 16, marginBottom: spacing.md }
});
