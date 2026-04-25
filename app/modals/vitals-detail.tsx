// ─────────────────────────────────────────────────────────────────────────────
// app/modals/vitals-detail.tsx — Vital Signs Detail View
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useVitals } from "@/src/hooks/useVitals";
import "@/src/i18n";
import { formatDateTime } from "@/src/utils/dateUtils";
import {
    calculateBMI,
    getBMICategory,
    getBMILabel,
    getBPCategory,
    getBPLabel,
    getGlucoseCategory,
    getGlucoseLabel,
    getWeightToHeightLabel,
    getWeightToHeightStatus,
    getWHtRStatus,
} from "@/src/utils/healthCalculations";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// ── helpers ──────────────────────────────────────────────────────────────────
function Row({
  label,
  value,
  unit,
}: {
  label: string;
  value?: string | number | null;
  unit?: string;
}) {
  if (value == null || value === "") return null;
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>
        {value}
        {unit ? <Text style={rowStyles.unit}> {unit}</Text> : null}
      </Text>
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
  },
  unit: {
    fontSize: FontSize.xs,
    fontWeight: "400",
    color: Colors.textSecondary,
  },
});

// ── category color maps (using BadgeColor named values) ───────────────────────
type BadgeColorValue =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

const bmiColors: Record<string, BadgeColorValue> = {
  underweight: "info",
  normal: "success",
  overweight: "warning",
  obese: "danger",
};

const bpColors: Record<string, BadgeColorValue> = {
  normal: "success",
  elevated: "warning",
  high_1: "danger",
  high_2: "danger",
  crisis: "danger",
};

const glucoseColors: Record<string, BadgeColorValue> = {
  normal: "success",
  prediabetes: "warning",
  diabetes: "danger",
};

