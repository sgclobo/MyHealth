// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-vitals.tsx — Add / Edit Vital Signs
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useProfile } from "@/src/hooks/useProfile";
import { useVitals } from "@/src/hooks/useVitals";
import "@/src/i18n";
import { VitalSignInput } from "@/src/types";
import {
    calculateBMI,
    calculateBMRFromProfile,
    calculateWeightToHeight,
    calculateWHtR,
} from "@/src/utils/healthCalculations";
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

export default function AddVitalsModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();
  const isEdit = !!id;
  const { vitals, add, update } = useVitals();
  const { profile } = useProfile();

  // ── form state ──────────────────────────────────────────────────────────
  const [date, setDate] = useState(new Date());
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [waist, setWaist] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── pre-fill when editing ────────────────────────────────────────────────
  useEffect(() => {
    if (isEdit && id) {
      const item = vitals.find((v) => v.id === Number(id));
      if (item) {
        setDate(new Date(item.date));
        setHeight(item.height?.toString() ?? "");
        setWeight(item.weight?.toString() ?? "");
        setSystolic(item.systolic?.toString() ?? "");
        setDiastolic(item.diastolic?.toString() ?? "");
        setPulse(item.pulse?.toString() ?? "");
        setBloodSugar(item.blood_sugar?.toString() ?? "");
        setWaist(item.waist_circumference?.toString() ?? "");
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  // ── validation ───────────────────────────────────────────────────────────
  function validate() {
    const e: Record<string, string> = {};
    const num = (v: string) => v.trim() !== "" && isNaN(Number(v));
    if (num(height)) e.height = "Must be a number";
    if (num(height)) e.height = t("common.mustBeNumber");
    if (num(weight)) e.weight = t("common.mustBeNumber");
    if (num(systolic)) e.systolic = t("common.mustBeNumber");
    if (num(diastolic)) e.diastolic = t("common.mustBeNumber");
    if (num(pulse)) e.pulse = t("common.mustBeNumber");
    if (num(bloodSugar)) e.bloodSugar = t("common.mustBeNumber");
    if (num(waist)) e.waist = t("common.mustBeNumber");
    const hasAny =
      height.trim() ||
      weight.trim() ||
      systolic.trim() ||
      diastolic.trim() ||
      pulse.trim() ||
      bloodSugar.trim() ||
      waist.trim();
    if (!hasAny) e.general = t("addVitals.enterAtLeastOne");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ── submit ───────────────────────────────────────────────────────────────
  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const h = height.trim() ? Number(height) : undefined;
      const w = weight.trim() ? Number(weight) : undefined;
      const sys = systolic.trim() ? Number(systolic) : undefined;
      const dia = diastolic.trim() ? Number(diastolic) : undefined;

      const bmi = h && w ? calculateBMI(w, h) : null;
      // Use real DOB + sex from profile for Mifflin-St Jeor BMR
      const bmr =
        h && w
          ? calculateBMRFromProfile(w, h, profile?.date_of_birth, profile?.sex)
          : null;
      const whtr = waist.trim() && h ? calculateWHtR(Number(waist), h) : null;
      const whr2 = h && w ? calculateWeightToHeight(w, h) : null;

      const input: VitalSignInput = {
        date: date.toISOString(),
        height: h ?? null,
        weight: w ?? null,
        systolic: sys ?? null,
        diastolic: dia ?? null,
        pulse: pulse.trim() ? Number(pulse) : null,
        blood_sugar: bloodSugar.trim() ? Number(bloodSugar) : null,
        waist_circumference: waist.trim() ? Number(waist) : null,
        notes: notes.trim() || null,
        bmi: bmi ?? null,
        bmr: bmr ?? null,
        waist_to_height_ratio: whtr ?? null,
        weight_to_height_ratio: whr2 ?? null,
      };

      if (isEdit && id) {
        await update(Number(id), input);
      } else {
        await add(input);
      }
      router.back();
    } catch (err) {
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
        title={isEdit ? t("addVitals.titleEdit") : t("addVitals.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {errors.general ? (
          <Text style={styles.errorBanner}>{errors.general}</Text>
        ) : null}

        <Text style={styles.sectionLabel}>
          {t("addVitals.sectionDateTime")}
        </Text>
        <DatePickerField
          label="Date / Time"
          value={date}
          onChange={setDate}
          mode="datetime"
        />

        <Text style={styles.sectionLabel}>{t("addVitals.sectionBody")}</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addVitals.height")}
              value={height}
              onChangeText={setHeight}
              keyboardType="decimal-pad"
              placeholder="e.g. 175"
              unit="cm"
              error={errors.height}
            />
          </View>
          <View style={styles.half}>
            <Input
              label={t("addVitals.weight")}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="e.g. 72.5"
              unit="kg"
              error={errors.weight}
            />
          </View>
        </View>
        <Input
          label={t("addVitals.waist")}
          value={waist}
          onChangeText={setWaist}
          keyboardType="decimal-pad"
          placeholder="e.g. 88"
          unit="cm"
          error={errors.waist}
        />

        <Text style={styles.sectionLabel}>{t("addVitals.sectionBP")}</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addVitals.systolic")}
              value={systolic}
              onChangeText={setSystolic}
              keyboardType="number-pad"
              placeholder="e.g. 120"
              unit="mmHg"
              error={errors.systolic}
            />
          </View>
          <View style={styles.half}>
            <Input
              label={t("addVitals.diastolic")}
              value={diastolic}
              onChangeText={setDiastolic}
              keyboardType="number-pad"
              placeholder="e.g. 80"
              unit="mmHg"
              error={errors.diastolic}
            />
          </View>
        </View>
        <Input
          label={t("addVitals.pulse")}
          value={pulse}
          onChangeText={setPulse}
          keyboardType="number-pad"
          placeholder="e.g. 72"
          unit="bpm"
          error={errors.pulse}
        />

        <Text style={styles.sectionLabel}>
          {t("addVitals.sectionBloodSugar")}
        </Text>
        <Input
          label={t("addVitals.bloodSugar")}
          value={bloodSugar}
          onChangeText={setBloodSugar}
          keyboardType="decimal-pad"
          placeholder="e.g. 95"
          unit="mg/dL"
          error={errors.bloodSugar}
        />

        <Text style={styles.sectionLabel}>{t("addVitals.sectionNotes")}</Text>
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
            title={isEdit ? t("common.saveChanges") : t("addVitals.logEntry")}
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
  errorBanner: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
    padding: Spacing.sm,
    borderRadius: 8,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  actions: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xl },
  actionBtn: { flex: 1 },
});
