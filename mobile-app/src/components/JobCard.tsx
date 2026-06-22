import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";
import { AppButton } from "./AppButton";

type JobCardProps = {
  job: {
    title: string;
    category: string;
    location: string;
    date: string;
    time: string;
    amount: number;
    positions: string;
    matchScore: number;
    distance?: string;
    allowedRadiusMeters?: number;
  };
  status?: string;
  buttonTitle?: string;
};

export function JobCard({ job, status, buttonTitle = "View & Apply" }: JobCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons name="briefcase-outline" size={28} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.category}>{job.category}{status ? ` • ${status}` : ""}</Text>
        </View>
        <View style={styles.matchBadge}>
          <Text style={styles.matchText}>{job.matchScore}%</Text>
          <Text style={styles.matchSmall}>Match</Text>
        </View>
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>{job.location}{job.distance ? ` • ${job.distance}` : ""}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>{job.date}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>{job.time}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
          <Text style={styles.infoText}>GPS radius {job.allowedRadiusMeters || 500}m</Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.amount}>₹{job.amount}</Text>
          <Text style={styles.small}>Positions: {job.positions}</Text>
        </View>
        <AppButton title={buttonTitle} onPress={() => {}} style={styles.button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 54, height: 54, borderRadius: 18, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "900", color: colors.text },
  category: { fontSize: 14, fontWeight: "700", color: colors.muted, marginTop: 2 },
  matchBadge: { alignItems: "center", backgroundColor: "#F0FDF4", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 16 },
  matchText: { color: "#15803D", fontWeight: "900", fontSize: 16 },
  matchSmall: { color: "#15803D", fontWeight: "800", fontSize: 11 },
  infoGrid: { marginTop: 14, gap: 10 },
  infoItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { color: colors.text, fontWeight: "700", flex: 1 },
  bottomRow: { marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  amount: { color: colors.primaryDark, fontSize: 24, fontWeight: "900" },
  small: { color: colors.muted, fontWeight: "700", marginTop: 2 },
  button: { flex: 1 }
});
