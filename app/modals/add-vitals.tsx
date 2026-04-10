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
import { VitalSignInput } from "@/src/types";
import {
    calculateBMI,
    calculateBMRFromProfile,
    calculateWeightToHeight,
    calculateWHtR,
} from "@/src/utils/healthCalculations";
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

export default function AddVitalsModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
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
    if (num(weight)) e.weight = "Must be a number";
    if (num(systolic)) e.systolic = "Must be a number";
    if (num(diastolic)) e.diastolic = "Must be a number";
    if (num(pulse)) e.pulse = "Must be a number";
    if (num(bloodSugar)) e.bloodSugar = "Must be a number";
    if (num(waist)) e.waist = "Must be a number";

    const hasAny =
      height.trim() ||
      weight.trim() ||
      systolic.trim() ||
      diastolic.trim() ||
      pulse.trim() ||
      bloodSugar.trim() ||
      waist.trim();
    if (!hasAny) e.general = "Enter at least one measurement.";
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
      <ModalHeader title={isEdit ? "Edit Vitals" : "Log Vitals"} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {errors.general ? (
          <Text style={styles.errorBanner}>{errors.general}</Text>
        ) : null}

        <Text style={styles.sectionLabel}>Date & Time</Text>
        <DatePickerField
          label="Date / Time"
          value={date}
          onChange={setDate}
          mode="datetime"
        />

        <Text style={styles.sectionLabel}>Body Measurements</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Height"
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
              label="Weight"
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
          label="Waist Circumference"
          value={waist}
          onChangeText={setWaist}
          keyboardType="decimal-pad"
          placeholder="e.g. 88"
          unit="cm"
          error={errors.waist}
        />

        <Text style={styles.sectionLabel}>Blood Pressure & Pulse</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Systolic"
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
              label="Diastolic"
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
          label="Pulse"
          value={pulse}
          onChangeText={setPulse}
          keyboardType="number-pad"
          placeholder="e.g. 72"
          unit="bpm"
          error={errors.pulse}
        />

        <Text style={styles.sectionLabel}>Blood Sugar</Text>
        <Input
          label="Fasting Blood Sugar"
          value={bloodSugar}
          onChangeText={setBloodSugar}
          keyboardType="decimal-pad"
          placeholder="e.g. 95"
          unit="mg/dL"
          error={errors.bloodSugar}
        />

        <Text style={styles.sectionLabel}>Notes</Text>
        <Input
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Any additional notes…"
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
            title={isEdit ? "Save Changes" : "Log Entry"}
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
