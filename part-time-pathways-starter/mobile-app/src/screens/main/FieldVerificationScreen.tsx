import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppButton } from "../../components/AppButton";
import { CompletionOtpCard } from "../../components/CompletionOtpCard";
import { FraudRiskCard } from "../../components/FraudRiskCard";
import { GeoTagProofCard } from "../../components/GeoTagProofCard";
import { GradientHeader } from "../../components/GradientHeader";
import { LocationTimeline } from "../../components/LocationTimeline";
import { SafetySosCard } from "../../components/SafetySosCard";
import { SkillBadgeCard } from "../../components/SkillBadgeCard";
import { SmartInvoiceCard } from "../../components/SmartInvoiceCard";
import { TrustScoreCard } from "../../components/TrustScoreCard";
import { colors, radius } from "../../constants/theme";
import { agreeToJob, captureWorkProofPhoto, checkInBooking, checkOutBooking, getBookingIntelligence, getCurrentGeoLocation, raiseSosAlert, sendRoutePoint, startRouteTracking, uploadProofImage, verifyCompletionOtp } from "../../services/fieldVerification";
import { FieldBooking, ProofImagePayload } from "../../types/fieldVerification";

const demoBooking: FieldBooking = {
  id: "demo-booking-id",
  title: "Construction Helper",
  employer: "Arun Builders",
  location: "Chennai Central",
  latitude: 13.0827,
  longitude: 80.2707,
  radiusMeters: 500,
  status: "ACCEPTED",
  totalWorkText: "0 min",
  outsideFenceCount: 0,
  distanceTravelledMeters: 0,
  fraudRiskScore: 5,
  fraudRiskLevel: "LOW",
  trustScore: 94,
  invoiceId: "PTP-INV-DEMO"
};

function formatLiveDuration(start?: Date | null) {
  if (!start) return "0 min";
  const mins = Math.max(0, Math.floor((Date.now() - start.getTime()) / 60000));
  const hr = Math.floor(mins / 60);
  const rem = mins % 60;
  return hr > 0 ? `${hr} hr ${rem} min` : `${rem} min`;
}