// ── screen ────────────────────────────────────────────────────────────────────
export default function VitalsDetailModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { vitals, remove } = useVitals();

  const item = vitals.find((v) => v.id === Number(id)) ?? null;

  const handleEdit = useCallback(() => {
    router.push({ pathname: "/modals/add-vitals", params: { id } });
  }, [id]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      t("vitalsDetail.deleteEntry"),
      t("vitalsDetail.deleteConfirm"),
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
        <ModalHeader title={t("vitalsDetail.title")} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>{t("vitalsDetail.notFound")}</Text>
        </View>
      </View>
    );
  }

  // computed
  const bmi =
    item.bmi ??
    (item.weight && item.height
      ? calculateBMI(item.weight, item.height)
      : null);
  const bmiCat = bmi ? getBMICategory(bmi) : null;
  const bpCat =
    item.systolic && item.diastolic
      ? getBPCategory(item.systolic, item.diastolic)
      : null;
  const glucCat = item.blood_sugar
    ? getGlucoseCategory(item.blood_sugar)
    : null;
  const whrStatus = item.waist_to_height_ratio
    ? getWHtRStatus(item.waist_to_height_ratio)
    : null;
  const wthStatus = item.weight_to_height_ratio
    ? getWeightToHeightStatus(item.weight_to_height_ratio)
    : null;

  const editButton = (
    <TouchableOpacity onPress={handleEdit} style={styles.editBtn}>
      <Ionicons name="create-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.flex}>
      <ModalHeader title={t("vitalsDetail.title")} right={editButton} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Date */}
        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={16}
            color={Colors.textSecondary}
          />
          <Text style={styles.dateText}>{formatDateTime(item.date)}</Text>
        </View>

        {/* Body composition */}
        {(item.height || item.weight || item.waist_circumference) && (
          <Section title={t("vitalsDetail.bodyCompositionSection")}>
            <Row
              label={t("vitalsDetail.height")}
              value={item.height}
              unit="cm"
            />
            <Row
              label={t("vitalsDetail.weight")}
              value={item.weight}
              unit="kg"
            />
            <Row
              label={t("vitalsDetail.waist")}
              value={item.waist_circumference}
              unit="cm"
            />
            {bmi && (
              <View style={rowStyles.container}>
                <Text style={rowStyles.label}>{t("vitalsDetail.bmi")}</Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={rowStyles.value}>{bmi}</Text>
                  {bmiCat && (
                    <Badge
                      label={getBMILabel(bmiCat)}
                      color={bmiColors[bmiCat]}
                      size="sm"
                    />
                  )}
                </View>
              </View>
            )}
            {item.bmr && (
              <Row
                label={t("vitalsDetail.estBMR")}
                value={item.bmr}
                unit="kcal/day"
              />
            )}
            {item.weight_to_height_ratio != null && (
              <View style={rowStyles.container}>
                <Text style={rowStyles.label}>{t("vitalsDetail.whr")}</Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={rowStyles.value}>
                    {item.weight_to_height_ratio.toFixed(4)}{" "}
                    <Text style={rowStyles.unit}>kg/cm</Text>
                  </Text>
                  {wthStatus && (
                    <Badge
                      label={getWeightToHeightLabel(wthStatus)}
                      color={
                        wthStatus === "normal"
                          ? "success"
                          : wthStatus === "low"
                            ? "info"
                            : "warning"
                      }
                      size="sm"
                    />
                  )}
                </View>
              </View>
            )}
            {item.waist_to_height_ratio && (
              <View style={rowStyles.container}>
                <Text style={rowStyles.label}>{t("vitalsDetail.whtr")}</Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={rowStyles.value}>
                    {item.waist_to_height_ratio}
                  </Text>
                  {whrStatus && (
                    <Badge
                      label={
                        whrStatus === "healthy"
                          ? "Healthy"
                          : whrStatus === "increased_risk"
                            ? "Caution"
                            : "High Risk"
                      }
                      color={
                        whrStatus === "healthy"
                          ? "success"
                          : whrStatus === "increased_risk"
                            ? "warning"
                            : "danger"
                      }
                      size="sm"
                    />
                  )}
                </View>
              </View>
            )}
          </Section>
        )}

        {/* Blood Pressure */}
        {(item.systolic || item.diastolic || item.pulse) && (
          <Section title={t("vitalsDetail.bloodPressurePulseSection")}>
            {item.systolic && item.diastolic && (
              <View style={rowStyles.container}>
                <Text style={rowStyles.label}>
                  {t("vitalsDetail.systolic")}
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={rowStyles.value}>
                    {item.systolic}/{item.diastolic}{" "}
                    <Text style={rowStyles.unit}>mmHg</Text>
                  </Text>
                  {bpCat && (
                    <Badge
                      label={getBPLabel(bpCat)}
                      color={bpColors[bpCat]}
                      size="sm"
                    />
                  )}
                </View>
              </View>
            )}
            <Row
              label={t("vitalsDetail.pulse")}
              value={item.pulse}
              unit="bpm"
            />
          </Section>
        )}

        {/* Blood Sugar */}
        {item.blood_sugar && (
          <Section title={t("vitalsDetail.bloodSugarSection")}>
            <View style={rowStyles.container}>
              <Text style={rowStyles.label}>
                {t("vitalsDetail.bloodSugar")}
              </Text>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Text style={rowStyles.value}>
                  {item.blood_sugar} <Text style={rowStyles.unit}>mg/dL</Text>
                </Text>
                {glucCat && (
                  <Badge
                    label={getGlucoseLabel(glucCat)}
                    color={glucoseColors[glucCat]}
                    size="sm"
                  />
                )}
              </View>
            </View>
          </Section>
        )}

        {/* Notes */}
        {item.notes && (
          <Section title={t("common.notes")}>
            <Text style={styles.notesText}>{item.notes}</Text>
          </Section>
        )}

        {/* Delete */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
          <Text style={styles.deleteText}>{t("vitalsDetail.deleteEntry")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={sectionStyles.container}>
      <Text style={sectionStyles.title}>{title}</Text>
      <View style={sectionStyles.card}>{children}</View>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  container: { marginBottom: Spacing.base },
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

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 60 },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.base,
  },
  dateText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { color: Colors.textSecondary, fontSize: FontSize.base },
  notesText: {
    fontSize: FontSize.base,
    color: Colors.text,
    lineHeight: 22,
    paddingVertical: Spacing.sm,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    marginTop: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  deleteText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontWeight: "600",
  },
});
