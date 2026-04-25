// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-allergy.tsx — Add / Edit Allergy
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useHistory } from "@/src/hooks/useHistory";
import "@/src/i18n";
import { AllergyInput, AllergySeverity } from "@/src/types";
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

export default function AddAllergyModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();

  const SEVERITY_OPTIONS: { label: string; value: AllergySeverity }[] = [
    { label: t("addAllergy.severityMild"), value: "mild" },
    { label: t("addAllergy.severityModerate"), value: "moderate" },
    { label: t("addAllergy.severitySevere"), value: "severe" },
    { label: t("addAllergy.severityAnaphylactic"), value: "anaphylactic" },
  ];
  const isEdit = !!id;
  const { addAllergy, allergies } = useHistory();

  const [allergen, setAllergen] = useState("");
  const [reaction, setReaction] = useState("");
  const [severity, setSeverity] = useState<AllergySeverity>("mild");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = allergies.find((a) => a.id === Number(id));
      if (item) {
        setAllergen(item.allergen);
        setReaction(item.reaction);
        setSeverity(item.severity);
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!allergen.trim()) e.allergen = t("addAllergy.allergenRequired");
    if (!reaction.trim()) e.reaction = t("addAllergy.reactionRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: AllergyInput = {
        allergen: allergen.trim(),
        reaction: reaction.trim(),
        severity,
        notes: notes.trim() || null,
      };
      await addAllergy(input);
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
        title={isEdit ? t("addAllergy.titleEdit") : t("addAllergy.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>
          {t("addAllergy.sectionDetails")}
        </Text>
        <Input
          label={t("addAllergy.allergen") + " *"}
          value={allergen}
          onChangeText={setAllergen}
          placeholder="e.g. Penicillin, Peanuts, Latex"
          error={errors.allergen}
        />
        <Input
          label={t("addAllergy.reaction") + " *"}
          value={reaction}
          onChangeText={setReaction}
          placeholder="e.g. Hives, difficulty breathing, anaphylaxis"
          multiline
          numberOfLines={2}
          error={errors.reaction}
        />
        <SelectField
          label={t("addAllergy.severity")}
          value={severity}
          options={SEVERITY_OPTIONS}
          onChange={(v) => setSeverity(v as AllergySeverity)}
        />

        <Text style={styles.sectionLabel}>{t("addAllergy.sectionNotes")}</Text>
        <Input
          label="Notes"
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
              isEdit ? t("common.saveChanges") : t("addAllergy.addAllergy")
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
