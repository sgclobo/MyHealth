import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { LabResult } from "../../types";
import { formatDate } from "../../utils/dateUtils";
import {
    getCholesterolCategory,
    getHbA1cCategory,
} from "../../utils/healthCalculations";
import { Badge } from "../common/Badge";

interface LabCardProps {
  lab: LabResult;
  onPress?: () => void;
  onDelete?: () => void;
}

export function LabCard({ lab, onPress, onDelete }: LabCardProps) {
  const cholCat = lab.total_cholesterol
    ? getCholesterolCategory(lab.total_cholesterol)
    : null;
  const hba1cCat = lab.hba1c ? getHbA1cCategory(lab.hba1c) : null;

  function cholColor(cat: typeof cholCat) {
    if (!cat || cat === "desirable") return "success";
    if (cat === "borderline") return "warning";
    return "danger";
  }

  function hba1cColor(cat: typeof hba1cCat) {
    if (!cat || cat === "normal") return "success";
    if (cat === "prediabetes") return "warning";
    return "danger";
  }

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconBox}>
            <Ionicons
              name="flask-outline"
              size={16}
              color={Colors.chartOrange}
            />
          </View>
          <Text style={styles.date}>{formatDate(lab.test_date)}</Text>
          {lab.blood_group && (
            <Badge label={`BG: ${lab.blood_group}`} color="info" size="sm" />
          )}
        </View>
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.grid}>
        {lab.total_cholesterol && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>Total Chol.</Text>
            <Text style={styles.itemValue}>{lab.total_cholesterol}</Text>
            {cholCat && (
              <Badge
                label={cholCat}
                color={cholColor(cholCat) as any}
                size="sm"
              />
            )}
          </View>
        )}
        {lab.hdl && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>HDL</Text>
            <Text style={[styles.itemValue, { color: Colors.secondary }]}>
              {lab.hdl}
            </Text>
          </View>
        )}
        {lab.ldl && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>LDL</Text>
            <Text style={styles.itemValue}>{lab.ldl}</Text>
          </View>
        )}
        {lab.triglycerides && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>Triglycerides</Text>
            <Text style={styles.itemValue}>{lab.triglycerides}</Text>
          </View>
        )}
        {lab.hba1c && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>HbA1c</Text>
            <Text style={styles.itemValue}>{lab.hba1c?.toFixed(1)}%</Text>
            {hba1cCat && (
              <Badge
                label={hba1cCat}
                color={hba1cColor(hba1cCat) as any}
                size="sm"
              />
            )}
          </View>
        )}
        {lab.fasting_glucose && (
          <View style={styles.item}>
            <Text style={styles.itemLabel}>Fasting Glucose</Text>
            <Text style={styles.itemValue}>{lab.fasting_glucose}</Text>
          </View>
        )}
      </View>

      {lab.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {lab.notes}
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
  titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    backgroundColor: Colors.warningLight,
    alignItems: "center",
    justifyContent: "center",
  },
  date: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  item: { minWidth: "30%", alignItems: "center", gap: 2 },
  itemLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    textAlign: "center",
  },
  itemValue: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.text },
  notes: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: "italic",
    lineHeight: 18,
  },
});
