import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GradientHeader } from "../../components/GradientHeader";
import { JobCard } from "../../components/JobCard";
import { colors, radius } from "../../constants/theme";
import { categories, jobs } from "../../constants/mockData";

export function AvailableJobsScreen() {
  const [active, setActive] = useState("All");
  const filtered = active === "All" ? jobs : jobs.filter((j) => j.category === active);
  return (
    <View style={styles.screen}>
      <GradientHeader title="Available Jobs" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={24} color={colors.muted} />
          <TextInput placeholder="Search jobs..." placeholderTextColor={colors.muted} style={styles.search} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {categories.map((cat) => (
            <Text key={cat} onPress={() => setActive(cat)} style={[styles.chip, active === cat && styles.activeChip]}>{cat}</Text>
          ))}
        </ScrollView>
        {filtered.map((job) => <JobCard key={job.id} job={job} />)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 100 },
  searchBox: { height: 58, backgroundColor: colors.white, borderRadius: radius.md, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 },
  search: { flex: 1, fontSize: 17, color: colors.text },
  chips: { gap: 12, paddingVertical: 20 },
  chip: { backgroundColor: "#ECECEC", color: colors.muted, fontSize: 16, fontWeight: "800", paddingHorizontal: 18, paddingVertical: 12, borderRadius: 24, overflow: "hidden" },
  activeChip: { backgroundColor: colors.primary, color: colors.white }
});
