// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-lab.tsx — Add / Edit Lab Results
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useLabs } from "@/src/hooks/useLabs";
import { LabResultInput } from "@/src/types";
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

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
  (v) => ({ label: v, value: v }),
);

export default function AddLabModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const { labs, add, update } = useLabs();

  const [testDate, setTestDate] = useState(new Date());
  const [totalCholesterol, setTotalCholesterol] = useState("");
  const [hdl, setHdl] = useState("");
  const [ldl, setLdl] = useState("");
  const [triglycerides, setTriglycerides] = useState("");
  const [hba1c, setHba1c] = useState("");
  const [fastingGlucose, setFastingGlucose] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [creatinine, setCreatinine] = useState("");
  const [uricAcid, setUricAcid] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = labs.find((l) => l.id === Number(id));
      if (item) {
        setTestDate(new Date(item.test_date));
        setTotalCholesterol(item.total_cholesterol?.toString() ?? "");
        setHdl(item.hdl?.toString() ?? "");
        setLdl(item.ldl?.toString() ?? "");
        setTriglycerides(item.triglycerides?.toString() ?? "");
        setHba1c(item.hba1c?.toString() ?? "");
        setFastingGlucose(item.fasting_glucose?.toString() ?? "");
        setBloodGroup(item.blood_group ?? "");
        setCreatinine(item.creatinine?.toString() ?? "");
        setUricAcid(item.uric_acid?.toString() ?? "");
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    const num = (v: string) => v.trim() !== "" && isNaN(Number(v));
    if (num(totalCholesterol)) e.totalCholesterol = "Must be a number";
    if (num(hdl)) e.hdl = "Must be a number";
    if (num(ldl)) e.ldl = "Must be a number";
    if (num(triglycerides)) e.triglycerides = "Must be a number";
    if (num(hba1c)) e.hba1c = "Must be a number";
    if (num(fastingGlucose)) e.fastingGlucose = "Must be a number";
    if (num(creatinine)) e.creatinine = "Must be a number";
    if (num(uricAcid)) e.uricAcid = "Must be a number";

    const hasAny =
      totalCholesterol ||
      hdl ||
      ldl ||
      triglycerides ||
      hba1c ||
      fastingGlucose ||
      bloodGroup ||
      creatinine ||
      uricAcid;
    if (!hasAny) e.general = "Enter at least one result.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: LabResultInput = {
        test_date: testDate.toISOString(),
        total_cholesterol: totalCholesterol.trim()
          ? Number(totalCholesterol)
          : null,
        hdl: hdl.trim() ? Number(hdl) : null,
        ldl: ldl.trim() ? Number(ldl) : null,
        triglycerides: triglycerides.trim() ? Number(triglycerides) : null,
        hba1c: hba1c.trim() ? Number(hba1c) : null,
        fasting_glucose: fastingGlucose.trim() ? Number(fastingGlucose) : null,
        blood_group: bloodGroup || null,
        creatinine: creatinine.trim() ? Number(creatinine) : null,
        uric_acid: uricAcid.trim() ? Number(uricAcid) : null,
        notes: notes.trim() || null,
      };
      if (isEdit && id) {
        await update(Number(id), input);
      } else {
        await add(input);
      }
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
      <ModalHeader title={isEdit ? "Edit Lab Results" : "Log Lab Results"} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {errors.general ? (
          <Text style={styles.errorBanner}>{errors.general}</Text>
        ) : null}

        <Text style={styles.sectionLabel}>Test Date</Text>
        <DatePickerField
          label="Test Date"
          value={testDate}
          onChange={setTestDate}
          mode="date"
        />

        <Text style={styles.sectionLabel}>Lipid Panel</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Total Cholesterol"
              value={totalCholesterol}
              onChangeText={setTotalCholesterol}
              keyboardType="decimal-pad"
              placeholder="e.g. 185"
              unit="mg/dL"
              error={errors.totalCholesterol}
            />
          </View>
          <View style={styles.half}>
            <Input
              label="HDL"
              value={hdl}
              onChangeText={setHdl}
              keyboardType="decimal-pad"
              placeholder="e.g. 55"
              unit="mg/dL"
              error={errors.hdl}
            />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="LDL"
              value={ldl}
              onChangeText={setLdl}
              keyboardType="decimal-pad"
              placeholder="e.g. 110"
              unit="mg/dL"
              error={errors.ldl}
            />
          </View>
          <View style={styles.half}>
            <Input
              label="Triglycerides"
              value={triglycerides}
              onChangeText={setTriglycerides}
              keyboardType="decimal-pad"
              placeholder="e.g. 140"
              unit="mg/dL"
              error={errors.triglycerides}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Blood Sugar</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="HbA1c"
              value={hba1c}
              onChangeText={setHba1c}
              keyboardType="decimal-pad"
              placeholder="e.g. 5.4"
              unit="%"
              error={errors.hba1c}
            />
          </View>
          <View style={styles.half}>
            <Input
              label="Fasting Glucose"
              value={fastingGlucose}
              onChangeText={setFastingGlucose}
              keyboardType="decimal-pad"
              placeholder="e.g. 92"
              unit="mg/dL"
              error={errors.fastingGlucose}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Kidney & Other</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Creatinine"
              value={creatinine}
              onChangeText={setCreatinine}
              keyboardType="decimal-pad"
              placeholder="e.g. 0.9"
              unit="mg/dL"
              error={errors.creatinine}
            />
          </View>
          <View style={styles.half}>
            <Input
              label="Uric Acid"
              value={uricAcid}
              onChangeText={setUricAcid}
              keyboardType="decimal-pad"
              placeholder="e.g. 5.5"
              unit="mg/dL"
              error={errors.uricAcid}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Blood Group</Text>
        <SelectField
          label="Blood Group"
          value={bloodGroup}
          options={BLOOD_GROUPS}
          onChange={setBloodGroup}
          placeholder="Select blood group"
        />

        <Text style={styles.sectionLabel}>Notes</Text>
        <Input
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Lab facility, fasting status, etc."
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
            title={isEdit ? "Save Changes" : "Log Results"}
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
