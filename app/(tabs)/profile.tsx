// ─────────────────────────────────────────────────────────────────────────────
// app/(tabs)/profile.tsx — User Profile screen
// Shows personal info, DOB, age, sex, editable fields, and language choice
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { LanguageSelector } from "@/src/components/common/LanguageSelector";
import { LoadingState } from "@/src/components/common/LoadingState";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useProfile } from "@/src/hooks/useProfile";
import type { BiologicalSex, UserProfileInput } from "@/src/types";
import { calculateAge } from "@/src/utils/healthCalculations";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
  (value) => ({ label: value, value }),
);

const SEX_ICON: Record<BiologicalSex, keyof typeof Ionicons.glyphMap> = {
  male: "male-outline",
  female: "female-outline",
  other: "person-outline",
};

function formatDateOnlyLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, loading, save } = useProfile();
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [dob, setDob] = useState(new Date("1990-01-01"));
  const [sex, setSex] = useState<BiologicalSex>("other");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [notes, setNotes] = useState("");

  const sexOptions = useMemo(
    () => [
      { label: t("profile.male"), value: "male" as BiologicalSex },
      { label: t("profile.female"), value: "female" as BiologicalSex },
      { label: t("profile.other"), value: "other" as BiologicalSex },
    ],
    [t],
  );

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setDob(new Date(profile.date_of_birth));
      setSex(profile.sex);
      setHeightCm(profile.height_cm?.toString() ?? "");
      setWeightKg(profile.weight_kg?.toString() ?? "");
      setBloodGroup(profile.blood_group ?? "");
      setPhone(profile.phone ?? "");
      setEmergencyContact(profile.emergency_contact ?? "");
      setDoctorName(profile.doctor_name ?? "");
      setNotes(profile.notes ?? "");
    }
  }, [profile]);

  const age = profile ? calculateAge(profile.date_of_birth) : null;
  const sexLabel = t(`profile.${sex}`);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert(t("common.validationTitle"), t("profile.nameRequired"));
      return;
    }

    setSaving(true);
    try {
      const input: UserProfileInput = {
        name: name.trim(),
        date_of_birth: formatDateOnlyLocal(dob),
        sex,
        height_cm: heightCm.trim() ? Number(heightCm) : null,
        weight_kg: weightKg.trim() ? Number(weightKg) : null,
        blood_group: bloodGroup || null,
        phone: phone.trim() || null,
        emergency_contact: emergencyContact.trim() || null,
        doctor_name: doctorName.trim() || null,
        notes: notes.trim() || null,
      };
      await save(input);
      setEditing(false);
    } catch {
      Alert.alert(t("common.error"), t("common.couldNotSave"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.screenTitle}>{t("profile.title")}</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.infoBtn}
                onPress={() => router.push("/modals/about")}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={Colors.primary}
                />
              </TouchableOpacity>
              {!editing && (
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => setEditing(true)}
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={Colors.primary}
                  />
                  <Text style={styles.editBtnText}>
                    {t("profile.editProfile")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {!editing && (
            <View style={styles.identityCard}>
              <View style={styles.avatar}>
                <Ionicons
                  name={SEX_ICON[sex]}
                  size={36}
                  color={Colors.primary}
                />
              </View>
              <View style={styles.flex}>
                <Text style={styles.profileName}>
                  {profile?.name ?? t("profile.completeProfile")}
                </Text>
                {age !== null && (
                  <Text style={styles.profileMeta}>
                    {age} {t("profile.years")} · {sexLabel}
                  </Text>
                )}
                {bloodGroup ? (
                  <Text style={styles.bloodGroup}>
                    {t("profile.bloodGroup")}: {bloodGroup}
                  </Text>
                ) : null}
              </View>
            </View>
          )}

          {!editing && profile && (
            <>
              <SectionTitle label={t("profile.personalDetails")} />
              <InfoCard>
                <InfoRow
                  icon="calendar-outline"
                  label={t("profile.dateOfBirth")}
                  value={profile.date_of_birth}
                />
                <InfoRow
                  icon="hourglass-outline"
                  label={t("profile.age")}
                  value={age !== null ? `${age} ${t("profile.years")}` : "-"}
                />
                <InfoRow
                  icon="body-outline"
                  label={t("profile.sex")}
                  value={sexLabel}
                />
                {profile.height_cm ? (
                  <InfoRow
                    icon="resize-outline"
                    label={t("profile.height")}
                    value={`${profile.height_cm} cm`}
                  />
                ) : null}
                {profile.weight_kg ? (
                  <InfoRow
                    icon="scale-outline"
                    label={t("profile.weight")}
                    value={`${profile.weight_kg} kg`}
                  />
                ) : null}
              </InfoCard>

              {profile.phone ||
              profile.emergency_contact ||
              profile.doctor_name ? (
                <>
                  <SectionTitle label={t("profile.contacts")} />
                  <InfoCard>
                    {profile.phone ? (
                      <InfoRow
                        icon="call-outline"
                        label={t("profile.phone")}
                        value={profile.phone}
                      />
                    ) : null}
                    {profile.emergency_contact ? (
                      <InfoRow
                        icon="alert-circle-outline"
                        label={t("profile.emergencyContact")}
                        value={profile.emergency_contact}
                      />
                    ) : null}
                    {profile.doctor_name ? (
                      <InfoRow
                        icon="medkit-outline"
                        label={t("profile.doctorName")}
                        value={profile.doctor_name}
                      />
                    ) : null}
                  </InfoCard>
                </>
              ) : null}

              {profile.notes ? (
                <>
                  <SectionTitle label={t("profile.notesSection")} />
                  <InfoCard>
                    <Text style={styles.notesText}>{profile.notes}</Text>
                  </InfoCard>
                </>
              ) : null}

              {!profile.date_of_birth ? (
                <View style={styles.emptyPrompt}>
                  <Ionicons
                    name="person-add-outline"
                    size={48}
                    color={Colors.textMuted}
                  />
                  <Text style={styles.emptyTitle}>
                    {t("profile.completeProfile")}
                  </Text>
                  <Text style={styles.emptyBody}>
                    {t("profile.completeProfileBody")}
                  </Text>
                  <Button
                    title={t("profile.setupProfile")}
                    onPress={() => setEditing(true)}
                    style={styles.setupButton}
                  />
                </View>
              ) : null}
            </>
          )}

          {!editing ? (
            <>
              <SectionTitle label={t("profile.setLanguage")} />
              <LanguageSelector />
            </>
          ) : null}

          {editing ? (
            <>
              <SectionTitle label={t("profile.personalDetails")} />
              <Input
                label={t("profile.name")}
                value={name}
                onChangeText={setName}
                placeholder={t("profile.namePlaceholder")}
              />
              <DatePickerField
                label={t("profile.dateOfBirth")}
                value={dob}
                onChange={setDob}
                mode="date"
              />
              <SelectField
                label={t("profile.sex")}
                value={sex}
                options={sexOptions}
                onChange={(value) => setSex(value as BiologicalSex)}
              />
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Input
                    label={t("profile.height")}
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="decimal-pad"
                    placeholder={t("profile.heightPlaceholder")}
                    unit="cm"
                  />
                </View>
                <View style={styles.flex}>
                  <Input
                    label={t("profile.weight")}
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="decimal-pad"
                    placeholder={t("profile.weightPlaceholder")}
                    unit="kg"
                  />
                </View>
              </View>
              <SelectField
                label={t("profile.bloodGroup")}
                value={bloodGroup}
                options={BLOOD_GROUPS}
                onChange={setBloodGroup}
                placeholder={t("profile.bloodGroupPlaceholder")}
              />

              <SectionTitle label={t("profile.contacts")} />
              <Input
                label={t("profile.phone")}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder={t("profile.phonePlaceholder")}
              />
              <Input
                label={t("profile.emergencyContact")}
                value={emergencyContact}
                onChangeText={setEmergencyContact}
                placeholder={t("profile.emergencyContactPlaceholder")}
              />
              <Input
                label={t("profile.doctorName")}
                value={doctorName}
                onChangeText={setDoctorName}
                placeholder={t("profile.doctorNamePlaceholder")}
              />

              <SectionTitle label={t("profile.notesSection")} />
              <Input
                value={notes}
                onChangeText={setNotes}
                placeholder={t("profile.notesPlaceholder")}
                multiline
                numberOfLines={3}
              />

              <SectionTitle label={t("profile.setLanguage")} />
              <LanguageSelector />

              <View style={styles.formActions}>
                <Button
                  title={t("common.cancel")}
                  variant="outline"
                  onPress={() => setEditing(false)}
                  style={styles.flex}
                />
                <Button
                  title={t("profile.saveProfile")}
                  onPress={handleSave}
                  loading={saving}
                  style={styles.flex}
                />
              </View>
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SectionTitle({ label }: { label: string }) {
  return <Text style={styles.sectionTitle}>{label}</Text>;
}

function InfoCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.infoCard}>{children}</View>;
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon} size={16} color={Colors.primary} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 48 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.base,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
  },
  infoBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primaryLight,
    ...Shadow.sm,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: 20,
  },
  editBtnText: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.primary,
  },
  identityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.sm,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontSize: FontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  profileMeta: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  bloodGroup: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: "600",
    backgroundColor: Colors.primaryLight,
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: Spacing.base,
    marginBottom: Spacing.xs,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    ...Shadow.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  infoIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.text,
  },
  notesText: {
    fontSize: FontSize.base,
    color: Colors.text,
    lineHeight: 22,
    paddingVertical: Spacing.sm,
  },
  emptyPrompt: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyBody: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
  },
  setupButton: {
    marginTop: Spacing.base,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  formActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
});
