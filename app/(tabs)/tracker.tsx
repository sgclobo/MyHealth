// ─────────────────────────────────────────────────────────────────────────────
// Tracker Tab – Vitals & Laboratory data
// ─────────────────────────────────────────────────────────────────────────────
import { BPChart, TrendChart } from "@/src/components/charts/TrendChart";
import { Card } from "@/src/components/common/Card";
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog";
import { EmptyState } from "@/src/components/common/EmptyState";
import { FAB } from "@/src/components/common/FAB";
import { LoadingState } from "@/src/components/common/LoadingState";
import { SegmentedControl } from "@/src/components/common/SegmentedControl";
import { LabCard } from "@/src/components/tracker/LabCard";
import { VitalsCard } from "@/src/components/tracker/VitalsCard";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useLabs } from "@/src/hooks/useLabs";
import { useVitals } from "@/src/hooks/useVitals";
import { formatDate } from "@/src/utils/dateUtils";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Vitals sub-screen ───────────────────────────────────────────────────────
function VitalsSection() {
  const router = useRouter();
  const { t } = useTranslation();
  const { vitals, loading, refresh, remove } = useVitals();
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const weightData = vitals
    .filter((v) => v.weight)
    .slice(0, 10)
    .reverse()
    .map((v) => ({ value: v.weight!, label: formatDate(v.date).slice(4, 9) }));

  const bpData = vitals
    .filter((v) => v.systolic && v.diastolic)
    .slice(0, 10)
    .reverse()
    .map((v) => ({ systolic: v.systolic!, diastolic: v.diastolic! }));

  const glucoseData = vitals
    .filter((v) => v.blood_sugar)
    .slice(0, 10)
    .reverse()
    .map((v) => ({ value: v.blood_sugar! }));

  if (loading) return <LoadingState />;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Trend charts */}
        {weightData.length >= 2 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t("tracker.weightTrend")}</Text>
            <TrendChart
              data={weightData}
              color={Colors.chartGreen}
              width={300}
              height={90}
              showDots
              showLabels
            />
          </Card>
        )}

        {bpData.length >= 2 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t("tracker.bpTrend")}</Text>
            <BPChart data={bpData} width={300} height={90} />
          </Card>
        )}

        {glucoseData.length >= 2 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t("tracker.glucoseTrend")}</Text>
            <TrendChart
              data={glucoseData}
              color={Colors.chartBlue}
              width={300}
              height={90}
              showDots
            />
          </Card>
        )}

        {/* BMI Trend chart */}
        {vitals
          .filter((v) => v.bmi)
          .slice(0, 10)
          .reverse().length >= 2 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t("home.bmi")} Trend</Text>
            <TrendChart
              data={vitals
                .filter((v) => v.bmi)
                .slice(0, 10)
                .reverse()
                .map((v) => ({ value: v.bmi! }))}
              color={Colors.chartPurple}
              width={300}
              height={90}
              showDots
            />
          </Card>
        )}

        {/* Records */}
        <Text style={styles.sectionLabel}>
          {t("tracker.vitals")} ({vitals.length})
        </Text>

        {vitals.length === 0 ? (
          <EmptyState
            icon="pulse-outline"
            title={t("tracker.noVitals")}
            description={t("tracker.addFirstVitals")}
          />
        ) : (
          vitals.map((v) => (
            <VitalsCard
              key={v.id}
              vital={v}
              onPress={() =>
                router.push({
                  pathname: "/modals/vitals-detail",
                  params: { id: v.id },
                })
              }
              onDelete={() => setDeleteTarget(v.id)}
            />
          ))
        )}
      </ScrollView>

      <FAB onPress={() => router.push("/modals/add-vitals")} />

      <ConfirmDialog
        visible={deleteTarget !== null}
        title={t("common.deleteConfirmTitle")}
        message={t("vitalsDetail.deleteConfirm")}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={async () => {
          if (deleteTarget !== null) {
            await remove(deleteTarget);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

// ─── Lab sub-screen ───────────────────────────────────────────────────────────
function LabSection() {
  const router = useRouter();
  const { t } = useTranslation();
  const { labs, loading, refresh, remove } = useLabs();
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const cholTrend = labs
    .filter((l) => l.total_cholesterol)
    .slice(0, 7)
    .reverse()
    .map((l) => ({
      value: l.total_cholesterol!,
      label: formatDate(l.test_date).slice(4, 9),
    }));

  if (loading) return <LoadingState />;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor={Colors.primary}
          />
        }
      >
        {cholTrend.length >= 2 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>
              {t("labDetail.totalCholesterol")} Trend
            </Text>
            <TrendChart
              data={cholTrend}
              color={Colors.chartOrange}
              width={300}
              height={90}
              showDots
              showLabels
            />
          </Card>
        )}

        <Text style={styles.sectionLabel}>
          {t("tracker.labs")} ({labs.length})
        </Text>

        {labs.length === 0 ? (
          <EmptyState
            icon="flask-outline"
            title={t("tracker.noLabs")}
            description={t("tracker.addFirstLabs")}
          />
        ) : (
          labs.map((lab) => (
            <LabCard
              key={lab.id}
              lab={lab}
              onPress={() =>
                router.push({
                  pathname: "/modals/lab-detail",
                  params: { id: lab.id },
                })
              }
              onDelete={() => setDeleteTarget(lab.id)}
            />
          ))
        )}
      </ScrollView>

      <FAB
        onPress={() => router.push("/modals/add-lab")}
        color={Colors.chartOrange}
      />

      <ConfirmDialog
        visible={deleteTarget !== null}
        title={t("common.deleteConfirmTitle")}
        message={t("labDetail.deleteConfirm")}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={async () => {
          if (deleteTarget !== null) {
            await remove(deleteTarget);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

// ─── Main Tracker Screen ──────────────────────────────────────────────────────
export default function TrackerScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>{t("tracker.title")}</Text>
        <SegmentedControl
          options={[t("tracker.vitals"), t("tracker.labs")]}
          selectedIndex={activeTab}
          onChange={setActiveTab}
          style={styles.segmented}
        />
      </View>

      <View style={styles.body}>
        {activeTab === 0 ? <VitalsSection /> : <LabSection />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: -0.5,
  },
  segmented: {},
  body: { flex: 1 },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: 100,
  },
  chartCard: {
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  chartTitle: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
