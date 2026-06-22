import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/theme";

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.container}>
      <Ionicons name="file-tray-outline" size={52} color={colors.muted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", padding: 30 },
  title: { fontSize: 20, fontWeight: "900", color: colors.text, marginTop: 12 },
  message: { fontSize: 15, color: colors.muted, textAlign: "center", marginTop: 8 }
});
