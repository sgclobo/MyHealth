// ─────────────────────────────────────────────────────────────────────────────
// ModalHeader – reusable header for all modal / detail screens
// ─────────────────────────────────────────────────────────────────────────────
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Spacing } from "../../constants/theme";

interface ModalHeaderProps {
  title: string;
  onClose?: () => void;
  right?: React.ReactNode;
}

export function ModalHeader({ title, onClose, right }: ModalHeaderProps) {
  const router = useRouter();
  const handleClose = onClose ?? (() => router.back());

  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={handleClose}
        style={styles.closeBtn}
        hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
      >
        <Ionicons name="close" size={22} color={Colors.textSecondary} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.right}>
        {right ?? <View style={{ width: 40 }} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === "ios" ? Spacing.lg : Spacing.base,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
  },
  right: { width: 40, alignItems: "flex-end" },
});
