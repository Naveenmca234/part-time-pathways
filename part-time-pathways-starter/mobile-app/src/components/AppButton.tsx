import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { colors, radius } from "../constants/theme";

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  style?: ViewStyle;
};

export function AppButton({ title, onPress, loading, variant = "primary", style }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.button, styles[variant], style]} disabled={loading}>
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={[styles.text, variant === "ghost" && styles.ghostText]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 58,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center"
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  danger: { backgroundColor: colors.danger },
  ghost: { backgroundColor: "#EEF2FF" },
  text: { color: colors.white, fontSize: 18, fontWeight: "800" },
  ghostText: { color: colors.primaryDark }
});
