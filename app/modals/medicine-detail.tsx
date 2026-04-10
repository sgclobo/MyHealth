// ─────────────────────────────────────────────────────────────────────────────
// app/modals/medicine-detail.tsx — Medication Detail View
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useMedications } from "@/src/hooks/useMedications";
import { formatDate } from "@/src/utils/dateUtils";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const ROUTE_LABELS: Record<string, string> = {
  oral: "Oral",
  topical: "Topical",
  injectable: "Injectable",
  inhaled: "Inhaled",
  sublingual: "Sublingual",
  other: "Other",
};

const TYPE_LABELS: Record<string, string> = {
  chronic: "Chronic",
  lifetime: "Lifetime",
  occasional: "Occasional",
};

const TYPE_COLORS: Record<string, string> = {
  chronic: Colors.primary,
  lifetime: Colors.accent,
  occasional: Colors.secondary,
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
  const { medications, update, remove } = useMedications();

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
    Alert.alert("Stop Medication", `Mark "${item.name}" as stopped?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Stop",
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
    ]);
  }, [item]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      "Delete Medication",
      "Permanently remove this medication record?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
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
        <ModalHeader title="Medication" />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: Colors.textSecondary }}>Record not found.</Text>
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
      <ModalHeader title="Medication" right={editBtn} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Name & type header */}
        <View style={styles.nameCard}>
          <Text style={styles.medName}>{item.name}</Text>
          <View style={styles.badgeRow}>
            <Badge
              label={TYPE_LABELS[item.medication_type] ?? item.medication_type}
              color={TYPE_COLORS[item.medication_type] ?? Colors.primary}
            />
            <Badge
              label={item.is_active ? "Active" : "Stopped"}
              color={item.is_active ? Colors.success : Colors.textTertiary}
            />
          </View>
        </View>

        {/* Active toggle */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Active</Text>
          <Switch
            value={!!item.is_active}
            onValueChange={handleToggleActive}
            trackColor={{ true: Colors.success, false: Colors.borderLight }}
            thumbColor={Colors.surface}
          />
        </View>

        <Section title="Dosage">
          <Row label="Dose" value={item.dose} />
          <Row label="Frequency" value={item.frequency} />
          <Row label="Route" value={ROUTE_LABELS[item.route] ?? item.route} />
        </Section>

        {(item.reason || item.prescribing_doctor) && (
          <Section title="Prescription">
            <Row label="Indication / Reason" value={item.reason} />
            <Row label="Prescribing Doctor" value={item.prescribing_doctor} />
          </Section>
        )}

        <Section title="Dates">
          <Row label="Start Date" value={formatDate(item.start_date)} />
          {item.end_date && (
            <Row label="End / Stop Date" value={formatDate(item.end_date)} />
          )}
        </Section>

        {item.notes && (
          <Section title="Notes">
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
              Mark as Stopped
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
          <Text style={styles.deleteText}>Delete Medication</Text>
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
