import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Spacing } from "../../constants/theme";
import type { VitalSign } from "../../types";
import { formatDate } from "../../utils/dateUtils";
import {
    getBMICategory,
    getBMILabel,
    getBPCategory,
    getBPLabel,
    getBPString,
    getGlucoseCategory,
    getGlucoseLabel,
} from "../../utils/healthCalculations";
import type { DataPoint } from "../charts/TrendChart";
import { BPChart, TrendChart } from "../charts/TrendChart";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface VitalsSummaryCardProps {
  vitals: VitalSign[];
  onPress?: () => void;
}

function bpBadgeColor(cat: ReturnType<typeof getBPCategory>) {
  if (cat === "normal") return "success";
  if (cat === "elevated") return "warning";
  if (cat === "high_1") return "warning";
  return "danger";
}

function bmiBadgeColor(cat: ReturnType<typeof getBMICategory>) {
  if (cat === "normal") return "success";
  if (cat === "underweight") return "info";
  if (cat === "overweight") return "warning";
  return "danger";
}

function glucoseBadgeColor(cat: ReturnType<typeof getGlucoseCategory>) {
  if (cat === "normal") return "success";
  if (cat === "prediabetes") return "warning";
  return "danger";
}

export function VitalsSummaryCard({ vitals, onPress }: VitalsSummaryCardProps) {
  if (!vitals.length) return null;
  const latest = vitals[0];

  const weightData: DataPoint[] = vitals
    .slice(0, 7)
    .reverse()
    .filter((v) => v.weight)
    .map((v) => ({ value: v.weight!, label: formatDate(v.date).slice(0, 3) }));

  const bpData = vitals
    .slice(0, 7)
    .reverse()
    .filter((v) => v.systolic && v.diastolic)
    .map((v) => ({ systolic: v.systolic!, diastolic: v.diastolic! }));

  const bpCat =
    latest.systolic && latest.diastolic
      ? getBPCategory(latest.systolic, latest.diastolic)
      : null;
  const bmiCat = latest.bmi ? getBMICategory(latest.bmi) : null;
  const glucoseCat = latest.blood_sugar
    ? getGlucoseCategory(latest.blood_sugar)
    : null;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.cardTitle}>Latest Vitals</Text>
          <Text style={styles.date}>{formatDate(latest.date)}</Text>
        </View>

        {/* Top stats row */}
        <View style={styles.statsRow}>
          {/* Blood Pressure */}
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Blood Pressure</Text>
            <Text style={styles.statValue}>
              {getBPString(latest.systolic, latest.diastolic)}
            </Text>
            <Text style={styles.statUnit}>mmHg</Text>
            {bpCat && (
              <Badge
                label={getBPLabel(bpCat)}
                color={bpBadgeColor(bpCat) as any}
                size="sm"
                style={styles.badge}
              />
            )}
          </View>

          <View style={styles.divider} />

          {/* Weight + BMI */}
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Weight</Text>
            <Text style={styles.statValue}>
              {latest.weight?.toFixed(1) ?? "—"}
            </Text>
            <Text style={styles.statUnit}>kg</Text>
            {latest.bmi && bmiCat && (
              <Badge
                label={`BMI ${latest.bmi.toFixed(1)} · ${getBMILabel(bmiCat)}`}
                color={bmiBadgeColor(bmiCat) as any}
                size="sm"
                style={styles.badge}
              />
            )}
          </View>

          <View style={styles.divider} />

          {/* Blood Sugar */}
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Blood Sugar</Text>
            <Text style={styles.statValue}>
              {latest.blood_sugar?.toFixed(0) ?? "—"}
            </Text>
            <Text style={styles.statUnit}>mg/dL</Text>
            {glucoseCat && (
              <Badge
                label={getGlucoseLabel(glucoseCat)}
                color={glucoseBadgeColor(glucoseCat) as any}
                size="sm"
                style={styles.badge}
              />
            )}
          </View>
        </View>

        {/* Charts */}
        {weightData.length >= 2 && (
          <View style={styles.chartSection}>
            <Text style={styles.chartLabel}>Weight Trend</Text>
            <TrendChart
              data={weightData}
              color={Colors.chartGreen}
              height={70}
              width={280}
              showDots
            />
          </View>
        )}

        {bpData.length >= 2 && (
          <View style={styles.chartSection}>
            <Text style={styles.chartLabel}>Blood Pressure Trend</Text>
            <BPChart data={bpData} height={70} width={280} />
          </View>
        )}

        <View style={styles.footer}>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
          <Text style={styles.footerText}>View all vitals</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: Spacing.base, marginBottom: Spacing.md },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  cardTitle: { fontSize: FontSize.md, fontWeight: "700", color: Colors.text },
  date: { fontSize: FontSize.xs, color: Colors.textMuted },
  statsRow: { flexDirection: "row", marginBottom: Spacing.md },
  stat: { flex: 1, alignItems: "center" },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  statValue: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  statUnit: { fontSize: 10, color: Colors.textMuted, marginBottom: 4 },
  badge: { alignSelf: "center" },
  divider: { width: 1, backgroundColor: Colors.border, marginVertical: 4 },
  chartSection: { marginBottom: Spacing.sm },
  chartLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: 4,
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  footerText: { fontSize: FontSize.xs, color: Colors.textMuted },
});
