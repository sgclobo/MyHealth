// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – Core TypeScript types / interfaces
// All entities mirror the SQLite schema.
// Fields with sync_* prefix are reserved for future online sync.
// ─────────────────────────────────────────────────────────────────────────────

// ---------------------------------------------------------------------------
// Shared sync metadata (applied to every main entity)
// ---------------------------------------------------------------------------
export type SyncStatus = "local" | "pending" | "synced";

export interface SyncMeta {
  created_at: string; // ISO 8601
  updated_at: string;
  sync_status: SyncStatus;
  deleted_at?: string | null; // soft-delete
}

// ---------------------------------------------------------------------------
// Vital Signs
// ---------------------------------------------------------------------------
export interface VitalSign extends SyncMeta {
  id: number;
  date: string; // ISO 8601 datetime
  height?: number | null; // cm
  weight?: number | null; // kg
  systolic?: number | null; // mmHg
  diastolic?: number | null; // mmHg
  pulse?: number | null; // bpm
  blood_sugar?: number | null; // mg/dL
  waist_circumference?: number | null; // cm
  notes?: string | null;
  // calculated – stored for quick reads
  bmi?: number | null;
  bmr?: number | null;
  waist_to_height_ratio?: number | null;
  weight_to_height_ratio?: number | null; // kg / cm
}

export type VitalSignInput = Omit<
  VitalSign,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Lab Results
// ---------------------------------------------------------------------------
export interface LabResult extends SyncMeta {
  id: number;
  test_date: string;
  total_cholesterol?: number | null; // mg/dL
  hdl?: number | null;
  ldl?: number | null;
  triglycerides?: number | null;
  hba1c?: number | null; // %
  fasting_glucose?: number | null; // mg/dL
  blood_group?: string | null;
  creatinine?: number | null;
  uric_acid?: number | null;
  notes?: string | null;
}

export type LabResultInput = Omit<
  LabResult,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Medications
// ---------------------------------------------------------------------------
export type MedicationType = "chronic" | "lifetime" | "occasional";
export type MedicationRoute =
  | "oral"
  | "topical"
  | "injectable"
  | "inhaled"
  | "sublingual"
  | "other";

export interface Medication extends SyncMeta {
  id: number;
  name: string;
  dose: string;
  frequency: string;
  route: MedicationRoute;
  reason?: string | null;
  start_date: string;
  end_date?: string | null;
  medication_type: MedicationType;
  prescribing_doctor?: string | null;
  notes?: string | null;
  is_active: number; // 0 | 1 (SQLite boolean)
}

export type MedicationInput = Omit<
  Medication,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Health Events
// ---------------------------------------------------------------------------
export type EventSeverity = "mild" | "moderate" | "severe" | "critical";

export interface HealthEvent extends SyncMeta {
  id: number;
  event_date: string;
  disturbance_type: string;
  symptoms: string;
  severity: EventSeverity;
  duration?: string | null;
  possible_trigger?: string | null;
  action_taken?: string | null;
  outcome?: string | null;
  notes?: string | null;
}

export type HealthEventInput = Omit<
  HealthEvent,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Medical History
// ---------------------------------------------------------------------------
export type ConditionStatus = "active" | "resolved" | "chronic" | "managed";

export interface MedicalHistory extends SyncMeta {
  id: number;
  condition_name: string;
  category: string;
  onset_date?: string | null;
  resolved_date?: string | null;
  status: ConditionStatus;
  notes?: string | null;
}

export type MedicalHistoryInput = Omit<
  MedicalHistory,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Allergies
// ---------------------------------------------------------------------------
export type AllergySeverity = "mild" | "moderate" | "severe" | "anaphylactic";

export interface Allergy extends SyncMeta {
  id: number;
  allergen: string;
  reaction: string;
  severity: AllergySeverity;
  notes?: string | null;
}

export type AllergyInput = Omit<
  Allergy,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Procedures / Surgeries
// ---------------------------------------------------------------------------
export interface Procedure extends SyncMeta {
  id: number;
  procedure_name: string;
  procedure_date: string;
  facility?: string | null;
  notes?: string | null;
}

export type ProcedureInput = Omit<
  Procedure,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------
export type ReminderType =
  | "medication"
  | "lab"
  | "bp_check"
  | "glucose_check"
  | "general";
export type ReminderFrequency = "once" | "daily" | "weekly" | "monthly";

export interface Reminder extends SyncMeta {
  id: number;
  title: string;
  description?: string | null;
  reminder_type: ReminderType;
  frequency: ReminderFrequency;
  time: string; // HH:MM
  days_of_week?: string | null; // JSON: [0,1,2,3,4,5,6]
  next_due: string; // ISO date
  is_active: number; // 0 | 1
  linked_medication_id?: number | null;
}

export type ReminderInput = Omit<
  Reminder,
  "id" | "created_at" | "updated_at" | "sync_status" | "deleted_at"
>;

// ---------------------------------------------------------------------------
// User Profile (single-row table – one user per app install)
// ---------------------------------------------------------------------------
export type BiologicalSex = "male" | "female" | "other";

export interface UserProfile {
  id: number;
  name: string;
  date_of_birth: string; // ISO date: YYYY-MM-DD
  sex: BiologicalSex;
  height_cm?: number | null; // standing baseline height
  weight_kg?: number | null; // baseline weight (not per-vitals)
  blood_group?: string | null;
  phone?: string | null;
  emergency_contact?: string | null;
  doctor_name?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export type UserProfileInput = Omit<
  UserProfile,
  "id" | "created_at" | "updated_at"
>;

// ---------------------------------------------------------------------------
// App Settings
// ---------------------------------------------------------------------------
export interface AppSetting {
  id: number;
  key: string;
  value: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Computed / display helpers
// ---------------------------------------------------------------------------
export interface VitalsSummary {
  latestWeight?: number | null;
  latestBmi?: number | null;
  latestSystolic?: number | null;
  latestDiastolic?: number | null;
  latestPulse?: number | null;
  latestBloodSugar?: number | null;
  weightTrend: number[]; // last N weights for mini chart
  bpTrend: { systolic: number; diastolic: number }[];
  glucoseTrend: number[];
}

export interface LabSummary {
  latestTest?: LabResult | null;
  cholesterolTrend: number[];
  hba1cTrend: number[];
}

export type BMICategory = "underweight" | "normal" | "overweight" | "obese";
export type BPCategory = "normal" | "elevated" | "high_1" | "high_2" | "crisis";
export type GlucoseCategory = "normal" | "prediabetes" | "diabetes";
