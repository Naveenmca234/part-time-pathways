import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";

export function LocationTimeline({ points = 3, outside = 0, distance = 30, radiusMeters = 500 }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Live Route & Geo-Fence</Text>
      <View style={styles.grid}>
        <View style={styles.item}><Ionicons name="radio-outline" size={22} color={colors.primary} /><Text style={styles.value}>{radiusMeters}m</Text><Text style={styles.label}>Fence</Text></View>
        <View style={styles.item}><Ionicons name="walk-outline" size={22} color={colors.primary} /><Text style={styles.value}>{distance}m</Text><Text style={styles.label}>Route</Text></View>
        <View style={styles.item}><Ionicons name="warning-outline" size={22} color={outside > 0 ? colors.danger : colors.secondary} /><Text style={styles.value}>{outside}</Text><Text style={styles.label}>Outside</Text></View>
        <View style={styles.item}><Ionicons name="location-outline" size={22} color={colors.primary} /><Text style={styles.value}>{points}</Text><Text style={styles.label}>Points</Text></View>
      </View>
      <Text style={styles.note}>App sends location point every 60 seconds or 25 meters during active work.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16, marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  item: { width: "47%", backgroundColor: "#F3F6FF", borderRadius: radius.md, padding: 12 },
  value: { color: colors.text, fontWeight: "900", fontSize: 18, marginTop: 5 },
  label: { color: colors.muted, fontWeight: "700", marginTop: 2 },
  note: { color: colors.muted, fontWeight: "700", lineHeight: 19, marginTop: 12 }
});
