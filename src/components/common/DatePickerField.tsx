// ─────────────────────────────────────────────────────────────────────────────
// DatePickerField – cross-platform date input using @react-native-community/datetimepicker
// ─────────────────────────────────────────────────────────────────────────────
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import { formatDate, formatDateTime } from "../../utils/dateUtils";
import { Button } from "./Button";

interface DatePickerFieldProps {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  mode?: "date" | "datetime" | "time";
  error?: string;
}

export function DatePickerField({
  label,
  value,
  onChange,
  mode = "date",
  error,
}: DatePickerFieldProps) {
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState(value);

  const displayValue =
    mode === "datetime"
      ? formatDateTime(value.toISOString())
      : mode === "time"
        ? value.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : formatDate(value.toISOString());

  const handleChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") {
      setShow(false);
      if (selected) onChange(selected);
    } else {
      if (selected) setTempDate(selected);
    }
  };

  const handleConfirm = () => {
    onChange(tempDate);
    setShow(false);
  };

  if (Platform.OS === "android") {
    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <TouchableOpacity
          style={[styles.input, !!error && styles.inputError]}
          onPress={() => setShow(true)}
        >
          <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
          <Text style={styles.valueText}>{displayValue}</Text>
          <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
        </TouchableOpacity>
        {error && <Text style={styles.error}>{error}</Text>}
        {show && (
          <DateTimePicker
            value={value}
            mode={mode}
            display="default"
            onChange={handleChange}
            maximumDate={new Date()}
          />
        )}
      </View>
    );
  }

  // iOS: show in modal
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[styles.input, !!error && styles.inputError]}
        onPress={() => {
          setTempDate(value);
          setShow(true);
        }}
      >
        <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
        <Text style={styles.valueText}>{displayValue}</Text>
        <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
      </TouchableOpacity>
      {error && <Text style={styles.error}>{error}</Text>}

      <Modal visible={show} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>{label ?? "Select Date"}</Text>
            <DateTimePicker
              value={tempDate}
              mode={mode}
              display="spinner"
              onChange={handleChange}
              maximumDate={new Date()}
              style={styles.picker}
            />
            <View style={styles.pickerActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShow(false)}
                style={styles.actionBtn}
              />
              <Button
                title="Confirm"
                onPress={handleConfirm}
                style={styles.actionBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md - 2,
    gap: Spacing.sm,
  },
  inputError: { borderColor: Colors.danger },
  valueText: { flex: 1, fontSize: FontSize.base, color: Colors.text },
  error: { fontSize: FontSize.xs, color: Colors.danger, marginTop: Spacing.xs },
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: "flex-end",
  },
  pickerModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  pickerTitle: {
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  picker: { width: "100%" },
  pickerActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  actionBtn: { flex: 1 },
});
