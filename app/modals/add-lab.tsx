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
import "@/src/i18n";
import { LabResultInput } from "@/src/types";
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

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
  (v) => ({ label: v, value: v }),
);

export default function AddLabModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();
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
    if (num(totalCholesterol)) e.totalCholesterol = t("common.mustBeNumber");
    if (num(hdl)) e.hdl = t("common.mustBeNumber");
    if (num(ldl)) e.ldl = t("common.mustBeNumber");
    if (num(triglycerides)) e.triglycerides = t("common.mustBeNumber");
    if (num(hba1c)) e.hba1c = t("common.mustBeNumber");
    if (num(fastingGlucose)) e.fastingGlucose = t("common.mustBeNumber");
    if (num(creatinine)) e.creatinine = t("common.mustBeNumber");
    if (num(uricAcid)) e.uricAcid = t("common.mustBeNumber");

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
    if (!hasAny) e.general = t("addLab.enterAtLeastOne");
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
        title={isEdit ? t("addLab.titleEdit") : t("addLab.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {errors.general ? (
          <Text style={styles.errorBanner}>{errors.general}</Text>
        ) : null}

        <Text style={styles.sectionLabel}>{t("addLab.sectionTestDate")}</Text>
        <DatePickerField
          label="Test Date"
          value={testDate}
          onChange={setTestDate}
          mode="date"
        />

        <Text style={styles.sectionLabel}>{t("addLab.sectionLipid")}</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addLab.totalCholesterol")}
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
              label={t("addLab.hdl")}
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
              label={t("addLab.ldl")}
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
              label={t("addLab.triglycerides")}
              value={triglycerides}
              onChangeText={setTriglycerides}
              keyboardType="decimal-pad"
              placeholder="e.g. 140"
              unit="mg/dL"
              error={errors.triglycerides}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t("addLab.sectionBloodSugar")}</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addLab.hba1c")}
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
              label={t("addLab.fastingGlucose")}
              value={fastingGlucose}
              onChangeText={setFastingGlucose}
              keyboardType="decimal-pad"
              placeholder="e.g. 92"
              unit="mg/dL"
              error={errors.fastingGlucose}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t("addLab.sectionKidney")}</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label={t("addLab.creatinine")}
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
              label={t("addLab.uricAcid")}
              value={uricAcid}
              onChangeText={setUricAcid}
              keyboardType="decimal-pad"
              placeholder="e.g. 5.5"
              unit="mg/dL"
              error={errors.uricAcid}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t("addLab.sectionBloodGroup")}</Text>
        <SelectField
          label={t("addLab.bloodGroup")}
          value={bloodGroup}
          options={BLOOD_GROUPS}
          onChange={setBloodGroup}
          placeholder="Select blood group"
        />

        <Text style={styles.sectionLabel}>{t("addLab.sectionNotes")}</Text>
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
            title={isEdit ? t("common.saveChanges") : t("addLab.logResults")}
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
