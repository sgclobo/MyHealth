// ─────────────────────────────────────────────────────────────────────────────
// app/modals/lab-detail.tsx — Lab Results Detail View
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useLabs } from "@/src/hooks/useLabs";
import { formatDate } from "@/src/utils/dateUtils";
import {
    getCholesterolCategory,
    getGlucoseCategory,
    getGlucoseLabel,
    getHbA1cCategory,
} from "@/src/utils/healthCalculations";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

function Row({
  label,
  value,
  unit,
  badge,
}: {
  label: string;
  value?: string | number | null;
  unit?: string;
  badge?: React.ReactNode;
}) {
  if (value == null || value === "") return null;
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text style={rowStyles.value}>
          {value}
          {unit ? <Text style={rowStyles.unit}> {unit}</Text> : null}
        </Text>
        {badge}
      </View>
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
  value: { fontSize: FontSize.base, fontWeight: "600", color: Colors.text },
  unit: {
    fontSize: FontSize.xs,
    fontWeight: "400",
    color: Colors.textSecondary,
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

const cholColors: Record<string, string> = {
  desirable: Colors.success,
  borderline: Colors.warning,
  high: Colors.danger,
};

const hba1cColors: Record<string, string> = {
  normal: Colors.success,
  prediabetes: Colors.warning,
  diabetes: Colors.danger,
};

const glucoseColors: Record<string, string> = {
  normal: Colors.glucoseNormal,
  prediabetes: Colors.glucosePreDiabetes,
  diabetes: Colors.glucoseDiabetes,
};

export default function LabDetailModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { labs, remove } = useLabs();

  const item = labs.find((l) => l.id === Number(id)) ?? null;

  const handleEdit = useCallback(() => {
    router.push({ pathname: "/modals/add-lab", params: { id } });
  }, [id]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      "Delete Lab Result",
      "Remove this lab result? This cannot be undone.",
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
        <ModalHeader title="Lab Results" />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: Colors.textSecondary }}>Record not found.</Text>
        </View>
      </View>
    );
  }

  const cholCat = item.total_cholesterol
    ? getCholesterolCategory(item.total_cholesterol)
    : null;
  const hba1cCat = item.hba1c ? getHbA1cCategory(item.hba1c) : null;
  const glucCat = item.fasting_glucose
    ? getGlucoseCategory(item.fasting_glucose)
    : null;

  const editBtn = (
    <TouchableOpacity onPress={handleEdit} style={styles.editBtn}>
      <Ionicons name="create-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.flex}>
      <ModalHeader title="Lab Results" right={editBtn} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={16}
            color={Colors.textSecondary}
          />
          <Text style={styles.dateText}>{formatDate(item.test_date)}</Text>
          {item.blood_group && (
            <Badge
              label={`Blood Group: ${item.blood_group}`}
              color={Colors.primary}
              size="sm"
            />
          )}
        </View>

        {(item.total_cholesterol ||
          item.hdl ||
          item.ldl ||
          item.triglycerides) && (
          <Section title="Lipid Panel">
            <Row
              label="Total Cholesterol"
              value={item.total_cholesterol}
              unit="mg/dL"
              badge={
                cholCat ? (
                  <Badge
                    label={
                      cholCat === "desirable"
                        ? "Desirable"
                        : cholCat === "borderline"
                          ? "Borderline"
                          : "High"
                    }
                    color={cholColors[cholCat]}
                    size="sm"
                  />
                ) : undefined
              }
            />
            <Row label="HDL" value={item.hdl} unit="mg/dL" />
            <Row label="LDL" value={item.ldl} unit="mg/dL" />
            <Row
              label="Triglycerides"
              value={item.triglycerides}
              unit="mg/dL"
            />
          </Section>
        )}

        {(item.hba1c || item.fasting_glucose) && (
          <Section title="Blood Sugar">
            <Row
              label="HbA1c"
              value={item.hba1c}
              unit="%"
              badge={
                hba1cCat ? (
                  <Badge
                    label={
                      hba1cCat === "normal"
                        ? "Normal"
                        : hba1cCat === "prediabetes"
                          ? "Pre-diabetes"
                          : "Diabetes"
                    }
                    color={hba1cColors[hba1cCat]}
                    size="sm"
                  />
                ) : undefined
              }
            />
            <Row
              label="Fasting Glucose"
              value={item.fasting_glucose}
              unit="mg/dL"
              badge={
                glucCat ? (
                  <Badge
                    label={getGlucoseLabel(glucCat)}
                    color={glucoseColors[glucCat]}
                    size="sm"
                  />
                ) : undefined
              }
            />
          </Section>
        )}

        {(item.creatinine || item.uric_acid) && (
          <Section title="Kidney & Other">
            <Row label="Creatinine" value={item.creatinine} unit="mg/dL" />
            <Row label="Uric Acid" value={item.uric_acid} unit="mg/dL" />
          </Section>
        )}

        {item.notes && (
          <Section title="Notes">
            <Text style={styles.notesText}>{item.notes}</Text>
          </Section>
        )}

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
          <Text style={styles.deleteText}>Delete Result</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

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
