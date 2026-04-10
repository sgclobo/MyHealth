// ─────────────────────────────────────────────────────────────────────────────
// HealthIndicatorsCard
// Shows 4 clinical indicators derived from the latest vital sign entry:
//   BMI · BMR (kcal/day) · Waist-to-Height Ratio · Weight/Height Ratio
// ─────────────────────────────────────────────────────────────────────────────
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { UserProfile, VitalSign } from "../../types";
import {
    calculateBMRFromProfile,
    calculateWeightToHeight,
    calculateWHtR,
    getBMICategory,
    getBMILabel,
    getWeightToHeightLabel,
    getWeightToHeightStatus,
    getWHtRLabel,
    getWHtRStatus,
} from "../../utils/healthCalculations";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface HealthIndicatorsCardProps {
  vital: VitalSign;
  profile?: UserProfile | null;
}

// ─── Badge colour helpers ─────────────────────────────────────────────────────
type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "primary";

function bmiBadgeColor(bmi: number): BadgeVariant {
  const cat = getBMICategory(bmi);
  if (cat === "normal") return "success";
  if (cat === "underweight") return "info";
  if (cat === "overweight") return "warning";
  return "danger";
}

function whtrBadgeColor(ratio: number): BadgeVariant {
  const s = getWHtRStatus(ratio);
  if (s === "healthy") return "success";
  if (s === "increased_risk") return "warning";
  return "danger";
}

function wthBadgeColor(ratio: number): BadgeVariant {
  const s = getWeightToHeightStatus(ratio);
  if (s === "normal") return "success";
  if (s === "low") return "info";
  return "warning";
}

// ─── Individual indicator cell ───────────────────────────────────────────────
interface CellProps {
  title: string;
  value: string;
  unit?: string;
  badgeLabel?: string;
  badgeColor?: BadgeVariant;
}

function IndicatorCell({
  title,
  value,
  unit,
  badgeLabel,
  badgeColor = "neutral",
}: CellProps) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellTitle}>{title}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.cellValue}>{value}</Text>
        {unit ? <Text style={styles.cellUnit}>{unit}</Text> : null}
      </View>
      {badgeLabel ? (
        <Badge
          label={badgeLabel}
          color={badgeColor}
          size="sm"
          style={styles.badge}
        />
      ) : null}
    </View>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────
export function HealthIndicatorsCard({
  vital,
  profile,
}: HealthIndicatorsCardProps) {
  const { weight, height, bmi } = vital;

  // BMR — prefer stored value; recalculate with profile if missing
  const bmr =
    vital.bmr ??
    (weight && height
      ? calculateBMRFromProfile(
          weight,
          height,
          profile?.date_of_birth,
          profile?.sex,
        )
      : null);

  // WHtR — prefer stored; recalculate if needed
  const whtr =
    vital.waist_to_height_ratio ??
    (vital.waist_circumference && height
      ? calculateWHtR(vital.waist_circumference, height)
      : null);

  // Weight/Height — prefer stored; recalculate if needed
  const wth =
    vital.weight_to_height_ratio ??
    (weight && height ? calculateWeightToHeight(weight, height) : null);

  const hasAny = bmi || bmr || whtr || wth;
  if (!hasAny) return null;

  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Health Indicators</Text>
      <View style={styles.grid}>
        {/* BMI */}
        {bmi ? (
          <IndicatorCell
            title="BMI"
            value={bmi.toFixed(1)}
            unit="kg/m²"
            badgeLabel={getBMILabel(getBMICategory(bmi))}
            badgeColor={bmiBadgeColor(bmi)}
          />
        ) : (
          <IndicatorCell title="BMI" value="—" unit="kg/m²" />
        )}

        {/* BMR */}
        {bmr ? (
          <IndicatorCell
            title="BMR"
            value={bmr.toFixed(0)}
            unit="kcal/day"
            badgeLabel={profile?.date_of_birth ? "Personalised" : "Estimated"}
            badgeColor={profile?.date_of_birth ? "primary" : "neutral"}
          />
        ) : (
          <IndicatorCell title="BMR" value="—" unit="kcal/day" />
        )}

        {/* Waist-to-Height Ratio */}
        {whtr ? (
          <IndicatorCell
            title="WHtR"
            value={whtr.toFixed(3)}
            badgeLabel={getWHtRLabel(getWHtRStatus(whtr))}
            badgeColor={whtrBadgeColor(whtr)}
          />
        ) : (
          <IndicatorCell title="WHtR" value="—" />
        )}

        {/* Weight/Height Ratio */}
        {wth ? (
          <IndicatorCell
            title="Wt/Ht"
            value={wth.toFixed(4)}
            unit="kg/cm"
            badgeLabel={getWeightToHeightLabel(getWeightToHeightStatus(wth))}
            badgeColor={wthBadgeColor(wth)}
          />
        ) : (
          <IndicatorCell title="Wt/Ht" value="—" unit="kg/cm" />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.sm,
  },
  heading: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: Spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  cell: {
    flex: 1,
    minWidth: "44%",
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    gap: 2,
  },
  cellTitle: {
    fontSize: FontSize.xs,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 3,
  },
  cellValue: {
    fontSize: FontSize.xl,
    fontWeight: "700",
    color: Colors.text,
  },
  cellUnit: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  badge: {
    alignSelf: "flex-start",
    marginTop: 4,
  },
});
