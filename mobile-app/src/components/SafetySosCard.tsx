import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "./AppButton";
import { colors, radius } from "../constants/theme";

export function SafetySosCard({ onPress, loading = false }: { onPress: () => void; loading?: boolean }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Ionicons name="alert-circle" size={30} color={colors.danger} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Emergency Safety SOS</Text>
          <Text style={styles.sub}>Send live location to admin and Work Giver if the job location feels unsafe.</Text>
        </View>
      </View>
      <AppButton title="Send SOS Alert" onPress={onPress} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#FFF1F2", borderRadius: radius.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: "#FFD2D8" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  sub: { color: colors.muted, fontWeight: "700", lineHeight: 18, marginTop: 4 }
});
