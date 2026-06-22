import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { GradientHeader } from "../../components/GradientHeader";
import { JobCard } from "../../components/JobCard";
import { colors } from "../../constants/theme";
import { jobs } from "../../constants/mockData";

export function MyBookingsScreen() {
  const [tab, setTab] = useState("Upcoming");
  return (
    <View style={styles.screen}>
      <GradientHeader title="My Bookings" />
      <View style={styles.tabs}>
        {["Upcoming", "Completed", "Cancelled"].map((item) => (
          <Text key={item} onPress={() => setTab(item)} style={[styles.tab, tab === item && styles.active]}>{item}</Text>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <JobCard job={jobs[0]} status={tab} buttonTitle="Cancel" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  tabs: { flexDirection: "row", backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, textAlign: "center", paddingVertical: 16, fontSize: 16, color: colors.muted, fontWeight: "800" },
  active: { color: colors.primaryDark, borderBottomWidth: 3, borderBottomColor: colors.primaryDark },
  content: { padding: 16, paddingBottom: 100 }
});
