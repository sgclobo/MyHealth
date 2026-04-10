import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { Medication } from "../../types";
import { formatDate } from "../../utils/dateUtils";
import { Badge } from "../common/Badge";

interface MedicineCardProps {
  medication: Medication;
  onPress?: () => void;
  onToggleActive?: (active: boolean) => void;
  onDelete?: () => void;
}

const typeColor: Record<Medication["medication_type"], string> = {
  chronic: "purple",
  lifetime: "primary",
  occasional: "warning",
};

const routeIcon: Record<Medication["route"], keyof typeof Ionicons.glyphMap> = {
  oral: "medical-outline",
  topical: "hand-left-outline",
  injectable: "fitness-outline",
  inhaled: "cloud-outline",
  sublingual: "water-outline",
  other: "ellipsis-horizontal-circle-outline",
};

export function MedicineCard({
  medication,
  onPress,
  onToggleActive,
  onDelete,
}: MedicineCardProps) {
  const isActive = medication.is_active === 1;

  return (
    <TouchableOpacity
      style={[styles.card, !isActive && styles.inactiveCard]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.iconRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: isActive
                  ? Colors.accentLight
                  : Colors.borderLight,
              },
            ]}
          >
            <Ionicons
              name={routeIcon[medication.route] ?? "medical-outline"}
              size={18}
              color={isActive ? Colors.accent : Colors.textMuted}
            />
          </View>
          <View style={styles.nameBlock}>
            <Text style={[styles.name, !isActive && styles.inactiveText]}>
              {medication.name}
            </Text>
            <Text style={styles.dose}>
              {medication.dose} · {medication.frequency}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {onToggleActive && (
            <Switch
              value={isActive}
              onValueChange={onToggleActive}
              trackColor={{ false: Colors.border, true: Colors.accentLight }}
              thumbColor={isActive ? Colors.accent : Colors.textMuted}
              style={styles.switch}
            />
          )}
          {onDelete && (
            <TouchableOpacity
              onPress={onDelete}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <Ionicons
                name="trash-outline"
                size={15}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.details}>
        <Badge
          label={medication.medication_type}
          color={typeColor[medication.medication_type] as any}
          size="sm"
        />
        <Badge label={medication.route} color="neutral" size="sm" />
        {!isActive && <Badge label="Stopped" color="neutral" size="sm" />}
      </View>

      {medication.reason && (
        <Text style={styles.reason} numberOfLines={1}>
          For: {medication.reason}
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Since {formatDate(medication.start_date)}
          {medication.prescribing_doctor &&
            ` · Dr. ${medication.prescribing_doctor}`}
        </Text>
      </View>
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  inactiveCard: { opacity: 0.7, borderColor: Colors.borderLight },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  nameBlock: { flex: 1 },
  name: { fontSize: FontSize.base, fontWeight: "700", color: Colors.text },
  inactiveText: { color: Colors.textMuted },
  dose: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  actions: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  switch: { transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }] },
  details: { flexDirection: "row", gap: Spacing.xs, marginBottom: Spacing.sm },
  reason: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  footer: {
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  footerText: { fontSize: FontSize.xs, color: Colors.textMuted },
});
