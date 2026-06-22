import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";

export function FraudRiskCard({ score = 5, level = "LOW", reasons = ["No major fraud signal detected."] }: { score?: number; level?: "LOW" | "MEDIUM" | "HIGH"; reasons?: string[] }) {
  const color = level === "HIGH" ? colors.danger : level === "MEDIUM" ? colors.warning : colors.secondary;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Ionicons name="analytics-outline" size={26} color={color} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>AI Fraud Detection</Text>
          <Text style={[styles.score, { color }]}>Risk: {level} • {score}/100</Text>
        </View>
      </View>
      {reasons.slice(0, 3).map((reason, index) => <Text key={index} style={styles.reason}>• {reason}</Text>)}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  score: { fontWeight: "900", marginTop: 3 },
  reason: { color: colors.muted, fontWeight: "700", lineHeight: 20, marginTop: 3 }
});
