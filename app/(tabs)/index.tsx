// ─────────────────────────────────────────────────────────────────────────────
// Home Tab – Health dashboard overview
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { Card } from "@/src/components/common/Card";
import { LoadingState } from "@/src/components/common/LoadingState";
import { GreetingHeader } from "@/src/components/home/GreetingHeader";
import { HealthIndicatorsCard } from "@/src/components/home/HealthIndicatorsCard";
import { LabSummaryCard } from "@/src/components/home/LabSummaryCard";
import { MedicineSummaryCard } from "@/src/components/home/MedicineSummaryCard";
import { QuickActionsGrid } from "@/src/components/home/QuickActionsGrid";
import { ReminderWidget } from "@/src/components/home/ReminderWidget";
import { VitalsSummaryCard } from "@/src/components/home/VitalsSummaryCard";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Spacing } from "@/src/constants/theme";
import { useEvents } from "@/src/hooks/useEvents";
import { useLabs } from "@/src/hooks/useLabs";
import { useMedications } from "@/src/hooks/useMedications";
import { useProfile } from "@/src/hooks/useProfile";
import { useReminders } from "@/src/hooks/useReminders";
import { useVitals } from "@/src/hooks/useVitals";
import "@/src/i18n";
import type { HealthEvent } from "@/src/types";
import { formatDate } from "@/src/utils/dateUtils";
import { getBMICategory, getBPCategory } from "@/src/utils/healthCalculations";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function RecentEventCard({ event }: { event: HealthEvent }) {
  const severityColor: Record<HealthEvent["severity"], string> = {
    mild: Colors.secondary,
    moderate: Colors.warning,
    severe: Colors.danger,
    critical: Colors.accent,
  };

  return (
    <View style={styles.eventRow}>
      <View
        style={[
          styles.eventDot,
          { backgroundColor: severityColor[event.severity] },
        ]}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.eventType}>{event.disturbance_type}</Text>
        <Text style={styles.eventDate}>{formatDate(event.event_date)}</Text>
      </View>
      <Badge
        label={event.severity}
        color={
          event.severity === "mild"
            ? "success"
            : event.severity === "moderate"
              ? "warning"
              : event.severity === "severe"
                ? "danger"
                : "purple"
        }
        size="sm"
      />
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile } = useProfile();
  const {
    vitals,
    loading: vitalsLoading,
    refresh: refreshVitals,
  } = useVitals(7);
  const { labs, loading: labsLoading, refresh: refreshLabs } = useLabs(5);
  const {
    medications,
    loading: medsLoading,
    refresh: refreshMeds,
  } = useMedications();
  const {
    reminders,
    loading: remindersLoading,
    refresh: refreshReminders,
  } = useReminders(true, 5);
  const {
    events,
    loading: eventsLoading,
    refresh: refreshEvents,
  } = useEvents(5);

  const isLoading = vitalsLoading || labsLoading || medsLoading;

  const onRefresh = async () => {
    await Promise.all([
      refreshVitals(),
      refreshLabs(),
      refreshMeds(),
      refreshReminders(),
      refreshEvents(),
    ]);
  };

  const quickActions = [
    {
      id: "vitals",
      label: t("home.addVitals"),
      icon: "pulse-outline" as const,
      color: Colors.primary,
      bgColor: Colors.primaryLight,
      onPress: () => router.push("/modals/add-vitals"),
    },
    {
      id: "lab",
      label: t("home.addLab"),
      icon: "flask-outline" as const,
      color: Colors.chartOrange,
      bgColor: Colors.warningLight,
      onPress: () => router.push("/modals/add-lab"),
    },
    {
      id: "medicine",
      label: t("home.addMedicine"),
      icon: "medical-outline" as const,
      color: Colors.accent,
      bgColor: Colors.accentLight,
      onPress: () => router.push("/modals/add-medicine"),
    },
    {
      id: "event",
      label: t("home.logEvent"),
      icon: "warning-outline" as const,
      color: Colors.danger,
      bgColor: Colors.dangerLight,
      onPress: () => router.push("/modals/add-event"),
    },
  ];

  const latestVital = vitals[0] ?? null;
  const bpCat =
    latestVital?.systolic && latestVital?.diastolic
      ? getBPCategory(latestVital.systolic, latestVital.diastolic)
      : null;
  const bmiCat = latestVital?.bmi ? getBMICategory(latestVital.bmi) : null;
  const activeMeds = medications.filter((m) => m.is_active === 1);

  if (isLoading) return <LoadingState />;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Greeting */}
        <GreetingHeader
          name={profile?.name ?? undefined}
          onAboutPress={() => router.push("/modals/about")}
          onProfilePress={() => router.push("/(tabs)/profile")}
        />

        {/* Health Snapshot Row */}
        <View style={styles.snapshotRow}>
          {latestVital?.bmi && bmiCat && (
            <View
              style={[
                styles.snapshotCard,
                { backgroundColor: Colors.secondaryLight },
              ]}
            >
              <Text style={styles.snapshotLabel}>BMI</Text>
              <Text
                style={[styles.snapshotValue, { color: Colors.secondaryDark }]}
              >
                {latestVital.bmi.toFixed(1)}
              </Text>
              <Text style={styles.snapshotSub}>
                {bmiCat === "normal"
                  ? t("home.normal")
                  : bmiCat === "overweight"
                    ? t("home.overweight")
                    : bmiCat === "obese"
                      ? t("home.obese")
                      : t("home.underweight")}
              </Text>
            </View>
          )}
          {latestVital?.systolic && latestVital?.diastolic && bpCat && (
            <View
              style={[
                styles.snapshotCard,
                {
                  backgroundColor:
                    bpCat === "normal"
                      ? Colors.secondaryLight
                      : bpCat === "elevated"
                        ? Colors.warningLight
                        : Colors.dangerLight,
                },
              ]}
            >
              {/*  */}
              <Text style={styles.snapshotLabel}>
                {t("home.bloodPressure")}
              </Text>
              <Text
                style={[
                  styles.snapshotValue,
                  {
                    color:
                      bpCat === "normal"
                        ? Colors.secondaryDark
                        : bpCat === "elevated"
                          ? "#92400E"
                          : Colors.danger,
                  },
                ]}
              >
                {latestVital.systolic}/{latestVital.diastolic}
              </Text>
              <Text style={styles.snapshotSub}>mmHg</Text>
            </View>
          )}
          <View
            style={[
              styles.snapshotCard,
              { backgroundColor: Colors.accentLight },
            ]}
          >
            <Text style={styles.snapshotLabel}>{t("tabs.medicines")}</Text>
            <Text style={[styles.snapshotValue, { color: Colors.accent }]}>
              {activeMeds.length}
            </Text>
            <Text style={styles.snapshotSub}>
              {t("tabs.medicines").toLowerCase()}
            </Text>
          </View>
          <View
            style={[
              styles.snapshotCard,
              { backgroundColor: Colors.primaryLight },
            ]}
          >
            <Text style={styles.snapshotLabel}>{t("history.events")}</Text>
            <Text style={[styles.snapshotValue, { color: Colors.primary }]}>
              {events.length}
            </Text>
            <Text style={styles.snapshotSub}>
              {t("history.events").toLowerCase()}
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <QuickActionsGrid actions={quickActions} />

        {/* Reminders */}
        {reminders.length > 0 && (
          <ReminderWidget
            reminders={reminders}
            onPress={() => router.push("/modals/add-reminder")}
          />
        )}

        {/* Health Indicators (from latest vital) */}
        {latestVital && (
          <HealthIndicatorsCard vital={latestVital} profile={profile} />
        )}

        {/* Vitals Summary */}
        {vitals.length > 0 ? (
          <VitalsSummaryCard
            vitals={vitals}
            onPress={() => router.push("/(tabs)/tracker")}
          />
        ) : (
          <Card style={styles.emptyCard} padding={Spacing.xl}>
            <Text style={styles.emptyTitle}>{t("tracker.noVitals")}</Text>
            <Text style={styles.emptyDesc}>{t("tracker.addFirstVitals")}</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push("/modals/add-vitals")}
            >
              <Ionicons name="add-circle" size={16} color={Colors.primary} />
              <Text style={styles.emptyBtnText}>{t("tracker.addVitals")}</Text>
            </TouchableOpacity>
          </Card>
        )}

        {/* Lab Summary */}
        {labs.length > 0 ? (
          <LabSummaryCard
            labs={labs}
            onPress={() => router.push("/(tabs)/tracker")}
          />
        ) : null}

        {/* Medicines Summary */}
        <MedicineSummaryCard
          medications={medications}
          onPress={() => router.push("/(tabs)/medicines")}
        />

        {/* Recent Events */}
        {events.length > 0 && (
          <Card style={styles.eventsCard}>
            {/*  */}
            <Text style={styles.sectionTitle}>{t("home.recentEvents")}</Text>
            {events.slice(0, 3).map((event) => (
              <RecentEventCard key={event.id} event={event} />
            ))}
            <TouchableOpacity
              style={styles.viewAllBtn}
              onPress={() => router.push("/(tabs)/history")}
            >
              {/*  */}
              <Text style={styles.viewAllText}>{t("home.viewAll")}</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          </Card>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { paddingBottom: 16 },
  snapshotRow: {
    flexDirection: "row",
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  snapshotCard: {
    flex: 1,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    alignItems: "center",
    minWidth: 70,
  },
  snapshotLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    fontWeight: "600",
    textAlign: "center",
  },
  snapshotValue: {
    fontSize: FontSize.lg,
    fontWeight: "800",
    marginVertical: 2,
  },
  snapshotSub: {
    fontSize: 9,
    color: Colors.textMuted,
    textAlign: "center",
  },
  emptyCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: FontSize.base,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  emptyDesc: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
  emptyBtnText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: "600",
  },
  eventsCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  eventDot: { width: 8, height: 8, borderRadius: 4 },
  eventType: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  eventDate: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 1 },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    paddingTop: Spacing.sm,
  },
  viewAllText: { fontSize: FontSize.xs, color: Colors.textMuted },
  bottomPad: { height: 16 },
});
