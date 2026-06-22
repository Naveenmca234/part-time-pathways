import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";

export function SkillBadgeCard({ skill = "Construction", level = "INTERMEDIATE", score = 78 }) {
  return (
    <View style={styles.card}>
      <View style={styles.badge}><Ionicons name="ribbon" size={24} color={colors.warning} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>Certified {skill} Worker</Text>
        <Text style={styles.sub}>{level} • Skill test score {score}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  badge: { width: 52, height: 52, borderRadius: 26, backgroundColor: "#FFF6DA", alignItems: "center", justifyContent: "center" },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  sub: { color: colors.muted, fontWeight: "700", marginTop: 4 }
});
