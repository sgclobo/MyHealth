// ─────────────────────────────────────────────────────────────────────────────
// app/(tabs)/profile.tsx — User Profile screen
// Shows personal info, DOB, age, sex, and editable fields
// ─────────────────────────────────────────────────────────────────────────────
import { Button } from "@/src/components/common/Button";
import { DatePickerField } from "@/src/components/common/DatePickerField";
import { Input } from "@/src/components/common/Input";
import { LoadingState } from "@/src/components/common/LoadingState";
import { SelectField } from "@/src/components/common/SelectField";
import { Colors } from "@/src/constants/colors";
import { FontSize, Radius, Shadow, Spacing } from "@/src/constants/theme";
import { useProfile } from "@/src/hooks/useProfile";
import type { BiologicalSex, UserProfileInput } from "@/src/types";
import { calculateAge } from "@/src/utils/healthCalculations";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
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

const SEX_OPTIONS: { label: string; value: BiologicalSex }[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other / Prefer not to say", value: "other" },
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
  (v) => ({ label: v, value: v }),
);

const SEX_ICON: Record<BiologicalSex, keyof typeof Ionicons.glyphMap> = {
  male: "male-outline",
  female: "female-outline",
  other: "person-outline",
};

export default function ProfileScreen() {
  const { profile, loading, save } = useProfile();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // ── form fields ──────────────────────────────────────────────────────────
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

  // sync form from loaded profile
  useEffect(() => {
    if (profile) {
      setName(profile.name);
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

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Validation", "Name is required.");
      return;
    }
    setSaving(true);
    try {
      const input: UserProfileInput = {
        name: name.trim(),
        date_of_birth: dob.toISOString().split("T")[0], // YYYY-MM-DD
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
      Alert.alert("Error", "Could not save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ────────────────────────────────────────────────── */}
          <View style={styles.header}>
            <Text style={styles.screenTitle}>Profile</Text>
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
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Avatar / identity card ───────────────────────────────── */}
          {!editing && (
            <View style={styles.identityCard}>
              <View style={styles.avatar}>
                <Ionicons
                  name={SEX_ICON[sex]}
                  size={36}
                  color={Colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>
                  {profile?.name ?? "Set up your profile"}
                </Text>
                {age !== null && (
                  <Text style={styles.profileMeta}>
                    {age} years old ·{" "}
                    {sex.charAt(0).toUpperCase() + sex.slice(1)}
                  </Text>
                )}
                {bloodGroup ? (
                  <Text style={styles.bloodGroup}>
                    Blood Group: {bloodGroup}
                  </Text>
                ) : null}
              </View>
            </View>
          )}

          {/* ── Read-only stat row ───────────────────────────────────── */}
          {!editing && profile && (
            <>
              <SectionTitle label="Personal Details" />
              <InfoCard>
                <InfoRow
                  icon="calendar-outline"
                  label="Date of Birth"
                  value={profile.date_of_birth}
                />
                <InfoRow
                  icon="hourglass-outline"
                  label="Age"
                  value={age !== null ? `${age} years` : "—"}
                />
                <InfoRow
                  icon="body-outline"
                  label="Sex"
                  value={sex.charAt(0).toUpperCase() + sex.slice(1)}
                />
                {profile.height_cm && (
                  <InfoRow
                    icon="resize-outline"
                    label="Height"
                    value={`${profile.height_cm} cm`}
                  />
                )}
                {profile.weight_kg && (
                  <InfoRow
                    icon="scale-outline"
                    label="Baseline Weight"
                    value={`${profile.weight_kg} kg`}
                  />
                )}
              </InfoCard>

              {(profile.phone ||
                profile.emergency_contact ||
                profile.doctor_name) && (
                <>
                  <SectionTitle label="Contacts" />
                  <InfoCard>
                    {profile.phone && (
                      <InfoRow
                        icon="call-outline"
                        label="Phone"
                        value={profile.phone}
                      />
                    )}
                    {profile.emergency_contact && (
                      <InfoRow
                        icon="alert-circle-outline"
                        label="Emergency Contact"
                        value={profile.emergency_contact}
                      />
                    )}
                    {profile.doctor_name && (
                      <InfoRow
                        icon="medkit-outline"
                        label="Primary Doctor"
                        value={profile.doctor_name}
                      />
                    )}
                  </InfoCard>
                </>
              )}

              {profile.notes && (
                <>
                  <SectionTitle label="Notes" />
                  <InfoCard>
                    <Text style={styles.notesText}>{profile.notes}</Text>
                  </InfoCard>
                </>
              )}

              {/* Empty state */}
              {!profile.date_of_birth && (
                <View style={styles.emptyPrompt}>
                  <Ionicons
                    name="person-add-outline"
                    size={48}
                    color={Colors.textMuted}
                  />
                  <Text style={styles.emptyTitle}>Complete your profile</Text>
                  <Text style={styles.emptyBody}>
                    Adding your date of birth and sex enables accurate BMR
                    calculations tailored to you.
                  </Text>
                  <Button
                    title="Set Up Profile"
                    onPress={() => setEditing(true)}
                    style={{ marginTop: Spacing.base }}
                  />
                </View>
              )}
            </>
          )}

          {/* ── Edit form ────────────────────────────────────────────── */}
          {editing && (
            <>
              <SectionTitle label="Personal Details" />
              <Input
                label="Full Name *"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Alex Johnson"
              />
              <DatePickerField
                label="Date of Birth"
                value={dob}
                onChange={setDob}
                mode="date"
              />
              <SelectField
                label="Biological Sex (used for BMR)"
                value={sex}
                options={SEX_OPTIONS}
                onChange={(v) => setSex(v as BiologicalSex)}
              />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Height"
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="decimal-pad"
                    placeholder="e.g. 175"
                    unit="cm"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Baseline Weight"
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="decimal-pad"
                    placeholder="e.g. 72"
                    unit="kg"
                  />
                </View>
              </View>
              <SelectField
                label="Blood Group"
                value={bloodGroup}
                options={BLOOD_GROUPS}
                onChange={setBloodGroup}
                placeholder="Select blood group"
              />

              <SectionTitle label="Contacts" />
              <Input
                label="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="e.g. +1 555 000 0000"
              />
              <Input
                label="Emergency Contact"
                value={emergencyContact}
                onChangeText={setEmergencyContact}
                placeholder="Name and phone number"
              />
              <Input
                label="Primary Doctor"
                value={doctorName}
                onChangeText={setDoctorName}
                placeholder="Dr. Smith"
              />

              <SectionTitle label="Notes" />
              <Input
                label="Notes"
                value={notes}
                onChangeText={setNotes}
                placeholder="Medical notes, preferences…"
                multiline
                numberOfLines={3}
              />

              <View style={styles.formActions}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setEditing(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Save Profile"
                  onPress={handleSave}
                  loading={saving}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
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

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 48 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.base,
  },
  screenTitle: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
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

  row: { flexDirection: "row", gap: Spacing.sm },
  formActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
});
