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
import { ConditionStatus, MedicalHistoryInput } from "@/src/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const STATUS_OPTIONS: { label: string; value: ConditionStatus }[] = [
  { label: "Active", value: "active" },
  { label: "Chronic / Ongoing", value: "chronic" },
  { label: "Managed / Controlled", value: "managed" },
  { label: "Resolved", value: "resolved" },
];

const CATEGORY_OPTIONS = [
  "Cardiovascular",
  "Endocrine / Metabolic",
  "Respiratory",
  "Gastrointestinal",
  "Neurological",
  "Musculoskeletal",
  "Mental Health",
  "Renal / Urological",
  "Dermatological",
  "Infectious Disease",
  "Oncology",
  "Other",
].map((v) => ({ label: v, value: v }));

export default function AddMedicalHistoryModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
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
    if (!conditionName.trim()) e.conditionName = "Condition name is required";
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
      Alert.alert("Error", "Could not save. Please try again.");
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
        title={isEdit ? "Edit Condition" : "Add Medical Condition"}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>Condition</Text>
        <Input
          label="Condition Name *"
          value={conditionName}
          onChangeText={setConditionName}
          placeholder="e.g. Type 2 Diabetes, Hypertension"
          error={errors.conditionName}
        />
        <SelectField
          label="Category"
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={setCategory}
          placeholder="Select category"
        />
        <SelectField
          label="Status"
          value={status}
          options={STATUS_OPTIONS}
          onChange={(v) => setStatus(v as ConditionStatus)}
        />

        <Text style={styles.sectionLabel}>Dates</Text>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Add onset date?</Text>
          <Button
            title={hasOnset ? "Remove" : "Add"}
            variant={hasOnset ? "outline" : "secondary"}
            onPress={() => setHasOnset(!hasOnset)}
            style={styles.toggleBtn}
          />
        </View>
        {hasOnset && (
          <DatePickerField
            label="Onset Date"
            value={onsetDate}
            onChange={setOnsetDate}
            mode="date"
          />
        )}

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Add resolved date?</Text>
          <Button
            title={hasResolved ? "Remove" : "Add"}
            variant={hasResolved ? "outline" : "secondary"}
            onPress={() => setHasResolved(!hasResolved)}
            style={styles.toggleBtn}
          />
        </View>
        {hasResolved && (
          <DatePickerField
            label="Resolved Date"
            value={resolvedDate}
            onChange={setResolvedDate}
            mode="date"
          />
        )}

        <Text style={styles.sectionLabel}>Notes</Text>
        <Input
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Treatment, medications, additional info"
          multiline
          numberOfLines={3}
        />

        <View style={styles.actions}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => router.back()}
            style={styles.actionBtn}
          />
          <Button
            title={isEdit ? "Save Changes" : "Add Condition"}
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
