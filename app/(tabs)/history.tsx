// ─────────────────────────────────────────────────────────────────────────────
// History Tab – Events, Medical History, Allergies, Procedures
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ConfirmDialog } from "@/src/components/common/ConfirmDialog";
import { EmptyState } from "@/src/components/common/EmptyState";
import { FAB } from "@/src/components/common/FAB";
import { LoadingState } from "@/src/components/common/LoadingState";
import { SegmentedControl } from "@/src/components/common/SegmentedControl";
import { EventCard } from "@/src/components/history/EventCard";
import {
    AllergyCard,
    MedicalHistoryCard,
    ProcedureCard,
} from "@/src/components/history/HistoryCards";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useEvents } from "@/src/hooks/useEvents";
import { useHistory } from "@/src/hooks/useHistory";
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

export default function HistoryScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(0); // 0=Events 1=History 2=Allergies 3=Procedures
  const [deleteTarget, setDeleteTarget] = useState<{
    type: string;
    id: number;
  } | null>(null);

  const {
    events,
    loading: eventsLoading,
    refresh: refreshEvents,
    remove: removeEvent,
  } = useEvents();
  const {
    history,
    allergies,
    procedures,
    loading: historyLoading,
    refresh: refreshHistory,
    deleteHistory,
    deleteAllergy,
    deleteProcedure,
  } = useHistory();

  const isLoading = eventsLoading || historyLoading;

  const onRefresh = async () => {
    await Promise.all([refreshEvents(), refreshHistory()]);
  };

  const fabRoutes = [
    "/modals/add-event",
    "/modals/add-medical-history",
    "/modals/add-allergy",
    "/modals/add-procedure",
  ] as const;

  const fabColors = [
    Colors.danger,
    Colors.primary,
    Colors.warning,
    Colors.secondary,
  ];

  const handleDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "event") await removeEvent(deleteTarget.id);
    if (deleteTarget.type === "history") await deleteHistory(deleteTarget.id);
    if (deleteTarget.type === "allergy") await deleteAllergy(deleteTarget.id);
    if (deleteTarget.type === "procedure")
      await deleteProcedure(deleteTarget.id);
    setDeleteTarget(null);
  };

  if (isLoading) return <LoadingState />;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>{t("history.title")}</Text>
          <View style={styles.badges}>
            <Badge
              label={`${events.length} ${t("history.events").toLowerCase()}`}
              color="danger"
              size="sm"
            />
            <Badge
              label={`${allergies.length} ${t("history.allergies").toLowerCase()}`}
              color="warning"
              size="sm"
            />
          </View>
        </View>
        <SegmentedControl
          options={[
            t("history.events"),
            t("history.medicalHistory"),
            t("history.allergies"),
            t("history.procedures"),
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
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Health Events */}
        {activeTab === 0 &&
          (events.length === 0 ? (
            <EmptyState
              icon="warning-outline"
              title={t("history.noEvents")}
              description={t("history.noEventsDesc")}
            />
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() =>
                  router.push({
                    pathname: "/modals/event-detail",
                    params: { id: event.id },
                  })
                }
                onDelete={() =>
                  setDeleteTarget({ type: "event", id: event.id })
                }
              />
            ))
          ))}

        {/* Medical History */}
        {activeTab === 1 &&
          (history.length === 0 ? (
            <EmptyState
              icon="document-text-outline"
              title={t("history.noHistory")}
              description={t("history.noHistoryDesc")}
            />
          ) : (
            history.map((item) => (
              <MedicalHistoryCard
                key={item.id}
                item={item}
                onDelete={() =>
                  setDeleteTarget({ type: "history", id: item.id })
                }
              />
            ))
          ))}

        {/* Allergies */}
        {activeTab === 2 &&
          (allergies.length === 0 ? (
            <EmptyState
              icon="alert-circle-outline"
              title={t("history.noAllergies")}
              description={t("history.noAllergiesDesc")}
            />
          ) : (
            allergies.map((allergy) => (
              <AllergyCard
                key={allergy.id}
                allergy={allergy}
                onDelete={() =>
                  setDeleteTarget({ type: "allergy", id: allergy.id })
                }
              />
            ))
          ))}

        {/* Procedures */}
        {activeTab === 3 &&
          (procedures.length === 0 ? (
            <EmptyState
              icon="cut-outline"
              title={t("history.noProcedures")}
              description={t("history.noProceduresDesc")}
            />
          ) : (
            procedures.map((proc) => (
              <ProcedureCard
                key={proc.id}
                procedure={proc}
                onDelete={() =>
                  setDeleteTarget({ type: "procedure", id: proc.id })
                }
              />
            ))
          ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB
        onPress={() => router.push(fabRoutes[activeTab])}
        color={fabColors[activeTab]}
      />

      <ConfirmDialog
        visible={deleteTarget !== null}
        title={t("common.deleteConfirmTitle")}
        message={t("common.deleteConfirmMessage")}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={handleDelete}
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
  badges: { flexDirection: "row", gap: Spacing.xs },
  content: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: 100,
  },
});
