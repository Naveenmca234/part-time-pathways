import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../constants/theme";
import { ProofImagePayload } from "../types/fieldVerification";

export function GeoTagProofCard({ proof }: { proof: ProofImagePayload }) {
  const time = new Date(proof.capturedAt).toLocaleString();
  const fence = proof.geoFenceStatus || "UNKNOWN";
  return (
    <View style={styles.card}>
      <Image source={{ uri: proof.imageUrl }} style={styles.image} />
      <View style={styles.overlay}>
        <Text style={styles.overlayTitle}>PART TIME PATHWAYS • {proof.type} PROOF</Text>
        <Text style={styles.overlayText}>{time}</Text>
        <Text style={styles.overlayText}>{proof.latitude.toFixed(6)}, {proof.longitude.toFixed(6)}</Text>
        <Text style={styles.overlayText}>Fence: {fence}{typeof proof.distanceFromJobMeters === "number" ? ` • ${proof.distanceFromJobMeters}m` : ""}</Text>
        <Text style={styles.overlayText} numberOfLines={1}>{proof.address}</Text>
      </View>
      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={18} color={colors.primary} />
        <Text style={styles.metaText} numberOfLines={2}>{proof.address || "Location attached"}</Text>
      </View>
      {proof.watermarkText ? <Text style={styles.watermark}>{proof.watermarkText}</Text> : null}
      {proof.note ? <Text style={styles.note}>{proof.note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 12, marginBottom: 14 },
  image: { height: 220, width: "100%", borderRadius: radius.md, backgroundColor: "#E5E7EB" },
  overlay: { position: "absolute", left: 22, right: 22, bottom: 86, backgroundColor: "rgba(0,0,0,0.68)", borderRadius: 14, padding: 10 },
  overlayTitle: { color: colors.white, fontWeight: "900", fontSize: 13, marginBottom: 3 },
  overlayText: { color: colors.white, fontWeight: "700", fontSize: 12 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  metaText: { flex: 1, color: colors.text, fontWeight: "700" },
  watermark: { marginTop: 8, backgroundColor: "#111827", color: colors.white, borderRadius: 10, padding: 10, fontWeight: "700", lineHeight: 18, overflow: "hidden" },
  note: { marginTop: 8, color: colors.muted, fontWeight: "700" }
});
