import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  bgColor?: string;
  trend?: "up" | "down" | "stable";
  style?: ViewStyle;
}

export function StatCard({
  label,
  value,
  unit,
  color = Colors.primary,
  bgColor,
  style,
}: StatCardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: bgColor ?? Colors.primaryLight },
        style,
      ]}
    >
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color }]}>{value}</Text>
        {unit && <Text style={[styles.unit, { color }]}>{unit}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flex: 1,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  value: {
    fontSize: FontSize.xxl,
    fontWeight: "700",
  },
  unit: {
    fontSize: FontSize.xs,
    fontWeight: "500",
    marginBottom: 3,
    opacity: 0.7,
  },
});
