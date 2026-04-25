// ─────────────────────────────────────────────────────────────────────────────
// LanguageSelector – displays flag + language name buttons for picking a language
// ─────────────────────────────────────────────────────────────────────────────
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/colors";
import { FontSize, Radius, Spacing } from "../../constants/theme";
import { useLanguage } from "../../hooks/useLanguage";
import type { LanguageCode } from "../../i18n";

export function LanguageSelector() {
  const { currentLanguage, changeLanguage, languages } = useLanguage();

  return (
    <View style={styles.container}>
      {languages.map((lang) => {
        const isSelected = currentLanguage === lang.code;
        return (
          <TouchableOpacity
            key={lang.code}
            style={[styles.langBtn, isSelected && styles.langBtnSelected]}
            onPress={() => changeLanguage(lang.code as LanguageCode)}
            activeOpacity={0.75}
          >
            <Text style={styles.flag}>{lang.flag}</Text>
            <Text
              style={[styles.label, isSelected && styles.labelSelected]}
              numberOfLines={1}
            >
              {lang.nativeLabel}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  langBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  langBtnSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  flag: {
    fontSize: 20,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  labelSelected: {
    color: Colors.primary,
    fontWeight: "700",
  },
});
