import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { GradientHeader } from "../../components/GradientHeader";
import { colors } from "../../constants/theme";

export function PostJobScreen() {
  const [category, setCategory] = useState("Construction");
  return (
    <View style={styles.screen}>
      <GradientHeader title="Post Job" />
      <ScrollView contentContainerStyle={styles.content}>
        <AppInput label="Job Title" placeholder="Enter job title" />
        <AppInput label="Job Description" placeholder="Enter job description" multiline style={styles.textArea} />
        <Text style={styles.label}>Job Category</Text>
        <View style={styles.chips}>
          {["Construction", "Delivery", "Cleaning"].map((item) => <Text key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.active]}>{item}</Text>)}
        </View>
        <AppInput label="Location" placeholder="Enter location" />
        <AppInput label="Date" placeholder="DD/MM/YYYY" />
        <View style={styles.row}>
          <View style={styles.half}><AppInput label="Start Time" placeholder="HH:MM" /></View>
          <View style={styles.half}><AppInput label="End Time" placeholder="HH:MM" /></View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}><AppInput label="Amount" placeholder="₹500" keyboardType="numeric" /></View>
          <View style={styles.half}><AppInput label="Workers" placeholder="5" keyboardType="numeric" /></View>
        </View>
        <AppButton title="Post Job" variant="secondary" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, paddingBottom: 100 },
  label: { fontSize: 16, fontWeight: "900", color: colors.text, marginBottom: 10 },
  chips: { flexDirection: "row", gap: 12, marginBottom: 18 },
  chip: { backgroundColor: "#ECECEC", color: colors.muted, fontSize: 16, fontWeight: "900", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 24, overflow: "hidden" },
  active: { backgroundColor: colors.primary, color: colors.white },
  row: { flexDirection: "row", gap: 14 },
  half: { flex: 1 },
  textArea: { height: 120, textAlignVertical: "top", paddingTop: 14 }
});
