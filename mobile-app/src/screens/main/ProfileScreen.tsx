import React from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export function ProfileScreen() {
  const { role, name } = useAuth();
  return (
    <View style={styles.screen}>
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.header}>
        <Image style={styles.avatar} source={{ uri: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e" }} />
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.badge}>{role === "WORKER" ? "Worker" : "Work Giver"} ✓ Verified</Text>
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.content}>
        <InfoCard title="Location" icon="location-outline" value={role === "WORKER" ? "Chennai, Tamil Nadu" : "Chennai Central"} />
        <InfoCard title="About" value={role === "WORKER" ? "Experienced worker with skills in construction and delivery." : "Hiring trusted part-time workers for local jobs."} />
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Skills / Interests</Text>
          <View style={styles.chips}><Text style={styles.chip}>Construction</Text><Text style={styles.chip}>Delivery</Text><Text style={styles.chip}>Cleaning</Text></View>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{role === "WORKER" ? "Earnings" : "Statistics"}</Text>
          <View style={styles.moneyRow}>
            <Text style={styles.money}>₹1,200{`\n`}<Text style={styles.small}>Total</Text></Text>
            <Text style={styles.money}>4.7⭐{`\n`}<Text style={styles.small}>Rating</Text></Text>
            <Text style={styles.money}>12{`\n`}<Text style={styles.small}>Jobs</Text></Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoCard({ title, value, icon }: { title: string; value: string; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.infoRow}>{icon && <Ionicons name={icon} size={24} color={colors.primary} />}<Text style={styles.value}>{value}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: "center", paddingTop: 50, paddingBottom: 34 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: colors.white },
  name: { color: colors.white, fontSize: 30, fontWeight: "900", marginTop: 16 },
  badge: { color: colors.white, backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22, marginTop: 10, overflow: "hidden" },
  content: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 18, marginBottom: 16, elevation: 2 },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: "900", marginBottom: 14 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  value: { color: colors.muted, fontSize: 18, flex: 1 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: { backgroundColor: "#E8F5FF", color: "#1D72B8", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, overflow: "hidden", fontWeight: "800" },
  moneyRow: { flexDirection: "row", justifyContent: "space-between" },
  money: { color: colors.secondary, fontSize: 22, fontWeight: "900", textAlign: "center" },
  small: { color: colors.muted, fontSize: 13, fontWeight: "700" }
});
