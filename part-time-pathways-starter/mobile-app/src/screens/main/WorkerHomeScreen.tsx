import React from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, View } from "react-native";
import { GradientHeader } from "../../components/GradientHeader";
import { JobCard } from "../../components/JobCard";
import { StatCard } from "../../components/StatCard";
import { colors, radius } from "../../constants/theme";
import { jobs } from "../../constants/mockData";
import { useAuth } from "../../context/AuthContext";

export function WorkerHomeScreen() {
  const { name } = useAuth();
  return (
    <View style={styles.screen}>
      <GradientHeader title={`Hello, ${name}!`} right={<Text style={styles.badge}>Worker</Text>} />
      <ScrollView contentContainerStyle={styles.content}>
        <ImageBackground source={{ uri: "https://images.unsplash.com/photo-1556761175-b413da4baf72" }} imageStyle={{ borderRadius: radius.lg }} style={styles.hero}>
          <View style={styles.overlay}>
            <Text style={styles.heroTitle}>Part Time Pathways</Text>
            <Text style={styles.heroSub}>Smart jobs matching your skills</Text>
          </View>
        </ImageBackground>
        <View style={styles.stats}>
          <StatCard icon="briefcase-outline" value="15" label="Available Jobs" />
          <StatCard icon="calendar-outline" value="2" label="Bookings" />
          <StatCard icon="wallet-outline" value="₹1,200" label="Earnings" />
        </View>
        <Text style={styles.section}>Recommended Jobs</Text>
        {jobs.map((job) => <JobCard key={job.id} job={job} status={job.id === "1" ? "Applied" : undefined} />)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 100 },
  badge: { color: colors.white, backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, fontWeight: "800" },
  hero: { height: 170, justifyContent: "flex-end" },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", padding: 18, borderRadius: radius.lg },
  heroTitle: { color: colors.white, fontSize: 26, fontWeight: "900" },
  heroSub: { color: colors.white, fontSize: 16, marginTop: 8 },
  stats: { flexDirection: "row", gap: 12, marginTop: 18 },
  section: { fontSize: 24, fontWeight: "900", marginTop: 28, marginBottom: 14, color: colors.text }
});
