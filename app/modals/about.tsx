import { ModalHeader } from "@/src/components/common/ModalHeader";
import { SegmentedControl } from "@/src/components/common/SegmentedControl";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export default function AboutModal() {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const tabs = useMemo(() => [t("about.tabGuide"), t("about.tabAbout")], [t]);

  return (
    <View style={styles.flex}>
      <ModalHeader title={t("about.modalTitle")} />
      <View style={styles.container}>
        <SegmentedControl
          options={tabs}
          selectedIndex={selectedIndex}
          onChange={setSelectedIndex}
          style={styles.segmented}
        />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {selectedIndex === 0 ? <UserGuideContent /> : <AboutContent />}
        </ScrollView>
      </View>
    </View>
  );
}

function UserGuideContent() {
  const { t } = useTranslation();
  const guideBullets = asStringArray(
    t("about.guideBullets", { returnObjects: true }),
  );
  const guideRoutineBullets = asStringArray(
    t("about.guideRoutineBullets", { returnObjects: true }),
  );

  return (
    <View style={styles.contentCard}>
      <Text style={styles.title}>{t("about.guideTitle")}</Text>

      <Text style={styles.paragraph}>{t("about.guideIntro1")}</Text>
      <Text style={styles.paragraph}>{t("about.guideIntro2")}</Text>

      <Text style={styles.sectionTitle}>{t("about.guideRespTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.guideResp1")}</Text>
      <Text style={styles.paragraph}>{t("about.guideResp2")}</Text>

      <Text style={styles.sectionTitle}>{t("about.guideHowTitle")}</Text>
      {guideBullets.map((line, index) => (
        <Text key={`guide-${index}`} style={styles.bullet}>
          • {line}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>{t("about.guideTrendTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.guideTrend")}</Text>

      <Text style={styles.sectionTitle}>{t("about.guideConsultTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.guideConsult")}</Text>

      <Text style={styles.sectionTitle}>{t("about.guideRoutineTitle")}</Text>
      {guideRoutineBullets.map((line, index) => (
        <Text key={`routine-${index}`} style={styles.bullet}>
          • {line}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>{t("about.developerTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.developerName")}</Text>
      <Text style={styles.paragraph}>{t("about.developerPhone")}</Text>
      <Text style={styles.paragraph}>{t("about.developerEmail")}</Text>

      <Text style={styles.callout}>{t("about.guideCallout")}</Text>
    </View>
  );
}

function AboutContent() {
  const { t } = useTranslation();
  const featureBullets = asStringArray(
    t("about.featureBullets", { returnObjects: true }),
  );
  const audienceBullets = asStringArray(
    t("about.audienceBullets", { returnObjects: true }),
  );

  return (
    <View style={styles.contentCard}>
      <Text style={styles.title}>{t("about.aboutTitle")}</Text>

      <Text style={styles.paragraph}>{t("about.aboutIntro1")}</Text>
      <Text style={styles.paragraph}>{t("about.aboutIntro2")}</Text>

      <Text style={styles.sectionTitle}>{t("about.missionTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.missionBody")}</Text>

      <Text style={styles.sectionTitle}>{t("about.featuresTitle")}</Text>
      {featureBullets.map((line, index) => (
        <Text key={`feature-${index}`} style={styles.bullet}>
          • {line}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>{t("about.audienceTitle")}</Text>
      {audienceBullets.map((line, index) => (
        <Text key={`audience-${index}`} style={styles.bullet}>
          • {line}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>{t("about.visionTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.visionBody")}</Text>

      <Text style={styles.sectionTitle}>{t("about.developerTitle")}</Text>
      <Text style={styles.paragraph}>{t("about.developerName")}</Text>
      <Text style={styles.paragraph}>{t("about.developerPhone")}</Text>
      <Text style={styles.paragraph}>{t("about.developerEmail")}</Text>

      <Text style={styles.callout}>{t("about.tagline")}</Text>
      <Text style={styles.signature}>{t("about.signature")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
  },
  segmented: { marginBottom: Spacing.base },
  scrollContent: { paddingBottom: 60 },
  contentCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    ...Shadow.sm,
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.text,
  },
  paragraph: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  bullet: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  callout: {
    marginTop: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.primaryDark,
    fontWeight: "700",
    lineHeight: 22,
  },
  signature: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: "600",
    marginTop: Spacing.xs,
  },
});
