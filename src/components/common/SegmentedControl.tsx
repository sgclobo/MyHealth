import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";

interface SegmentedControlProps {
  options: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  style?: ViewStyle;
}

export function SegmentedControl({
  options,
  selectedIndex,
  onChange,
  style,
}: SegmentedControlProps) {
  return (
    <View style={[styles.container, style]}>
      {options.map((option, index) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.segment,
            index === selectedIndex && styles.activeSegment,
          ]}
          onPress={() => onChange(index)}
          activeOpacity={0.75}
        >
          <Text
            style={[
              styles.label,
              index === selectedIndex && styles.activeLabel,
            ]}
            numberOfLines={1}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.lg,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: "center",
  },
  activeSegment: {
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: "500",
    color: Colors.textMuted,
  },
  activeLabel: {
    color: Colors.text,
    fontWeight: "700",
  },
});
