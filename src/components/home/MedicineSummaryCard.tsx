import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import type { Medication } from "../../types";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface MedicineSummaryCardProps {
  medications: Medication[];
  onPress?: () => void;
}

export function MedicineSummaryCard({
  medications,
  onPress,
}: MedicineSummaryCardProps) {
  const active = medications.filter((m) => m.is_active === 1);
  const chronic = active.filter(
    (m) => m.medication_type === "chronic" || m.medication_type === "lifetime",
  );
  const occasional = active.filter((m) => m.medication_type === "occasional");

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View style={styles.iconBox}>
              <Ionicons name="medical" size={18} color={Colors.accent} />
            </View>
            <Text style={styles.cardTitle}>Active Medicines</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{active.length}</Text>
          </View>
        </View>

        {active.length === 0 ? (
          <Text style={styles.empty}>No active medications</Text>
        ) : (
          <View style={styles.list}>
            {active.slice(0, 4).map((med) => (
              <View key={med.id} style={styles.medRow}>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        med.medication_type === "occasional"
                          ? Colors.warning
                          : Colors.accent,
                    },
                  ]}
                />
                <Text style={styles.medName} numberOfLines={1}>
                  {med.name}
                </Text>
                <Text style={styles.medDose}>
                  {med.dose} · {med.frequency}
                </Text>
              </View>
            ))}
            {active.length > 4 && (
              <Text style={styles.more}>+{active.length - 4} more</Text>
            )}
          </View>
        )}

        <View style={styles.summary}>
          {chronic.length > 0 && (
            <Badge
              label={`${chronic.length} Chronic`}
              color="purple"
              size="sm"
            />
          )}
          {occasional.length > 0 && (
            <Badge
              label={`${occasional.length} Occasional`}
              color="warning"
              size="sm"
            />
          )}
        </View>

        <View style={styles.footer}>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
          <Text style={styles.footerText}>View all medicines</Text>
        </View>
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
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentLight,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: FontSize.md, fontWeight: "700", color: Colors.text },
  countBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accentLight,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.accent },
  empty: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  list: { gap: Spacing.sm, marginBottom: Spacing.sm },
  medRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3 },
  medName: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.text,
  },
  medDose: { fontSize: FontSize.xs, color: Colors.textMuted },
  summary: { flexDirection: "row", gap: Spacing.sm, marginBottom: Spacing.sm },
  more: { fontSize: FontSize.xs, color: Colors.textMuted },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  footerText: { fontSize: FontSize.xs, color: Colors.textMuted },
});
