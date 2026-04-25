// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-reminder.tsx — Add / Edit Reminder
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useReminders } from "@/src/hooks/useReminders";
import "@/src/i18n";
import { ReminderFrequency, ReminderInput, ReminderType } from "@/src/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

export default function AddReminderModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();

  const TYPE_OPTIONS: { label: string; value: ReminderType }[] = [
    { label: t("addReminder.typeMedication"), value: "medication" },
    { label: t("addReminder.typeLab"), value: "lab" },
    { label: t("addReminder.typeBP"), value: "bp_check" },
    { label: t("addReminder.typeGlucose"), value: "glucose_check" },
    { label: t("addReminder.typeGeneral"), value: "general" },
  ];

  const FREQ_OPTIONS: { label: string; value: ReminderFrequency }[] = [
    { label: t("addReminder.freqOnce"), value: "once" },
    { label: t("addReminder.freqDaily"), value: "daily" },
    { label: t("addReminder.freqWeekly"), value: "weekly" },
    { label: t("addReminder.freqMonthly"), value: "monthly" },
  ];
  const isEdit = !!id;
  const { reminders, add, update } = useReminders();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reminderType, setReminderType] = useState<ReminderType>("medication");
  const [frequency, setFrequency] = useState<ReminderFrequency>("daily");
  const [timeDate, setTimeDate] = useState<Date>(() => {
    const d = new Date();
    d.setSeconds(0, 0);
    return d;
  });
  const [nextDue, setNextDue] = useState(new Date());
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = reminders.find((r) => r.id === Number(id));
      if (item) {
        setTitle(item.title);
        setDescription(item.description ?? "");
        setReminderType(item.reminder_type);
        setFrequency(item.frequency);
        // parse HH:MM into a Date for the picker
        const [h, m] = item.time.split(":").map(Number);
        const t = new Date();
        t.setHours(h, m, 0, 0);
        setTimeDate(t);
        setNextDue(new Date(item.next_due));
        setIsActive(!!item.is_active);
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = t("addReminder.titleRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const hh = String(timeDate.getHours()).padStart(2, "0");
      const mm = String(timeDate.getMinutes()).padStart(2, "0");
      const input: ReminderInput = {
        title: title.trim(),
        description: description.trim() || null,
        reminder_type: reminderType,
        frequency,
        time: `${hh}:${mm}`,
        next_due: nextDue.toISOString(),
        is_active: isActive ? 1 : 0,
        days_of_week: null,
        linked_medication_id: null,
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
        title={isEdit ? t("addReminder.titleEdit") : t("addReminder.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>
          {t("addReminder.sectionDetails")}
        </Text>
        <Input
          label={t("addReminder.title") + " *"}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Take Lisinopril, Morning BP check"
          error={errors.title}
        />
        <Input
          label={t("addReminder.description")}
          value={description}
          onChangeText={setDescription}
          placeholder="Optional additional details"
          multiline
          numberOfLines={2}
        />
        <SelectField
          label={t("addReminder.type")}
          value={reminderType}
          options={TYPE_OPTIONS}
          onChange={(v) => setReminderType(v as ReminderType)}
        />
        <SelectField
          label={t("addReminder.frequency")}
          value={frequency}
          options={FREQ_OPTIONS}
          onChange={(v) => setFrequency(v as ReminderFrequency)}
        />

        <Text style={styles.sectionLabel}>
          {t("addReminder.sectionSchedule")}
        </Text>
        <DatePickerField
          label={t("addReminder.time")}
          value={timeDate}
          onChange={setTimeDate}
          mode="time"
        />
        <DatePickerField
          label={t("addReminder.nextDue")}
          value={nextDue}
          onChange={setNextDue}
          mode="date"
        />

        <View style={styles.activeRow}>
          <Text style={styles.activeLabel}>{t("addReminder.active")}</Text>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ true: Colors.success, false: Colors.borderLight }}
            thumbColor={Colors.surface}
          />
        </View>

        <View style={styles.actions}>
          <Button
            title={t("common.cancel")}
            variant="outline"
            onPress={() => router.back()}
            style={styles.actionBtn}
          />
          <Button
            title={
              isEdit ? t("common.saveChanges") : t("addReminder.addReminder")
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
  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.sm,
  },
  activeLabel: {
    fontSize: FontSize.base,
    fontWeight: "600",
    color: Colors.text,
  },
  actions: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xl },
  actionBtn: { flex: 1 },
});