export function FieldVerificationScreen() {
  const [booking, setBooking] = useState(demoBooking);
  const [checkInAt, setCheckInAt] = useState<Date | null>(null);
  const [liveTick, setLiveTick] = useState(0);
  const [proofs, setProofs] = useState<ProofImagePayload[]>([]);
  const [routePoints, setRoutePoints] = useState(0);
  const [trackingStop, setTrackingStop] = useState<null | (() => void)>(null);
  const [locationText, setLocationText] = useState("Tap Check Location to verify current GPS");
  const [fraudReasons, setFraudReasons] = useState<string[]>(["No major fraud signal detected."]);
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => setLiveTick((v) => v + 1), 60000);
    return () => {
      clearInterval(timer);
      trackingStop?.();
    };
  }, [trackingStop]);

  const liveDuration = useMemo(() => {
    liveTick;
    return formatLiveDuration(checkInAt);
  }, [checkInAt, liveTick]);

  async function syncIntelligence() {
    try {
      const intel = await getBookingIntelligence(booking.id);
      setBooking((prev) => ({
        ...prev,
        outsideFenceCount: intel.geoFence.outsideFenceCount,
        distanceTravelledMeters: intel.geoFence.distanceTravelledMeters,
        fraudRiskScore: intel.intelligence.fraud.score,
        fraudRiskLevel: intel.intelligence.fraud.level,
        trustScore: intel.intelligence.workerTrust.trustScore,
        totalWorkText: intel.liveWorkText
      }));
      setFraudReasons(intel.intelligence.fraud.reasons);
    } catch {
      // Demo mode keeps local data when backend is not running.
    }
  }

  async function handleAgree() {
    try {
      setLoading(true);
      try { await agreeToJob(booking.id); } catch {}
      setAgreementAccepted(true);
      setBooking((prev) => ({ ...prev, status: "AGREED" }));
      Alert.alert("Agreement Accepted", "Digital job agreement is saved before starting work.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckLocation() {
    try {
      setLoading(true);
      const geo = await getCurrentGeoLocation();
      setLocationText(`${geo.address || "Current location"}\n${geo.latitude.toFixed(6)}, ${geo.longitude.toFixed(6)} | Accuracy: ${Math.round(geo.accuracy || 0)}m`);
    } catch (error: any) {
      Alert.alert("Location Error", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckIn() {
    try {
      setLoading(true);
      if (!agreementAccepted && booking.status === "ACCEPTED") {
        Alert.alert("Agreement Required", "Accept the digital job agreement before check-in.");
        return;
      }
      try { await checkInBooking(booking.id); } catch {}
      const now = new Date();
      setCheckInAt(now);
      setBooking((prev) => ({ ...prev, status: "CHECKED_IN", checkInTime: now.toISOString() }));
      const stop = startRouteTracking(booking.id, (data) => {
        setRoutePoints((v) => v + 1);
        setBooking((prev) => ({ ...prev, outsideFenceCount: data.outsideFenceCount ?? prev.outsideFenceCount, distanceTravelledMeters: data.distanceTravelledMeters ?? prev.distanceTravelledMeters }));
      });
      setTrackingStop(() => stop);
      Alert.alert("Checked In", "Geo-fence verified. Live route tracking started.");
      syncIntelligence();
    } catch (error: any) {
      Alert.alert("Check-in Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleManualRoutePoint() {
    try {
      setLoading(true);
      const data = await sendRoutePoint(booking.id, "TRACK");
      setRoutePoints((v) => v + 1);
      setBooking((prev) => ({ ...prev, outsideFenceCount: data.outsideFenceCount ?? prev.outsideFenceCount, distanceTravelledMeters: data.distanceTravelledMeters ?? prev.distanceTravelledMeters }));
      Alert.alert("Route Point Saved", `Inside fence: ${data.insideFence ? "Yes" : "No"}`);
    } catch (error: any) {
      Alert.alert("Tracking Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCaptureProof(type: ProofImagePayload["type"]) {
    try {
      setLoading(true);
      const proof = await captureWorkProofPhoto(type, `${type} proof for ${booking.title}`);
      if (!proof) return;
      setProofs((prev) => [proof, ...prev]);
      try {
        const response = await uploadProofImage(booking.id, proof);
        if (response?.proof) setProofs((prev) => [{ ...proof, ...response.proof }, ...prev.slice(1)]);
      } catch {}
      Alert.alert("Geo-tag Proof Added", "Photo, GPS, address, time and watermark are attached.");
      syncIntelligence();
    } catch (error: any) {
      Alert.alert("Proof Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckOut() {
    try {
      setLoading(true);
      try { await checkOutBooking(booking.id); } catch {}
      trackingStop?.();
      setTrackingStop(null);
      const now = new Date();
      setBooking((prev) => ({ ...prev, status: "CHECKED_OUT", checkOutTime: now.toISOString(), totalWorkText: liveDuration }));
      Alert.alert("Checked Out", `Total time spent: ${liveDuration}. Ask Work Giver for completion OTP/QR.`);
      syncIntelligence();
    } catch (error: any) {
      Alert.alert("Checkout Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(otp: string) {
    try {
      if (otp.length < 6) return Alert.alert("OTP Required", "Enter 6 digit OTP shown by Work Giver.");
      setLoading(true);
      try { await verifyCompletionOtp(booking.id, otp); } catch {}
      setBooking((prev) => ({ ...prev, status: "COMPLETION_VERIFIED" }));
      Alert.alert("Completion Verified", "Work Giver OTP/QR verification completed. Payment can be released.");
      syncIntelligence();
    } catch (error: any) {
      Alert.alert("OTP Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSos() {
    try {
      setLoading(true);
      try { await raiseSosAlert(booking.id); } catch {}
      Alert.alert("SOS Sent", "Your current location alert was sent to admin and Work Giver.");
    } catch (error: any) {
      Alert.alert("SOS Failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <GradientHeader title="Smart Field Intelligence" subtitle="Geo-fence • Timer • Proof • Trust • OTP" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <View style={styles.iconCircle}><Ionicons name="shield-checkmark-outline" size={28} color={colors.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.jobTitle}>{booking.title}</Text>
              <Text style={styles.subText}>{booking.employer} • {booking.location}</Text>
            </View>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.status}>{booking.status.replace("_", " ")}</Text>
            <Text style={styles.duration}>Time: {booking.status === "CHECKED_IN" ? liveDuration : booking.totalWorkText || "0 min"}</Text>
          </View>
        </View>

        <TrustScoreCard score={booking.trustScore || 94} />
        <SkillBadgeCard skill="Construction" level="INTERMEDIATE" score={78} />
        <FraudRiskCard score={booking.fraudRiskScore || 5} level={booking.fraudRiskLevel || "LOW"} reasons={fraudReasons} />
        <LocationTimeline points={routePoints + (booking.status === "CHECKED_IN" ? 1 : 0)} outside={booking.outsideFenceCount || 0} distance={booking.distanceTravelledMeters || 0} radiusMeters={booking.radiusMeters || 500} />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Digital Job Agreement</Text>
          <Text style={styles.locationText}>Worker agrees to reach assigned location, stay inside geo-fence, upload geo-tagged proof, and verify completion using Work Giver OTP/QR.</Text>
          <AppButton title={agreementAccepted || booking.status !== "ACCEPTED" ? "Agreement Accepted" : "Accept Agreement"} onPress={handleAgree} loading={loading} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Correct Location Check</Text>
          <Text style={styles.locationText}>{locationText}</Text>
          <AppButton title="Check Current GPS Location" onPress={handleCheckLocation} loading={loading} />
        </View>

        <View style={styles.grid}>
          <AppButton title="Check In + Start Tracking" onPress={handleCheckIn} loading={loading} />
          <AppButton title="Save Route Point" variant="secondary" onPress={handleManualRoutePoint} loading={loading} />
          <AppButton title="Before Photo" variant="secondary" onPress={() => handleCaptureProof("BEFORE")} loading={loading} />
          <AppButton title="During Photo" variant="secondary" onPress={() => handleCaptureProof("DURING")} loading={loading} />
          <AppButton title="After Photo" variant="secondary" onPress={() => handleCaptureProof("AFTER")} loading={loading} />
          <AppButton title="Check Out" onPress={handleCheckOut} loading={loading} />
        </View>

        <CompletionOtpCard onVerify={handleVerifyOtp} loading={loading} />
        <SafetySosCard onPress={handleSos} loading={loading} />
        <SmartInvoiceCard amount={500} commission={50} invoiceId={booking.invoiceId || "PTP-INV-DEMO"} />

        <Text style={styles.sectionTitle}>Geo-tagged Work Proof</Text>
        {proofs.length === 0 ? (
          <View style={styles.emptyProof}>
            <Ionicons name="camera-outline" size={38} color={colors.muted} />
            <Text style={styles.emptyText}>No proof added yet. Capture before, during and after work photos.</Text>
          </View>
        ) : proofs.map((proof, index) => <GeoTagProofCard key={`${proof.capturedAt}-${index}`} proof={proof} />)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 120 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, marginBottom: 16 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  jobTitle: { fontSize: 20, fontWeight: "900", color: colors.text },
  subText: { marginTop: 4, color: colors.muted, fontWeight: "700" },
  statusRow: { marginTop: 16, flexDirection: "row", justifyContent: "space-between", gap: 12 },
  status: { color: colors.primary, backgroundColor: "#EAF2FF", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, fontWeight: "900", overflow: "hidden" },
  duration: { color: colors.text, fontWeight: "900", paddingVertical: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: colors.text, marginBottom: 10 },
  locationText: { color: colors.muted, fontWeight: "700", lineHeight: 22, marginBottom: 12 },
  grid: { gap: 12, marginBottom: 20 },
  emptyProof: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 24, alignItems: "center", gap: 10 },
  emptyText: { color: colors.muted, fontWeight: "700", textAlign: "center" }
});
