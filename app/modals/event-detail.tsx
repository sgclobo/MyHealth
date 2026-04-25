// ─────────────────────────────────────────────────────────────────────────────
// app/modals/event-detail.tsx — Health Event Detail View
// ─────────────────────────────────────────────────────────────────────────────
import { Badge } from "@/src/components/common/Badge";
import { ModalHeader } from "@/src/components/common/ModalHeader";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useEvents } from "@/src/hooks/useEvents";
import "@/src/i18n";
import { formatDateTime } from "@/src/utils/dateUtils";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// Hex colors for borderLeftColor styling only
const SEVERITY_COLORS: Record<string, string> = {
  mild: Colors.success,
  moderate: Colors.warning,
  severe: Colors.danger,
  critical: "#7C3AED",
};

type BadgeColorValue =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

// Named badge colors for the Badge component
const SEVERITY_BADGE_COLORS: Record<string, BadgeColorValue> = {
  mild: "success",
  moderate: "warning",
  severe: "danger",
  critical: "purple",
};

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value?.trim()) return null;
  return (
    <View style={rowStyles.container}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: { fontSize: FontSize.base, color: Colors.text, lineHeight: 22 },
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: Spacing.base }}>
      <Text style={sectionStyles.title}>{title}</Text>
      <View style={sectionStyles.card}>{children}</View>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  title: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    ...Shadow.sm,
  },
});

export default function EventDetailModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events, remove } = useEvents();
  const { t } = useTranslation();

  const SEVERITY_LABELS: Record<string, string> = {
    mild: t("addEvent.severityMild"),
    moderate: t("addEvent.severityModerate"),
    severe: t("addEvent.severitySevere"),
    critical: t("addEvent.severityCritical"),
  };

  const item = events.find((e) => e.id === Number(id)) ?? null;

  const handleEdit = useCallback(() => {
    router.push({ pathname: "/modals/add-event", params: { id } });
  }, [id]);

  const handleDelete = useCallback(() => {
    Alert.alert(t("eventDetail.deleteEvent"), t("eventDetail.deleteConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          await remove(Number(id));
          router.back();
        },
      },
    ]);
  }, [id]);

  if (!item) {
    return (
      <View style={styles.flex}>
        <ModalHeader title={t("eventDetail.title")} />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: Colors.textSecondary }}>
            {t("eventDetail.notFound")}
          </Text>
        </View>
      </View>
    );
  }

  const editBtn = (
    <TouchableOpacity onPress={handleEdit} style={styles.editBtn}>
      <Ionicons name="create-outline" size={20} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.flex}>
      <ModalHeader title={t("eventDetail.title")} right={editBtn} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header card */}
        <View
          style={[
            styles.headerCard,
            { borderLeftColor: SEVERITY_COLORS[item.severity] },
          ]}
        >
          <View style={styles.headerTop}>
            <Text style={styles.eventType}>{item.disturbance_type}</Text>
            <Badge
              label={SEVERITY_LABELS[item.severity] ?? item.severity}
              color={SEVERITY_BADGE_COLORS[item.severity] ?? "neutral"}
            />
          </View>
          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={Colors.textSecondary}
            />
            <Text style={styles.dateText}>
              {formatDateTime(item.event_date)}
            </Text>
            {item.duration && (
              <>
                <Text style={styles.dateText}>·</Text>
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={Colors.textSecondary}
                />
                <Text style={styles.dateText}>{item.duration}</Text>
              </>
            )}
          </View>
        </View>

        <Section title={t("eventDetail.whatHappened")}>
          <Row label={t("eventDetail.symptoms")} value={item.symptoms} />
        </Section>

        {(item.possible_trigger || item.action_taken || item.outcome) && (
          <Section title={t("eventDetail.contextResponse")}>
            <Row
              label={t("eventDetail.trigger")}
              value={item.possible_trigger}
            />
            <Row
              label={t("eventDetail.actionTaken")}
              value={item.action_taken}
            />
            <Row label={t("eventDetail.outcome")} value={item.outcome} />
          </Section>
        )}

        {item.notes && (
          <Section title={t("common.notes")}>
            <Text style={styles.notesText}>{item.notes}</Text>
          </Section>
        )}

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
          <Text style={styles.deleteText}>{t("eventDetail.deleteEvent")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 60 },
  headerCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderLeftWidth: 4,
    ...Shadow.sm,
    gap: Spacing.xs,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eventType: {
    fontSize: FontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    flex: 1,
    marginRight: Spacing.sm,
  },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  dateText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  notesText: {
    fontSize: FontSize.base,
    color: Colors.text,
    lineHeight: 22,
    paddingVertical: Spacing.sm,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    marginTop: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  deleteText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontWeight: "600",
  },
});
