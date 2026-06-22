import React, { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppButton } from "../../components/AppButton";
import { AppInput } from "../../components/AppInput";
import { colors, radius } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export function RegisterScreen({ navigation }: any) {
  const { login } = useAuth();
  const [role, setRole] = useState<"WORKER" | "WORK_GIVER">("WORKER");
  const [name, setName] = useState("Naveen");

  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image style={styles.logo} source={{ uri: "https://images.unsplash.com/photo-1556761175-b413da4baf72" }} />
        <Text style={styles.brand}>Part Time Pathways</Text>
        <View style={styles.card}>
          <Text style={styles.title}>Create Account</Text>
          <View style={styles.roleRow}>
            <AppButton title="Worker" variant={role === "WORKER" ? "primary" : "ghost"} style={styles.roleBtn} onPress={() => setRole("WORKER")} />
            <AppButton title="Work Giver" variant={role === "WORK_GIVER" ? "primary" : "ghost"} style={styles.roleBtn} onPress={() => setRole("WORK_GIVER")} />
          </View>
          <AppInput label="Full Name" value={name} onChangeText={setName} />
          <AppInput label="Email" placeholder="Enter your email" autoCapitalize="none" />
          <AppInput label="Password" placeholder="Enter your password" secureTextEntry />
          <AppInput label="Confirm Password" placeholder="Confirm your password" secureTextEntry />
          <AppButton title="Register" variant="secondary" onPress={() => login(role, name)} />
          <Text style={styles.link}>Already have an account? <Text onPress={() => navigation.navigate("Login")} style={styles.green}>Login</Text></Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { padding: 30, paddingTop: 45, paddingBottom: 50 },
  logo: { width: 100, height: 100, borderRadius: 50, alignSelf: "center" },
  brand: { color: colors.white, fontSize: 26, fontWeight: "900", textAlign: "center", marginTop: 18 },
  card: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radius.lg, padding: 22, marginTop: 28 },
  title: { color: colors.white, fontSize: 28, fontWeight: "900", textAlign: "center", marginBottom: 18 },
  roleRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
  roleBtn: { flex: 1 },
  link: { color: colors.white, textAlign: "center", fontSize: 16, marginTop: 20 },
  green: { color: "#78E08F", fontWeight: "900" }
});
