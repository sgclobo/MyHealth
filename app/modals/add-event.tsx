// ─────────────────────────────────────────────────────────────────────────────
// app/modals/add-event.tsx — Add / Edit Health Event
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Spacing } from "@/src/constants/theme";
import { useEvents } from "@/src/hooks/useEvents";
import "@/src/i18n";
import { EventSeverity, HealthEventInput } from "@/src/types";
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

export default function AddEventModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();

  const SEVERITY_OPTIONS: { label: string; value: EventSeverity }[] = [
    { label: t("addEvent.severityMild"), value: "mild" },
    { label: t("addEvent.severityModerate"), value: "moderate" },
    { label: t("addEvent.severitySevere"), value: "severe" },
    { label: t("addEvent.severityCritical"), value: "critical" },
  ];
  const isEdit = !!id;
  const { events, add, update } = useEvents();

  const [eventDate, setEventDate] = useState(new Date());
  const [disturbanceType, setDisturbanceType] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [severity, setSeverity] = useState<EventSeverity>("mild");
  const [duration, setDuration] = useState("");
  const [trigger, setTrigger] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [outcome, setOutcome] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      const item = events.find((e) => e.id === Number(id));
      if (item) {
        setEventDate(new Date(item.event_date));
        setDisturbanceType(item.disturbance_type);
        setSymptoms(item.symptoms);
        setSeverity(item.severity);
        setDuration(item.duration ?? "");
        setTrigger(item.possible_trigger ?? "");
        setActionTaken(item.action_taken ?? "");
        setOutcome(item.outcome ?? "");
        setNotes(item.notes ?? "");
      }
    }
  }, [isEdit, id]);

  function validate() {
    const e: Record<string, string> = {};
    if (!disturbanceType.trim())
      e.disturbanceType = t("addEvent.eventTypeRequired");
    if (!symptoms.trim()) e.symptoms = t("addEvent.symptomsRequired");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const input: HealthEventInput = {
        event_date: eventDate.toISOString(),
        disturbance_type: disturbanceType.trim(),
        symptoms: symptoms.trim(),
        severity,
        duration: duration.trim() || null,
        possible_trigger: trigger.trim() || null,
        action_taken: actionTaken.trim() || null,
        outcome: outcome.trim() || null,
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
        title={isEdit ? t("addEvent.titleEdit") : t("addEvent.titleAdd")}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionLabel}>{t("addEvent.sectionWhen")}</Text>
        <DatePickerField
          label="Date & Time"
          value={eventDate}
          onChange={setEventDate}
          mode="datetime"
        />

        <Text style={styles.sectionLabel}>{t("addEvent.sectionDetails")}</Text>
        <Input
          label={t("addEvent.eventType") + " *"}
          value={disturbanceType}
          onChangeText={setDisturbanceType}
          placeholder="e.g. Hypertensive spike, Hypoglycemia, Chest pain"
          error={errors.disturbanceType}
        />
        <Input
          label={t("addEvent.symptoms") + " *"}
          value={symptoms}
          onChangeText={setSymptoms}
          placeholder="Describe your symptoms"
          multiline
          numberOfLines={3}
          error={errors.symptoms}
        />
        <SelectField
          label={t("addEvent.severity")}
          value={severity}
          options={SEVERITY_OPTIONS}
          onChange={(v) => setSeverity(v as EventSeverity)}
        />
        <Input
          label={t("addEvent.duration")}
          value={duration}
          onChangeText={setDuration}
          placeholder="e.g. 30 minutes, 2 hours"
        />

        <Text style={styles.sectionLabel}>{t("addEvent.sectionContext")}</Text>
        <Input
          label={t("addEvent.trigger")}
          value={trigger}
          onChangeText={setTrigger}
          placeholder="e.g. Skipped medication, physical exertion"
          multiline
          numberOfLines={2}
        />
        <Input
          label={t("addEvent.actionTaken")}
          value={actionTaken}
          onChangeText={setActionTaken}
          placeholder="e.g. Took rescue medication, rested"
          multiline
          numberOfLines={2}
        />
        <Input
          label={t("addEvent.outcome")}
          value={outcome}
          onChangeText={setOutcome}
          placeholder="e.g. Resolved in 1 hour, ER visit required"
        />

        <Text style={styles.sectionLabel}>{t("addEvent.sectionNotes")}</Text>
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
            title={isEdit ? t("common.saveChanges") : t("addEvent.logEvent")}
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
