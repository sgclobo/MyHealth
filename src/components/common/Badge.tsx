import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";

type BadgeColor =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

interface BadgeProps {
  label: string;
  color?: BadgeColor;
  style?: ViewStyle;
  size?: "sm" | "md";
}

const colorMap: Record<BadgeColor, { bg: string; text: string }> = {
  primary: { bg: Colors.primaryLight, text: Colors.primaryDark },
  success: { bg: Colors.successLight, text: Colors.secondaryDark },
  warning: { bg: Colors.warningLight, text: "#92400E" },
  danger: { bg: Colors.dangerLight, text: Colors.danger },
  info: { bg: Colors.infoLight, text: Colors.primaryDark },
  neutral: { bg: Colors.borderLight, text: Colors.textSecondary },
  purple: { bg: Colors.accentLight, text: Colors.accent },
};

export function Badge({
  label,
  color = "neutral",
  style,
  size = "md",
}: BadgeProps) {
  const c = colorMap[color];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: c.bg },
        size === "sm" && styles.sm,
        style,
      ]}
    >
      <Text
        style={[styles.text, { color: c.text }, size === "sm" && styles.textSm]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    alignSelf: "flex-start",
  },
  sm: { paddingHorizontal: Spacing.xs, paddingVertical: 2 },
  text: { fontSize: FontSize.xs, fontWeight: "600", letterSpacing: 0.3 },
  textSm: { fontSize: 10 },
});
