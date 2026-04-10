import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import { getTimeOfDay } from "../../utils/dateUtils";

interface GreetingHeaderProps {
  name?: string;
  onProfilePress?: () => void;
}

export function GreetingHeader({ name, onProfilePress }: GreetingHeaderProps) {
  const timeOfDay = getTimeOfDay();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const greetingIcon: Record<typeof timeOfDay, keyof typeof Ionicons.glyphMap> =
    {
      Morning: "sunny-outline",
      Afternoon: "partly-sunny-outline",
      Evening: "moon-outline",
    };

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.greetingRow}>
          <Ionicons
            name={greetingIcon[timeOfDay]}
            size={18}
            color={Colors.warning}
          />
          <Text style={styles.greeting}>Good {timeOfDay}</Text>
        </View>
        <Text style={styles.name}>{name ?? "My Health Dashboard"}</Text>
        <Text style={styles.date}>{today}</Text>
      </View>
      <TouchableOpacity
        style={styles.avatar}
        onPress={onProfilePress}
        activeOpacity={0.75}
      >
        <Ionicons name="person" size={22} color={Colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  left: { flex: 1 },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 2,
  },
  greeting: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  name: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: -0.5,
  },
  date: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
});
