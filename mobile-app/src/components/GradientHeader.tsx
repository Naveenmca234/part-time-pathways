import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../constants/theme";

export function GradientHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View>{right}</View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 112,
    paddingHorizontal: 22,
    paddingTop: 36,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  title: { color: colors.white, fontSize: 30, fontWeight: "800" },
  subtitle: { color: "#DBEAFE", fontSize: 14, fontWeight: "700", marginTop: 4 }
});
