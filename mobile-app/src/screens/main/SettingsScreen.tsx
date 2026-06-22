import React from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GradientHeader } from "../../components/GradientHeader";
import { AppButton } from "../../components/AppButton";
import { colors } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export function SettingsScreen() {
  const { logout } = useAuth();
  return (
    <View style={styles.screen}>
      <GradientHeader title="Settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>Preferences</Text>
        <Row icon="notifications-outline" title="Notifications" right={<Switch value />} />
        <Row icon="language-outline" title="Language" right={<Text style={styles.pill}>English</Text>} />
        <Row icon="location-outline" title="Location Services" right={<Switch value />} />
        <Text style={styles.section}>Support</Text>
        <Row icon="help-circle-outline" title="Help Center" />
        <Row icon="shield-checkmark-outline" title="Privacy Policy" />
        <Row icon="information-circle-outline" title="Terms of Service" />
        <Text style={styles.section}>Account</Text>
        <AppButton title="Logout" variant="danger" onPress={logout} />
        <Text style={styles.version}>Part Time Pathways v1.0</Text>
      </ScrollView>
    </View>
  );
}

function Row({ icon, title, right }: { icon: keyof typeof Ionicons.glyphMap; title: string; right?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={24} color={colors.muted} />
      <Text style={styles.rowText}>{title}</Text>
      <View style={{ marginLeft: "auto" }}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 22, paddingBottom: 100 },
  section: { fontSize: 22, fontWeight: "900", color: colors.text, marginTop: 8, marginBottom: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 18 },
  rowText: { fontSize: 18, color: colors.text, fontWeight: "700" },
  pill: { backgroundColor: "#E5E7EB", color: colors.text, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, overflow: "hidden", fontWeight: "800" },
  version: { textAlign: "center", color: colors.muted, marginTop: 42, fontSize: 16 }
});
