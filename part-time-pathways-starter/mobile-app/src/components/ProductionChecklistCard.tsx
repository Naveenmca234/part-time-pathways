import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "../constants/theme";

export function ProductionChecklistCard({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.row}>
          <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
          <Text style={styles.item}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 20, padding: spacing.lg, marginBottom: spacing.md, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  title: { fontSize: 18, fontWeight: "900", color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: "row", gap: 8, alignItems: "center", marginVertical: 5 },
  item: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.muted }
});
