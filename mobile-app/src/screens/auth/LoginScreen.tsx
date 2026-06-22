import React, { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { colors, radius } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [role, setRole] = useState<"WORKER" | "WORK_GIVER" | "ADMIN">("WORKER");
  const [email, setEmail] = useState("worker@ptp.com");
  const [password, setPassword] = useState("Worker@123");
  const [loading, setLoading] = useState(false);

  const submit = () => {
    setLoading(true);
    setTimeout(() => {
      login(role, role === "WORKER" ? "Naveen" : role === "ADMIN" ? "Admin" : "John Doe");
      setLoading(false);
    }, 600);
  };

  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.bg}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <Image style={styles.logo} source={{ uri: "https://images.unsplash.com/photo-1556761175-b413da4baf72" }} />
          <Text style={styles.brand}>Part Time Pathways</Text>
          <View style={styles.card}>
            <Text style={styles.title}>Login</Text>
            <View style={styles.roleRow}>
              <AppButton title="Worker" variant={role === "WORKER" ? "primary" : "ghost"} style={styles.roleBtn} onPress={() => setRole("WORKER")} />
              <AppButton title="Work Giver" variant={role === "WORK_GIVER" ? "primary" : "ghost"} style={styles.roleBtn} onPress={() => setRole("WORK_GIVER")} />
              <AppButton title="Admin" variant={role === "ADMIN" ? "primary" : "ghost"} style={styles.roleBtn} onPress={() => setRole("ADMIN")} />
            </View>
            <AppInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
            <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
            <AppButton title="Login" variant="secondary" loading={loading} onPress={submit} />
            <View style={styles.demoBox}>
              <Text style={styles.demoTitle}>Review Demo Mode</Text>
              <Text style={styles.demoText}>Use these during viva without typing credentials.</Text>
              <View style={styles.demoRow}>
                <AppButton title="Demo Worker" variant="ghost" style={styles.demoBtn} onPress={() => { setRole("WORKER"); login("WORKER", "Naveen"); }} />
                <AppButton title="Demo Giver" variant="ghost" style={styles.demoBtn} onPress={() => { setRole("WORK_GIVER"); login("WORK_GIVER", "John Doe"); }} />
              </View>
              <AppButton title="Demo Admin" variant="ghost" onPress={() => { setRole("ADMIN"); login("ADMIN", "Admin"); }} />
            </View>
            <Text style={styles.link}>Don't have an account? <Text onPress={() => navigation.navigate("Register")} style={styles.green}>Register</Text></Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { padding: 30, paddingTop: 70 },
  logo: { width: 110, height: 110, borderRadius: 55, alignSelf: "center" },
  brand: { color: colors.white, fontSize: 28, fontWeight: "900", textAlign: "center", marginTop: 20 },
  card: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radius.lg, padding: 22, marginTop: 34 },
  title: { color: colors.white, fontSize: 30, fontWeight: "900", textAlign: "center", marginBottom: 18 },
  roleRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  roleBtn: { flex: 1, paddingHorizontal: 8 },
  link: { color: colors.white, textAlign: "center", fontSize: 16, marginTop: 20 },
  green: { color: "#78E08F", fontWeight: "900" },
  demoBox: { marginTop: 16, borderRadius: 18, padding: 14, backgroundColor: "rgba(255,255,255,0.12)" },
  demoTitle: { color: colors.white, fontWeight: "900", fontSize: 16 },
  demoText: { color: colors.white, opacity: 0.9, fontWeight: "700", marginTop: 4, marginBottom: 10 },
  demoRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  demoBtn: { flex: 1, paddingHorizontal: 8 }
});
