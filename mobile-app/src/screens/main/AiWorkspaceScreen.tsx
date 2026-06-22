import React, { useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "../../components/AppButton";
import { GradientHeader } from "../../components/GradientHeader";
import { colors, radius } from "../../constants/theme";
import { askAiAssistant, captureFaceSelfieForBooking, completeTraining, flushOfflineQueue, getContractPdfUrl, getMyCertificatePdfUrl, getMyReferral, getOfflineQueueCount, getSubscriptionPlans, queueCurrentLocationEvent } from "../../services/phaseFive";

const demoBookingId = "demo-booking-id";

function FeatureBox({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  return (
    <View style={styles.featureBox}>
      <View style={styles.featureIcon}><Ionicons name={icon} size={22} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureText}>{text}</Text>
      </View>
    </View>
  );
}

export function AiWorkspaceScreen() {
  const [message, setMessage] = useState("Find high paying jobs near me");
  const [reply, setReply] = useState("Ask AI about jobs, earnings, trust score, fraud risk, worker ranking, contracts or certificates.");
  const [queueCount, setQueueCount] = useState(getOfflineQueueCount());
  const [faceText, setFaceText] = useState("Selfie attendance not verified yet");
  const [referralText, setReferralText] = useState("Tap to generate referral code");
  const [loading, setLoading] = useState(false);

  async function handleAskAi() {
    try {
      setLoading(true);
      const data = await askAiAssistant(message);
      setReply(`${data.answer}\n\nQuick: ${(data.quickReplies || []).join(" • ")}`);
    } catch {
      setReply("Demo mode: AI Assistant can answer about nearby jobs, earnings, fraud score, trust score, PDF contract and certificates even when backend is not running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQueueOffline(type: "CHECK_IN" | "ROUTE_POINT" | "CHECK_OUT") {
    try {
      setLoading(true);
      try { await queueCurrentLocationEvent(demoBookingId, type); } catch { await queueCurrentLocationEvent(demoBookingId, type); }
      setQueueCount(getOfflineQueueCount());
      Alert.alert("Offline Event Queued", `${type} saved locally. Sync when internet comes back.`);
    } catch (error: any) {
      Alert.alert("Queue Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleFlushQueue() {
    try {
      setLoading(true);
      const result = await flushOfflineQueue();
      setQueueCount(getOfflineQueueCount());
      Alert.alert("Offline Sync", `Synced: ${result.synced || 0}, Failed: ${result.failed || 0}`);
    } catch {
      Alert.alert("Demo Offline Sync", "Events are queued. Start backend and login to sync with database.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFace() {
    try {
      setLoading(true);
      const result = await captureFaceSelfieForBooking(demoBookingId);
      setFaceText(`Match ${result.matchScore}% • Liveness ${result.livenessScore}% • ${result.verified ? "Verified" : "Review Needed"}`);
    } catch (error: any) {
      setFaceText("Demo face verification: selfie captured, liveness and match score will be stored on booking when backend is running.");
      Alert.alert("Face Verification", error.message || "Demo mode active");
    } finally {
      setLoading(false);
    }
  }

  async function handleReferral() {
    try {
      const data = await getMyReferral();
      setReferralText(`Code: ${data.referralCode} • Points: ${data.referralPoints}`);
    } catch {
      setReferralText("Demo Code: PTPDEMO25 • Points: 75");
    }
  }

  async function handlePlans() {
    try {
      const plans = await getSubscriptionPlans();
      Alert.alert("Subscription Plans", plans.map((p: any) => `${p.name}: ₹${p.price}`).join("\n"));
    } catch {
      Alert.alert("Subscription Plans", "Free: 3 jobs/month\nPro: AI ranking + PDF reports\nBusiness: Unlimited jobs + live map dashboard");
    }
  }

  async function handleTraining() {
    try { await completeTraining("construction-safety"); } catch {}
    Alert.alert("Training Badge", "Construction Safety Trained Worker badge issued for demo.");
  }

  return (
    <View style={styles.screen}>
      <GradientHeader title="AI Workspace" subtitle="Chat • Ranking • Offline • Face • PDF" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>AI Chat Assistant</Text>
          <TextInput value={message} onChangeText={setMessage} style={styles.input} placeholder="Ask AI..." multiline />
          <AppButton title="Ask AI" onPress={handleAskAi} loading={loading} />
          <Text style={styles.reply}>{reply}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Offline Field Sync</Text>
          <Text style={styles.muted}>Queue count: {queueCount}</Text>
          <View style={styles.grid}>
            <AppButton title="Queue Check-in" variant="secondary" onPress={() => handleQueueOffline("CHECK_IN")} loading={loading} />
            <AppButton title="Queue Route" variant="secondary" onPress={() => handleQueueOffline("ROUTE_POINT")} loading={loading} />
            <AppButton title="Queue Checkout" variant="secondary" onPress={() => handleQueueOffline("CHECK_OUT")} loading={loading} />
            <AppButton title="Sync Queue" onPress={handleFlushQueue} loading={loading} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Face Verification Attendance</Text>
          <Text style={styles.muted}>{faceText}</Text>
          <AppButton title="Capture Selfie + Verify" onPress={handleFace} loading={loading} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>PDF Contract & Certificate</Text>
          <FeatureBox icon="document-text-outline" title="Digital Job Contract" text="Generated after booking acceptance with worker, work giver, amount, location and terms." />
          <FeatureBox icon="ribbon-outline" title="Worker Certificate" text="Experience certificate with completed jobs, trust score, rating and top skills." />
          <View style={styles.grid}>
            <AppButton title="Open Contract API" variant="secondary" onPress={() => Linking.openURL(getContractPdfUrl(demoBookingId)).catch(() => {})} />
            <AppButton title="Open Certificate API" variant="secondary" onPress={() => Linking.openURL(getMyCertificatePdfUrl()).catch(() => {})} />
          </View>
        </View>



        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Phase 6 Review Pack</Text>
          <FeatureBox icon="notifications-outline" title="Notification Center" text="Real-time-ready alerts for jobs, payments, complaints, shortlist, SOS and verification status." />
          <FeatureBox icon="filter-outline" title="Saved Job Filters" text="Workers can save searches like Delivery jobs near me above ₹500 and enable alerts." />
          <FeatureBox icon="star-outline" title="Worker Shortlist + Replacement" text="Work Givers can save trusted workers and auto-suggest replacements when a worker cancels." />
          <FeatureBox icon="calendar-outline" title="Job Calendar + Performance" text="Upcoming jobs by date, punctuality, earnings, rating, trust score and completion summary." />
          <FeatureBox icon="shield-checkmark-outline" title="Verification Queue + PDF Reports" text="Admin can review documents, proof images, face attendance, complaints and export PDF reports." />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Extra Startup Features</Text>
          <FeatureBox icon="people-outline" title="AI Worker Ranking" text="Work Giver sees best worker first using skill, distance, trust, rating and fraud risk." />
          <FeatureBox icon="trending-up-outline" title="Demand Forecasting" text="Admin can predict high-demand categories and active locations." />
          <FeatureBox icon="gift-outline" title="Referral System" text={referralText} />
          <View style={styles.grid}>
            <AppButton title="My Referral" variant="secondary" onPress={handleReferral} />
            <AppButton title="Plans" variant="secondary" onPress={handlePlans} />
            <AppButton title="Complete Training" onPress={handleTraining} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 120 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 19, fontWeight: "900", color: colors.text, marginBottom: 12 },
  input: { minHeight: 86, borderWidth: 1, borderColor: "#D7E2F4", borderRadius: 18, padding: 14, fontWeight: "700", color: colors.text, textAlignVertical: "top", marginBottom: 12 },
  reply: { marginTop: 12, color: colors.text, fontWeight: "700", lineHeight: 22, backgroundColor: "#F1F6FF", padding: 14, borderRadius: 18 },
  muted: { color: colors.muted, fontWeight: "700", lineHeight: 22, marginBottom: 12 },
  grid: { gap: 10, marginTop: 10 },
  featureBox: { flexDirection: "row", gap: 12, padding: 12, backgroundColor: "#F8FAFF", borderRadius: 18, marginBottom: 10 },
  featureIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  featureTitle: { color: colors.text, fontWeight: "900", marginBottom: 3 },
  featureText: { color: colors.muted, fontWeight: "700", lineHeight: 19 }
});
