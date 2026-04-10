import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Spacing } from "../../constants/theme";
import type { LabResult } from "../../types";
import { formatDate } from "../../utils/dateUtils";
import {
    getCholesterolCategory,
    getHbA1cCategory,
} from "../../utils/healthCalculations";
import { TrendChart } from "../charts/TrendChart";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface LabSummaryCardProps {
  labs: LabResult[];
  onPress?: () => void;
}

export function LabSummaryCard({ labs, onPress }: LabSummaryCardProps) {
  if (!labs.length) return null;
  const latest = labs[0];

  const cholTrend = labs
    .slice(0, 5)
    .reverse()
    .filter((l) => l.total_cholesterol)
    .map((l) => ({ value: l.total_cholesterol! }));

  const hba1cTrend = labs
    .slice(0, 5)
    .reverse()
    .filter((l) => l.hba1c)
    .map((l) => ({ value: l.hba1c! }));

  const cholCat = latest.total_cholesterol
    ? getCholesterolCategory(latest.total_cholesterol)
    : null;
  const hba1cCat = latest.hba1c ? getHbA1cCategory(latest.hba1c) : null;

  function cholColor(cat: ReturnType<typeof getCholesterolCategory> | null) {
    if (!cat) return "neutral";
    if (cat === "desirable") return "success";
    if (cat === "borderline") return "warning";
    return "danger";
  }

  function hba1cColor(cat: ReturnType<typeof getHbA1cCategory> | null) {
    if (!cat) return "neutral";
    if (cat === "normal") return "success";
    if (cat === "prediabetes") return "warning";
    return "danger";
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.cardTitle}>Latest Labs</Text>
          <Text style={styles.date}>{formatDate(latest.test_date)}</Text>
        </View>

        <View style={styles.statsRow}>
          {latest.total_cholesterol && (
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Total Cholesterol</Text>
              <Text style={styles.statValue}>{latest.total_cholesterol}</Text>
              <Text style={styles.statUnit}>mg/dL</Text>
              {cholCat && (
                <Badge
                  label={cholCat}
                  color={cholColor(cholCat) as any}
                  size="sm"
                  style={styles.badge}
                />
              )}
            </View>
          )}

          {latest.hdl && (
            <View style={styles.stat}>
              <Text style={styles.statLabel}>HDL</Text>
              <Text style={[styles.statValue, { color: Colors.secondary }]}>
                {latest.hdl}
              </Text>
              <Text style={styles.statUnit}>mg/dL</Text>
            </View>
          )}

          {latest.ldl && (
            <View style={styles.stat}>
              <Text style={styles.statLabel}>LDL</Text>
              <Text style={styles.statValue}>{latest.ldl}</Text>
              <Text style={styles.statUnit}>mg/dL</Text>
            </View>
          )}

          {latest.hba1c && (
            <View style={styles.stat}>
              <Text style={styles.statLabel}>HbA1c</Text>
              <Text style={styles.statValue}>{latest.hba1c?.toFixed(1)}</Text>
              <Text style={styles.statUnit}>%</Text>
              {hba1cCat && (
                <Badge
                  label={hba1cCat}
                  color={hba1cColor(hba1cCat) as any}
                  size="sm"
                  style={styles.badge}
                />
              )}
            </View>
          )}
        </View>

        {cholTrend.length >= 2 && (
          <View style={styles.chartSection}>
            <Text style={styles.chartLabel}>Cholesterol Trend</Text>
            <TrendChart
              data={cholTrend}
              color={Colors.chartOrange}
              height={60}
              width={280}
              showDots
            />
          </View>
        )}

        <View style={styles.footer}>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
          <Text style={styles.footerText}>View all labs</Text>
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
  statsRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  stat: { minWidth: 70, alignItems: "center" },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
    textAlign: "center",
  },
  statValue: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  statUnit: { fontSize: 10, color: Colors.textMuted, marginBottom: 4 },
  badge: { alignSelf: "center" },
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
