import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { Reminder } from "../../types";
import { formatDate, formatTimeString } from "../../utils/dateUtils";
import { Card } from "../common/Card";

const typeIcon: Record<
  Reminder["reminder_type"],
  keyof typeof Ionicons.glyphMap
> = {
  medication: "medical-outline",
  lab: "flask-outline",
  bp_check: "pulse-outline",
  glucose_check: "water-outline",
  general: "alarm-outline",
};

const typeColor: Record<Reminder["reminder_type"], string> = {
  medication: Colors.accent,
  lab: Colors.chartOrange,
  bp_check: Colors.danger,
  glucose_check: Colors.chartBlue,
  general: Colors.secondary,
};

interface ReminderWidgetProps {
  reminders: Reminder[];
  onPress?: () => void;
}

export function ReminderWidget({ reminders, onPress }: ReminderWidgetProps) {
  if (!reminders.length) return null;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Ionicons name="alarm-outline" size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Reminders</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{reminders.length} active</Text>
          </View>
        </View>

        {reminders.slice(0, 3).map((reminder) => {
          const color = typeColor[reminder.reminder_type] ?? Colors.primary;
          const icon = typeIcon[reminder.reminder_type] ?? "alarm-outline";
          return (
            <View key={reminder.id} style={styles.reminderRow}>
              <View style={[styles.iconBox, { backgroundColor: color + "20" }]}>
                <Ionicons name={icon} size={16} color={color} />
              </View>
              <View style={styles.reminderInfo}>
                <Text style={styles.reminderTitle} numberOfLines={1}>
                  {reminder.title}
                </Text>
                <Text style={styles.reminderTime}>
                  {formatTimeString(reminder.time)} · {reminder.frequency}
                </Text>
              </View>
              <Text style={styles.nextDue}>
                {formatDate(reminder.next_due)}
              </Text>
            </View>
          );
        })}

        {reminders.length > 3 && (
          <Text style={styles.more}>
            +{reminders.length - 3} more reminders
          </Text>
        )}
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: Spacing.base, marginBottom: Spacing.md },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  cardTitle: { fontSize: FontSize.md, fontWeight: "700", color: Colors.text },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: "600",
    color: Colors.primary,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderInfo: { flex: 1 },
  reminderTitle: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.text,
  },
  reminderTime: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
  nextDue: { fontSize: FontSize.xs, color: Colors.textMuted },
  more: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: "center",
    paddingTop: Spacing.sm,
  },
});
