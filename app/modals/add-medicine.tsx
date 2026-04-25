// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-medicine.tsx — Add / Edit Medication
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useMedications } from "@/src/hooks/useMedications";
import "@/src/i18n";
import { MedicationInput, MedicationRoute, MedicationType } from "@/src/types";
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

export default function AddMedicineModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();

  const ROUTE_OPTIONS: { label: string; value: MedicationRoute }[] = [
    { label: t("addMedicine.routeOral"), value: "oral" },
    { label: t("addMedicine.routeTopical"), value: "topical" },
    { label: t("addMedicine.routeInjectable"), value: "injectable" },
    { label: t("addMedicine.routeInhaled"), value: "inhaled" },
    { label: t("addMedicine.routeSublingual"), value: "sublingual" },
    { label: t("addMedicine.routeOther"), value: "other" },
  ];

  const TYPE_OPTIONS: { label: string; value: MedicationType }[] = [
    { label: t("addMedicine.typeChronic"), value: "chronic" },
    { label: t("addMedicine.typeLifetime"), value: "lifetime" },
    { label: t("addMedicine.typeOccasional"), value: "occasional" },
  ];
  const isEdit = !!id;
  const { medications, add, update } = useMedications();

  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [frequency, setFrequency] = useState("");
  const [route, setRoute] = useState<MedicationRoute>("oral");
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [hasEndDate, setHasEndDate] = useState(false);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [medType, setMedType] = useState<MedicationType>("chronic");
  const [doctor, setDoctor] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = medications.find((m) => m.id === Number(id));
      if (item) {
        setName(item.name);
        setDose(item.dose);
        setFrequency(item.frequency);
        setRoute(item.route);
        setReason(item.reason ?? "");
        setStartDate(new Date(item.start_date));
        if (item.end_date) {
          setHasEndDate(true);
          setEndDate(new Date(item.end_date));
        }
        setMedType(item.medication_type);
        setDoctor(item.prescribing_doctor ?? "");
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = t("addMedicine.nameRequired");
    if (!dose.trim()) e.dose = t("addMedicine.doseRequired");
    if (!frequency.trim()) e.frequency = t("addMedicine.frequencyRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: MedicationInput = {
        name: name.trim(),
        dose: dose.trim(),
        frequency: frequency.trim(),
        route,
        reason: reason.trim() || null,
        start_date: startDate.toISOString(),
        end_date: hasEndDate && endDate ? endDate.toISOString() : null,
        medication_type: medType,
        prescribing_doctor: doctor.trim() || null,
        notes: notes.trim() || null,
        is_active: 1,
      };
      if (isEdit && id) {
        await update(Number(id), input);
      } else {
        await add(input);
      }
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
        title={isEdit ? t("addMedicine.titleEdit") : t("addMedicine.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>
          {t("addMedicine.sectionDetails")}
        </Text>
        <Input
          label={t("addMedicine.name") + " *"}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Lisinopril"
          error={errors.name}
        />
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addMedicine.dose") + " *"}
              value={dose}
              onChangeText={setDose}
              placeholder="e.g. 10 mg"
              error={errors.dose}
            />
          </View>
          <View style={styles.half}>
            <Input
              label={t("addMedicine.frequency") + " *"}
              value={frequency}
              onChangeText={setFrequency}
              placeholder="e.g. Once daily"
              error={errors.frequency}
            />
          </View>
        </View>
        <SelectField
          label={t("addMedicine.route")}
          value={route}
          options={ROUTE_OPTIONS}
          onChange={(v) => setRoute(v as MedicationRoute)}
        />
        <SelectField
          label={t("addMedicine.type")}
          value={medType}
          options={TYPE_OPTIONS}
          onChange={(v) => setMedType(v as MedicationType)}
        />

        <Text style={styles.sectionLabel}>
          {t("addMedicine.sectionPurpose")}
        </Text>
        <Input
          label={t("addMedicine.reason")}
          value={reason}
          onChangeText={setReason}
          placeholder="e.g. Hypertension management"
        />
        <Input
          label={t("addMedicine.doctor")}
          value={doctor}
          onChangeText={setDoctor}
          placeholder="e.g. Dr. Smith"
        />

        <Text style={styles.sectionLabel}>{t("addMedicine.sectionDates")}</Text>
        <DatePickerField
          label={t("addMedicine.startDate")}
          value={startDate}
          onChange={setStartDate}
          mode="date"
        />

        <View style={styles.endDateToggle}>
          <Text style={styles.endDateLabel}>{t("addMedicine.hasEndDate")}</Text>
          <Button
            title={
              hasEndDate
                ? t("addMedicine.removeEndDate")
                : t("addMedicine.addEndDate")
            }
            variant={hasEndDate ? "danger" : "outline"}
            onPress={() => {
              setHasEndDate(!hasEndDate);
              if (hasEndDate) setEndDate(null);
            }}
            style={styles.toggleBtn}
          />
        </View>
        {hasEndDate && (
          <DatePickerField
            label={t("addMedicine.endDate")}
            value={endDate ?? new Date()}
            onChange={(d) => setEndDate(d)}
            mode="date"
          />
        )}

        <Text style={styles.sectionLabel}>{t("addMedicine.sectionNotes")}</Text>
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
              isEdit ? t("common.saveChanges") : t("addMedicine.addMedication")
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
  row: { flexDirection: "row", gap: Spacing.sm },
  half: { flex: 1 },
  endDateToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  endDateLabel: {
    fontSize: FontSize.base,
    color: Colors.text,
    fontWeight: "500",
  },
  toggleBtn: { paddingHorizontal: Spacing.md },
  actions: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xl },
  actionBtn: { flex: 1 },
});
