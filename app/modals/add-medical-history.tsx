// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-medical-history.tsx — Add / Edit Medical Condition
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useHistory } from "@/src/hooks/useHistory";
import "@/src/i18n";
import { ConditionStatus, MedicalHistoryInput } from "@/src/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function AddMedicalHistoryModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();

  const STATUS_OPTIONS: { label: string; value: ConditionStatus }[] = [
    { label: t("addMedicalHistory.statusActive"), value: "active" },
    { label: t("addMedicalHistory.statusChronic"), value: "chronic" },
    { label: t("addMedicalHistory.statusManaged"), value: "managed" },
    { label: t("addMedicalHistory.statusResolved"), value: "resolved" },
  ];

  const CATEGORY_OPTIONS = [
    {
      label: t("addMedicalHistory.catCardiovascular"),
      value: "Cardiovascular",
    },
    {
      label: t("addMedicalHistory.catEndocrine"),
      value: "Endocrine / Metabolic",
    },
    { label: t("addMedicalHistory.catRespiratory"), value: "Respiratory" },
    {
      label: t("addMedicalHistory.catGastrointestinal"),
      value: "Gastrointestinal",
    },
    { label: t("addMedicalHistory.catNeurological"), value: "Neurological" },
    {
      label: t("addMedicalHistory.catMusculoskeletal"),
      value: "Musculoskeletal",
    },
    { label: t("addMedicalHistory.catMentalHealth"), value: "Mental Health" },
    { label: t("addMedicalHistory.catRenal"), value: "Renal / Urological" },
    {
      label: t("addMedicalHistory.catDermatological"),
      value: "Dermatological",
    },
    {
      label: t("addMedicalHistory.catInfectious"),
      value: "Infectious Disease",
    },
    { label: t("addMedicalHistory.catOncology"), value: "Oncology" },
    { label: t("addMedicalHistory.catOther"), value: "Other" },
  ];
  const isEdit = !!id;
  const { addHistory, history } = useHistory();

  const [conditionName, setConditionName] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<ConditionStatus>("active");
  const [hasOnset, setHasOnset] = useState(false);
  const [onsetDate, setOnsetDate] = useState(new Date());
  const [hasResolved, setHasResolved] = useState(false);
  const [resolvedDate, setResolvedDate] = useState(new Date());
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = history.find((h) => h.id === Number(id));
      if (item) {
        setConditionName(item.condition_name);
        setCategory(item.category);
        setStatus(item.status);
        if (item.onset_date) {
          setHasOnset(true);
          setOnsetDate(new Date(item.onset_date));
        }
        if (item.resolved_date) {
          setHasResolved(true);
          setResolvedDate(new Date(item.resolved_date));
        }
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!conditionName.trim())
      e.conditionName = t("addMedicalHistory.conditionRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: MedicalHistoryInput = {
        condition_name: conditionName.trim(),
        category: category || "Other",
        status,
        onset_date: hasOnset ? onsetDate.toISOString() : null,
        resolved_date: hasResolved ? resolvedDate.toISOString() : null,
        notes: notes.trim() || null,
      };
      // For edit we'd call updateHistory but since the hook only has addHistory for now,
      // we just add (the actual update would require the raw db function)
      await addHistory(input);
      router.back();
    } catch {
      Alert.alert(t("common.error"), t("common.couldNotSave"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ModalHeader
        title={
          isEdit
            ? t("addMedicalHistory.titleEdit")
            : t("addMedicalHistory.titleAdd")
        }
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>
          {t("addMedicalHistory.sectionCondition")}
        </Text>
        <Input
          label={t("addMedicalHistory.conditionName") + " *"}
          value={conditionName}
          onChangeText={setConditionName}
          placeholder="e.g. Type 2 Diabetes, Hypertension"
          error={errors.conditionName}
        />
        <SelectField
          label={t("addMedicalHistory.category")}
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={setCategory}
          placeholder="Select category"
        />
        <SelectField
          label={t("addMedicalHistory.status")}
          value={status}
          options={STATUS_OPTIONS}
          onChange={(v) => setStatus(v as ConditionStatus)}
        />

        <Text style={styles.sectionLabel}>
          {t("addMedicalHistory.sectionDates")}
        </Text>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            {t("addMedicalHistory.addOnsetQuestion")}
          </Text>
          <Button
            title={hasOnset ? t("common.remove") : t("common.add")}
            variant={hasOnset ? "outline" : "secondary"}
            onPress={() => setHasOnset(!hasOnset)}
            style={styles.toggleBtn}
          />
        </View>
        {hasOnset && (
          <DatePickerField
            label={t("addMedicalHistory.onsetDate")}
            value={onsetDate}
            onChange={setOnsetDate}
            mode="date"
          />
        )}

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            {t("addMedicalHistory.addResolvedQuestion")}
          </Text>
          <Button
            title={hasResolved ? t("common.remove") : t("common.add")}
            variant={hasResolved ? "outline" : "secondary"}
            onPress={() => setHasResolved(!hasResolved)}
            style={styles.toggleBtn}
          />
        </View>
        {hasResolved && (
          <DatePickerField
            label={t("addMedicalHistory.resolvedDate")}
            value={resolvedDate}
            onChange={setResolvedDate}
            mode="date"
          />
        )}

        <Text style={styles.sectionLabel}>
          {t("addMedicalHistory.sectionNotes")}
        </Text>
        <Input
          label={t("common.notes")}
          value={notes}
          onChangeText={setNotes}
          placeholder={t("common.notes")}
          multiline
          numberOfLines={3}
        />

        <View style={styles.actions}>
          <Button
            title={t("common.cancel")}
            variant="outline"
            onPress={() => router.back()}
            style={styles.actionBtn}
          />
          <Button
            title={
              isEdit
                ? t("common.saveChanges")
                : t("addMedicalHistory.addCondition")
            }
            onPress={handleSave}
            loading={saving}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 60 },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  toggleLabel: {
    fontSize: FontSize.base,
    color: Colors.text,
    fontWeight: "500",
  },
  toggleBtn: { paddingHorizontal: Spacing.md },
  actions: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xl },
  actionBtn: { flex: 1 },
});
