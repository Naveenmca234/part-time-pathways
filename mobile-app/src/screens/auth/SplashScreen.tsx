import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppButton } from "../../components/AppButton";
import { colors } from "../../constants/theme";

export function SplashScreen({ navigation }: any) {
  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.container}>
      <Image style={styles.logo} source={{ uri: "https://images.unsplash.com/photo-1556761175-b413da4baf72" }} />
      <Text style={styles.title}>Part Time Pathways</Text>
      <Text style={styles.subtitle}>Connecting Workers and Work Givers</Text>
      <View style={styles.actions}>
        <AppButton title="Select Language" variant="ghost" onPress={() => navigation.navigate("Language")} />
        <AppButton title="Login" variant="ghost" onPress={() => navigation.navigate("Login")} />
        <AppButton title="Register" variant="ghost" onPress={() => navigation.navigate("Register")} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingHorizontal: 30, paddingTop: 80 },
  logo: { width: 180, height: 180, borderRadius: 90, marginBottom: 40 },
  title: { color: colors.white, fontSize: 36, fontWeight: "900", textAlign: "center" },
  subtitle: { color: colors.white, fontSize: 18, marginTop: 16, textAlign: "center" },
  actions: { width: "100%", gap: 18, marginTop: "auto", marginBottom: 80 }
});
