// ─────────────────────────────────────────────────────────────────────────────
// app/modals/medicine-detail.tsx — Medication Detail View
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useMedications } from "@/src/hooks/useMedications";
import "@/src/i18n";
import { formatDate } from "@/src/utils/dateUtils";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type BadgeColorValue =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

const TYPE_COLORS: Record<string, BadgeColorValue> = {
  chronic: "primary",
  lifetime: "purple",
  occasional: "success",
};

function Row({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value == null || value === "") return null;
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  label: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  value: {
    fontSize: FontSize.base,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "right",
    flex: 1,
  },
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: Spacing.base }}>
      <Text style={sectionStyles.title}>{title}</Text>
      <View style={sectionStyles.card}>{children}</View>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  title: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    ...Shadow.sm,
  },
});

export default function MedicineDetailModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { medications, update, remove } = useMedications();

  const ROUTE_LABELS: Record<string, string> = {
    oral: t("addMedicine.routeOral"),
    topical: t("addMedicine.routeTopical"),
    injectable: t("addMedicine.routeInjectable"),
    inhaled: t("addMedicine.routeInhaled"),
    sublingual: t("addMedicine.routeSublingual"),
    other: t("addMedicine.routeOther"),
  };

  const TYPE_LABELS: Record<string, string> = {
    chronic: t("addMedicine.typeChronic"),
    lifetime: t("addMedicine.typeLifetime"),
    occasional: t("addMedicine.typeOccasional"),
  };

  const item = medications.find((m) => m.id === Number(id)) ?? null;

  const handleEdit = useCallback(() => {
    router.push({ pathname: "/modals/add-medicine", params: { id } });
  }, [id]);

  const handleToggleActive = useCallback(async () => {
    if (!item) return;
    await update(item.id, { ...item, is_active: item.is_active ? 0 : 1 });
  }, [item]);

  const handleStop = useCallback(() => {
    if (!item) return;
    Alert.alert(
      t("medicineDetail.stopMedication"),
      `${t("medicineDetail.stopConfirm").replace("?", "")} "${item.name}"?`,
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.confirm"),
          style: "destructive",
          onPress: async () => {
            await update(item.id, {
              ...item,
              is_active: 0,
              end_date: new Date().toISOString(),
            });
            router.back();
          },
        },
      ],
    );
  }, [item]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      t("medicineDetail.deleteMedicine"),
      t("medicineDetail.deleteConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            await remove(Number(id));
            router.back();
          },
        },
      ],
    );
  }, [id]);

  if (!item) {
    return (
      <View style={styles.flex}>
        <ModalHeader title={t("medicineDetail.title")} />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: Colors.textSecondary }}>
            {t("medicineDetail.notFound")}
          </Text>
        </View>
      </View>
    );
  }

  const editBtn = (
    <TouchableOpacity onPress={handleEdit} style={styles.editBtn}>
      <Ionicons name="create-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.flex}>
      <ModalHeader title={t("medicineDetail.title")} right={editBtn} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Name & type header */}
        <View style={styles.nameCard}>
          <Text style={styles.medName}>{item.name}</Text>
          <View style={styles.badgeRow}>
            <Badge
              label={TYPE_LABELS[item.medication_type] ?? item.medication_type}
              color={TYPE_COLORS[item.medication_type] ?? "primary"}
            />
            <Badge
              label={
                item.is_active
                  ? t("medicineDetail.activeLabel")
                  : t("common.no")
              }
              color={item.is_active ? "success" : "neutral"}
            />
          </View>
        </View>

        {/* Active toggle */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            {t("medicineDetail.activeLabel")}
          </Text>
          <Switch
            value={!!item.is_active}
            onValueChange={handleToggleActive}
            trackColor={{ true: Colors.success, false: Colors.borderLight }}
            thumbColor={Colors.surface}
          />
        </View>

        <Section title={t("medicineDetail.dosageSection")}>
          <Row label={t("medicineDetail.dose")} value={item.dose} />
          <Row label={t("medicineDetail.frequency")} value={item.frequency} />
          <Row
            label={t("medicineDetail.route")}
            value={ROUTE_LABELS[item.route] ?? item.route}
          />
        </Section>

        {(item.reason || item.prescribing_doctor) && (
          <Section title={t("medicineDetail.prescriptionSection")}>
            <Row label={t("medicineDetail.reason")} value={item.reason} />
            <Row
              label={t("medicineDetail.doctor")}
              value={item.prescribing_doctor}
            />
          </Section>
        )}

        <Section title={t("medicineDetail.datesSection")}>
          <Row
            label={t("medicineDetail.startDate")}
            value={formatDate(item.start_date)}
          />
          {item.end_date && (
            <Row
              label={t("medicineDetail.endDate")}
              value={formatDate(item.end_date)}
            />
          )}
        </Section>

        {item.notes && (
          <Section title={t("common.notes")}>
            <Text style={styles.notesText}>{item.notes}</Text>
          </Section>
        )}

        {/* Actions */}
        {!!item.is_active && (
          <TouchableOpacity style={styles.stopBtn} onPress={handleStop}>
            <Ionicons
              name="stop-circle-outline"
              size={16}
              color={Colors.warning}
            />
            <Text style={[styles.actionText, { color: Colors.warning }]}>
              {t("medicineDetail.markAsStopped")}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
          <Text style={styles.deleteText}>
            {t("medicineDetail.deleteMedicine")}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 60 },
  nameCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.sm,
    gap: Spacing.sm,
  },
  medName: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  badgeRow: { flexDirection: "row", gap: Spacing.xs },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.sm,
  },
  toggleLabel: {
    fontSize: FontSize.base,
    fontWeight: "600",
    color: Colors.text,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  notesText: {
    fontSize: FontSize.base,
    color: Colors.text,
    lineHeight: 22,
    paddingVertical: Spacing.sm,
  },
  stopBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  actionText: { fontSize: FontSize.sm, fontWeight: "600" },
  deleteText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontWeight: "600",
  },
});
