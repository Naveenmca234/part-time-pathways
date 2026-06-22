import React from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, View } from "react-native";
import { GradientHeader } from "../../components/GradientHeader";
import { JobCard } from "../../components/JobCard";
import { StatCard } from "../../components/StatCard";
import { colors, radius } from "../../constants/theme";
import { jobs } from "../../constants/mockData";
import { useAuth } from "../../context/AuthContext";

export function WorkGiverHomeScreen() {
  const { name } = useAuth();
  return (
    <View style={styles.screen}>
      <GradientHeader title={`Hello, ${name}!`} right={<Text style={styles.badge}>Work Giver</Text>} />
      <ScrollView contentContainerStyle={styles.content}>
        <ImageBackground source={{ uri: "https://images.unsplash.com/photo-1552664730-d307ca884978" }} imageStyle={{ borderRadius: radius.lg }} style={styles.hero}>
          <View style={styles.overlay}>
            <Text style={styles.heroTitle}>Hire verified workers</Text>
            <Text style={styles.heroSub}>Post jobs and manage bookings easily</Text>
          </View>
        </ImageBackground>
        <View style={styles.stats}>
          <StatCard icon="briefcase-outline" value="3" label="Jobs Posted" />
          <StatCard icon="calendar-outline" value="5" label="Bookings" />
          <StatCard icon="cash-outline" value="₹3,500" label="Spent" />
        </View>
        <Text style={styles.section}>Your Recent Jobs</Text>
        {jobs.slice(0, 2).map((job) => <JobCard key={job.id} job={job} status="Active" />)}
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
