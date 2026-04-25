// ─────────────────────────────────────────────────────────────────────────────
// Medicines Tab
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog";
import { EmptyState } from "@/src/components/common/EmptyState";
import { FAB } from "@/src/components/common/FAB";
import { LoadingState } from "@/src/components/common/LoadingState";
import { SegmentedControl } from "@/src/components/common/SegmentedControl";
import { MedicineCard } from "@/src/components/medicines/MedicineCard";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useMedications } from "@/src/hooks/useMedications";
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

export default function MedicinesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { medications, loading, refresh, toggleActive, remove } =
    useMedications();
  const [activeTab, setActiveTab] = useState(0); // 0=Active 1=Occasional 2=Past
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const chronic = medications.filter(
    (m) =>
      m.is_active === 1 &&
      (m.medication_type === "chronic" || m.medication_type === "lifetime"),
  );
  const occasional = medications.filter(
    (m) => m.is_active === 1 && m.medication_type === "occasional",
  );
  const past = medications.filter((m) => m.is_active === 0);

  const lists = [chronic, occasional, past];
  const current = lists[activeTab] ?? [];

  const emptyMessages = [
    {
      title: t("medicines.noChronicMeds"),
      desc: t("medicines.addChronicDesc"),
    },
    {
      title: t("medicines.noOccasionalMeds"),
      desc: t("medicines.addOccasionalDesc"),
    },
    {
      title: t("medicines.noPastMeds"),
      desc: t("medicines.addPastDesc"),
    },
  ];

  if (loading) return <LoadingState />;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>{t("medicines.title")}</Text>
          <View style={styles.countRow}>
            <Badge
              label={`${chronic.length} ${t("medicines.chronic").toLowerCase()}`}
              color="purple"
              size="sm"
            />
            <Badge
              label={`${occasional.length} ${t("medicines.prn")}`}
              color="warning"
              size="sm"
            />
          </View>
        </View>
        <SegmentedControl
          options={[
            t("medicines.chronic"),
            t("medicines.prn"),
            t("medicines.past"),
          ]}
          selectedIndex={activeTab}
          onChange={setActiveTab}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor={Colors.accentLight}
          />
        }
      >
        {current.length === 0 ? (
          <EmptyState
            icon="medical-outline"
            title={emptyMessages[activeTab].title}
            description={emptyMessages[activeTab].desc}
          />
        ) : (
          current.map((med) => (
            <MedicineCard
              key={med.id}
              medication={med}
              onPress={() =>
                router.push({
                  pathname: "/modals/medicine-detail",
                  params: { id: med.id },
                })
              }
              onToggleActive={(active) => toggleActive(med.id, active)}
              onDelete={() => setDeleteTarget(med.id)}
            />
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB
        onPress={() => router.push("/modals/add-medicine")}
        color={Colors.accent}
      />

      <ConfirmDialog
        visible={deleteTarget !== null}
        title={t("common.deleteConfirmTitle")}
        message={t("medicineDetail.deleteConfirm")}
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: -0.5,
  },
  countRow: { flexDirection: "row", gap: Spacing.xs },
  content: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: 100,
  },
});
