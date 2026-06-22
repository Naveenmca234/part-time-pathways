import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";

export function TrustScoreCard({ score = 94, title = "Worker Trust Score", subtitle = "Verified profile • Good ratings • Low complaints" }) {
  const level = score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Medium" : "Risky";
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.circle}><Text style={styles.score}>{score}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.level}>{level}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Ionicons name="shield-checkmark" size={28} color={colors.secondary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  circle: { width: 62, height: 62, borderRadius: 31, backgroundColor: "#EAF7EF", alignItems: "center", justifyContent: "center" },
  score: { color: colors.secondary, fontWeight: "900", fontSize: 22 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  level: { color: colors.secondary, fontWeight: "900", marginTop: 3 },
  subtitle: { color: colors.muted, fontWeight: "700", marginTop: 4, lineHeight: 18 }
});
