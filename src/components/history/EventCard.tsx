import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { HealthEvent } from "../../types";
import { formatDateTime } from "../../utils/dateUtils";
import { Badge } from "../common/Badge";

interface EventCardProps {
  event: HealthEvent;
  onPress?: () => void;
  onDelete?: () => void;
}

const severityColor: Record<HealthEvent["severity"], string> = {
  mild: "success",
  moderate: "warning",
  severe: "danger",
  critical: "purple",
};

const severityBarColor: Record<HealthEvent["severity"], string> = {
  mild: Colors.secondary,
  moderate: Colors.warning,
  severe: Colors.danger,
  critical: Colors.accent,
};

export function EventCard({ event, onPress, onDelete }: EventCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View
        style={[
          styles.severityBar,
          { backgroundColor: severityBarColor[event.severity] },
        ]}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.type}>{event.disturbance_type}</Text>
            <Badge
              label={event.severity}
              color={severityColor[event.severity] as any}
              size="sm"
            />
          </View>
          {onDelete && (
            <TouchableOpacity
              onPress={onDelete}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <Ionicons
                name="trash-outline"
                size={15}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.date}>{formatDateTime(event.event_date)}</Text>
        <Text style={styles.symptoms} numberOfLines={2}>
          {event.symptoms}
        </Text>

        {(event.duration || event.possible_trigger) && (
          <View style={styles.meta}>
            {event.duration && (
              <View style={styles.metaItem}>
                <Ionicons
                  name="time-outline"
                  size={12}
                  color={Colors.textMuted}
                />
                <Text style={styles.metaText}>{event.duration}</Text>
              </View>
            )}
            {event.possible_trigger && (
              <View style={styles.metaItem}>
                <Ionicons
                  name="alert-circle-outline"
                  size={12}
                  color={Colors.textMuted}
                />
                <Text style={styles.metaText} numberOfLines={1}>
                  {event.possible_trigger}
                </Text>
              </View>
            )}
          </View>
        )}

        {event.outcome && (
          <View style={styles.outcomeRow}>
            <Ionicons
              name="checkmark-circle-outline"
              size={13}
              color={Colors.secondary}
            />
            <Text style={styles.outcome} numberOfLines={1}>
              {event.outcome}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  severityBar: { width: 4 },
  content: { flex: 1, padding: Spacing.base },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
    flexWrap: "wrap",
  },
  type: { fontSize: FontSize.base, fontWeight: "700", color: Colors.text },
  date: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  symptoms: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  meta: { flexDirection: "row", gap: Spacing.md, marginTop: Spacing.xs },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted, flex: 1 },
  outcomeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: Spacing.xs,
  },
  outcome: {
    fontSize: FontSize.xs,
    color: Colors.secondary,
    fontWeight: "500",
    flex: 1,
  },
});
