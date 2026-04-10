import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { VitalSign } from "../../types";
import { formatDateTime } from "../../utils/dateUtils";
import {
    getBMICategory,
    getBMILabel,
    getBPCategory,
    getBPLabel,
    getBPString,
    getWeightToHeightLabel,
    getWeightToHeightStatus,
    getWHtRLabel,
    getWHtRStatus,
} from "../../utils/healthCalculations";
import { Badge } from "../common/Badge";

interface VitalsCardProps {
  vital: VitalSign;
  onPress?: () => void;
  onDelete?: () => void;
}

export function VitalsCard({ vital, onPress, onDelete }: VitalsCardProps) {
  const bpCat =
    vital.systolic && vital.diastolic
      ? getBPCategory(vital.systolic, vital.diastolic)
      : null;

  function bpColor(cat: ReturnType<typeof getBPCategory> | null) {
    if (!cat || cat === "normal") return "success";
    if (cat === "elevated") return "warning";
    return "danger";
  }

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <Text style={styles.date}>{formatDateTime(vital.date)}</Text>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statsGrid}>
        {vital.systolic && vital.diastolic && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.dangerLight }]}
          >
            <Text style={styles.statLabel}>Blood Pressure</Text>
            <Text style={[styles.statValue, { color: Colors.dangerDark }]}>
              {getBPString(vital.systolic, vital.diastolic)}
            </Text>
            <Text style={styles.statUnit}>mmHg</Text>
            {bpCat && (
              <Badge
                label={getBPLabel(bpCat)}
                color={bpColor(bpCat) as any}
                size="sm"
              />
            )}
          </View>
        )}

        {vital.weight && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.secondaryLight }]}
          >
            <Text style={styles.statLabel}>Weight</Text>
            <Text style={[styles.statValue, { color: Colors.secondaryDark }]}>
              {vital.weight.toFixed(1)}
            </Text>
            <Text style={styles.statUnit}>kg</Text>
          </View>
        )}

        {vital.blood_sugar && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.primaryLight }]}
          >
            <Text style={styles.statLabel}>Blood Sugar</Text>
            <Text style={[styles.statValue, { color: Colors.primaryDark }]}>
              {vital.blood_sugar.toFixed(0)}
            </Text>
            <Text style={styles.statUnit}>mg/dL</Text>
          </View>
        )}

        {vital.pulse && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.accentLight }]}
          >
            <Text style={styles.statLabel}>Pulse</Text>
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {vital.pulse}
            </Text>
            <Text style={styles.statUnit}>bpm</Text>
          </View>
        )}

        {vital.waist_to_height_ratio != null && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.warningLight }]}
          >
            <Text style={styles.statLabel}>WHtR</Text>
            <Text style={[styles.statValue, { color: "#92400E" }]}>
              {vital.waist_to_height_ratio.toFixed(3)}
            </Text>
            <Badge
              label={getWHtRLabel(getWHtRStatus(vital.waist_to_height_ratio))}
              color={
                getWHtRStatus(vital.waist_to_height_ratio) === "healthy"
                  ? "success"
                  : getWHtRStatus(vital.waist_to_height_ratio) ===
                      "increased_risk"
                    ? "warning"
                    : "danger"
              }
              size="sm"
            />
          </View>
        )}

        {vital.bmi != null && (
          <View
            style={[styles.statBox, { backgroundColor: Colors.secondaryLight }]}
          >
            <Text style={styles.statLabel}>BMI</Text>
            <Text style={[styles.statValue, { color: Colors.secondaryDark }]}>
              {vital.bmi.toFixed(1)}
            </Text>
            <Text style={styles.statUnit}>kg/m²</Text>
            <Badge
              label={getBMILabel(getBMICategory(vital.bmi))}
              color={
                getBMICategory(vital.bmi) === "normal"
                  ? "success"
                  : getBMICategory(vital.bmi) === "underweight"
                    ? "info"
                    : getBMICategory(vital.bmi) === "overweight"
                      ? "warning"
                      : "danger"
              }
              size="sm"
            />
          </View>
        )}

        {vital.weight_to_height_ratio != null && (
          <View style={[styles.statBox, { backgroundColor: Colors.infoLight }]}>
            <Text style={styles.statLabel}>Wt/Ht</Text>
            <Text style={[styles.statValue, { color: Colors.primaryDark }]}>
              {vital.weight_to_height_ratio.toFixed(4)}
            </Text>
            <Text style={styles.statUnit}>kg/cm</Text>
            <Badge
              label={getWeightToHeightLabel(
                getWeightToHeightStatus(vital.weight_to_height_ratio),
              )}
              color={
                getWeightToHeightStatus(vital.weight_to_height_ratio) ===
                "normal"
                  ? "success"
                  : getWeightToHeightStatus(vital.weight_to_height_ratio) ===
                      "low"
                    ? "info"
                    : "warning"
              }
              size="sm"
            />
          </View>
        )}
      </View>

      {vital.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {vital.notes}
        </Text>
      )}

      <View style={styles.footer}>
        <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  date: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statBox: {
    flex: 1,
    minWidth: "45%",
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: "center",
    gap: 2,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    fontWeight: "500",
  },
  statValue: { fontSize: FontSize.xl, fontWeight: "700" },
  statUnit: { fontSize: 10, color: Colors.textMuted },
  notes: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: "italic",
    marginTop: Spacing.sm,
    lineHeight: 18,
  },
  footer: { alignItems: "flex-end", marginTop: Spacing.xs },
});
