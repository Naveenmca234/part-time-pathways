import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { GradientHeader } from "../../components/GradientHeader";
import { AppButton } from "../../components/AppButton";
import { StatCard } from "../../components/StatCard";
import { colors, radius } from "../../constants/theme";
import { getAdminSummaryReportUrl } from "../../services/phaseSix";

const queue = [
  ["Document Verification", "12", "Aadhaar/profile documents pending"],
  ["Proof Image Review", "8", "Geo-tag images need Work Giver/Admin approval"],
  ["Face Review", "3", "Selfie attendance needs manual check"],
  ["Complaints", "5", "Open disputes and safety issues"]
];

export function AdminReviewScreen() {
  return (
    <View style={styles.screen}>
      <GradientHeader title="Review Dashboard" subtitle="Final-year viva ready admin view" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stats}>
          <StatCard icon="people-outline" value="152" label="Users" />
          <StatCard icon="shield-checkmark-outline" value="96%" label="Geo Verified" />
          <StatCard icon="alert-circle-outline" value="3" label="High Risk" />
        </View>
        <View style={styles.card}>
          <Text style={styles.title}>Admin Verification Queue</Text>
          {queue.map(([title, value, text]) => (
            <View key={title} style={styles.row}>
              <View><Text style={styles.rowTitle}>{title}</Text><Text style={styles.muted}>{text}</Text></View>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <Text style={styles.title}>Project Intelligence</Text>
          <Text style={styles.muted}>This dashboard is designed for your review presentation: AI matching, live map, geo-fence, fraud score, trust leaderboard, complaint queue, invoice and report export.</Text>
          <AppButton title="Open PDF Report API" onPress={() => Linking.openURL(getAdminSummaryReportUrl()).catch(() => {})} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 110 },
  stats: { flexDirection: "row", gap: 12 },
  card: { marginTop: 16, backgroundColor: colors.white, borderRadius: radius.lg, padding: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: "900", marginBottom: 12 },
  muted: { color: colors.muted, fontWeight: "700", lineHeight: 21, flex: 1 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#EEF2F8" },
  rowTitle: { color: colors.text, fontWeight: "900", fontSize: 15 },
  value: { color: colors.primaryDark, fontWeight: "900", fontSize: 24 }
});
