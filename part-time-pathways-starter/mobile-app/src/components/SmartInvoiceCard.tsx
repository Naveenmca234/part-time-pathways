import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";

export function SmartInvoiceCard({ amount = 500, commission = 50, invoiceId = "PTP-INV-DEMO" }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}><Ionicons name="receipt-outline" size={26} color={colors.primary} /><Text style={styles.title}>Smart Payment Invoice</Text></View>
      <View style={styles.line}><Text style={styles.label}>Worker earning</Text><Text style={styles.value}>₹{amount}</Text></View>
      <View style={styles.line}><Text style={styles.label}>Platform commission</Text><Text style={styles.value}>₹{commission}</Text></View>
      <View style={styles.line}><Text style={styles.label}>Work Giver pays</Text><Text style={styles.total}>₹{amount + commission}</Text></View>
      <Text style={styles.invoice}>Invoice: {invoiceId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  title: { color: colors.text, fontWeight: "900", fontSize: 16 },
  line: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  label: { color: colors.muted, fontWeight: "700" },
  value: { color: colors.text, fontWeight: "900" },
  total: { color: colors.primaryDark, fontWeight: "900", fontSize: 18 },
  invoice: { marginTop: 12, color: colors.primary, fontWeight: "900" }
});
