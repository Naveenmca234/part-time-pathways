import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppButton } from "../../components/AppButton";
import { colors } from "../../constants/theme";

export function SelectLanguageScreen({ navigation }: any) {
  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.container}>
      <Text style={styles.title}>Select Language</Text>
      <Text style={styles.subtitle}>Choose your preferred language</Text>
      <View style={styles.list}>
        {['English', 'தமிழ் (Tamil)', 'हिंदी (Hindi)'].map((item) => (
          <AppButton key={item} title={item} variant="ghost" onPress={() => navigation.navigate("Login")} />
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, paddingTop: 70 },
  title: { color: colors.white, fontSize: 34, fontWeight: "900", textAlign: "center" },
  subtitle: { color: colors.white, fontSize: 18, textAlign: "center", marginTop: 12 },
  list: { marginTop: 60, gap: 20 }
});
