// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-procedure.tsx — Add / Edit Procedure / Surgery
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useHistory } from "@/src/hooks/useHistory";
import "@/src/i18n";
import { ProcedureInput } from "@/src/types";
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

export default function AddProcedureModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();
  const isEdit = !!id;
  const { addProcedure, procedures } = useHistory();

  const [procedureName, setProcedureName] = useState("");
  const [procedureDate, setProcedureDate] = useState(new Date());
  const [facility, setFacility] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = procedures.find((p) => p.id === Number(id));
      if (item) {
        setProcedureName(item.procedure_name);
        setProcedureDate(new Date(item.procedure_date));
        setFacility(item.facility ?? "");
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!procedureName.trim())
      e.procedureName = t("addProcedure.procedureRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: ProcedureInput = {
        procedure_name: procedureName.trim(),
        procedure_date: procedureDate.toISOString(),
        facility: facility.trim() || null,
        notes: notes.trim() || null,
      };
      await addProcedure(input);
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
          isEdit ? t("addProcedure.titleEdit") : t("addProcedure.titleAdd")
        }
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>
          {t("addProcedure.sectionDetails")}
        </Text>
        <Input
          label={t("addProcedure.procedureName") + " *"}
          value={procedureName}
          onChangeText={setProcedureName}
          placeholder="e.g. Appendectomy, Coronary angioplasty"
          error={errors.procedureName}
        />
        <Input
          label={t("addProcedure.facility")}
          value={facility}
          onChangeText={setFacility}
          placeholder="e.g. City General Hospital"
        />

        <Text style={styles.sectionLabel}>{t("addProcedure.sectionDate")}</Text>
        <DatePickerField
          label={t("addProcedure.procedureDate")}
          value={procedureDate}
          onChange={setProcedureDate}
          mode="date"
        />

        <Text style={styles.sectionLabel}>
          {t("addProcedure.sectionNotes")}
        </Text>
        <Input
          label={t("common.notes")}
          value={notes}
          onChangeText={setNotes}
          placeholder={t("common.notes")}
          multiline
          numberOfLines={4}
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
              isEdit ? t("common.saveChanges") : t("addProcedure.addProcedure")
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
  actions: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xl },
  actionBtn: { flex: 1 },
});
