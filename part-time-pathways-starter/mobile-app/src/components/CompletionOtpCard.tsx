import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "./AppButton";
import { colors, radius } from "../constants/theme";

export function CompletionOtpCard({ onVerify, loading = false }: { onVerify: (otp: string) => void; loading?: boolean }) {
  const [otp, setOtp] = useState("");
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="qr-code-outline" size={28} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>QR / OTP Completion</Text>
          <Text style={styles.sub}>Enter OTP shown by Work Giver after proof verification.</Text>
        </View>
      </View>
      <TextInput value={otp} onChangeText={setOtp} keyboardType="number-pad" placeholder="Enter 6 digit OTP" maxLength={6} style={styles.input} />
      <AppButton title="Verify Completion" onPress={() => onVerify(otp)} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  sub: { color: colors.muted, fontWeight: "700", marginTop: 3, lineHeight: 18 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, fontWeight: "900", fontSize: 18, letterSpacing: 6, textAlign: "center", marginBottom: 12, color: colors.text }
});
