import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { Allergy, MedicalHistory, Procedure } from "../../types";
import { formatDate } from "../../utils/dateUtils";
import { Badge } from "../common/Badge";

// ─── Medical History Card ─────────────────────────────────────────────────────
interface MedicalHistoryCardProps {
  item: MedicalHistory;
  onPress?: () => void;
  onDelete?: () => void;
}

const statusColor: Record<MedicalHistory["status"], string> = {
  active: "danger",
  chronic: "warning",
  managed: "info",
  resolved: "success",
};

export function MedicalHistoryCard({
  item,
  onPress,
  onDelete,
}: MedicalHistoryCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <Text style={styles.conditionName}>{item.condition_name}</Text>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="trash-outline" size={15} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.badges}>
        <Badge
          label={item.status}
          color={statusColor[item.status] as any}
          size="sm"
        />
        <Badge label={item.category} color="neutral" size="sm" />
      </View>
      {item.onset_date && (
        <Text style={styles.meta}>Since {formatDate(item.onset_date)}</Text>
      )}
      {item.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {item.notes}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Allergy Card ─────────────────────────────────────────────────────────────
interface AllergyCardProps {
  allergy: Allergy;
  onPress?: () => void;
  onDelete?: () => void;
}

const allergySeverityColor: Record<Allergy["severity"], string> = {
  mild: "success",
  moderate: "warning",
  severe: "danger",
  anaphylactic: "purple",
};

const allergySeverityBarColor: Record<Allergy["severity"], string> = {
  mild: Colors.secondary,
  moderate: Colors.warning,
  severe: Colors.danger,
  anaphylactic: Colors.accent,
};

export function AllergyCard({ allergy, onPress, onDelete }: AllergyCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: allergySeverityBarColor[allergy.severity] },
            ]}
          />
          <Text style={styles.conditionName}>{allergy.allergen}</Text>
        </View>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="trash-outline" size={15} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.badges}>
        <Badge
          label={allergy.severity}
          color={allergySeverityColor[allergy.severity] as any}
          size="sm"
        />
      </View>
      <Text style={styles.reaction}>Reaction: {allergy.reaction}</Text>
      {allergy.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {allergy.notes}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Procedure Card ───────────────────────────────────────────────────────────
interface ProcedureCardProps {
  procedure: Procedure;
  onPress?: () => void;
  onDelete?: () => void;
}

export function ProcedureCard({
  procedure,
  onPress,
  onDelete,
}: ProcedureCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <View style={[styles.iconCircle]}>
            <Ionicons name="medical" size={14} color={Colors.primary} />
          </View>
          <Text style={styles.conditionName}>{procedure.procedure_name}</Text>
        </View>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="trash-outline" size={15} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.meta}>{formatDate(procedure.procedure_date)}</Text>
      {procedure.facility && (
        <View style={styles.facilityRow}>
          <Ionicons
            name="business-outline"
            size={12}
            color={Colors.textMuted}
          />
          <Text style={styles.facility}>{procedure.facility}</Text>
        </View>
      )}
      {procedure.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {procedure.notes}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  conditionName: {
    fontSize: FontSize.base,
    fontWeight: "700",
    color: Colors.text,
    flex: 1,
  },
  badges: { flexDirection: "row", gap: Spacing.xs, marginBottom: Spacing.xs },
  meta: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  reaction: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  notes: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontStyle: "italic",
    lineHeight: 18,
  },
  facilityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: Spacing.xs,
  },
  facility: { fontSize: FontSize.xs, color: Colors.textMuted },
});
