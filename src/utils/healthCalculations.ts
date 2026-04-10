// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – Health calculation utilities
// BMI, BMR (Mifflin-St Jeor), WHtR, Weight-to-Height, BP, glucose categories
// All functions are pure: no side effects, safe null handling, no division by zero
// ─────────────────────────────────────────────────────────────────────────────
import type {
    BiologicalSex,
    BMICategory,
    BPCategory,
    GlucoseCategory,
} from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Age from date of birth
// ─────────────────────────────────────────────────────────────────────────────
/** Calculate current age in whole years from an ISO date string (YYYY-MM-DD). */
export function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

// ─────────────────────────────────────────────────────────────────────────────
// BMI  (Body Mass Index)
// Formula: weight (kg) / height (m)²
// ─────────────────────────────────────────────────────────────────────────────
/** Returns BMI rounded to 1 decimal, or null if inputs invalid. */
export function calculateBMI(
  weightKg: number,
  heightCm: number,
): number | null {
  if (!weightKg || !heightCm || heightCm <= 0 || weightKg <= 0) return null;
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): BMICategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}

export function getBMILabel(category: BMICategory): string {
  const labels: Record<BMICategory, string> = {
    underweight: "Underweight",
    normal: "Normal",
    overweight: "Overweight",
    obese: "Obese",
  };
  return labels[category];
}

export function getBMIDescription(category: BMICategory): string {
  const desc: Record<BMICategory, string> = {
    underweight: "Below 18.5 – may need nutritional support",
    normal: "18.5–24.9 – healthy weight range",
    overweight: "25–29.9 – consider lifestyle adjustments",
    obese: "≥ 30 – increased metabolic risk",
  };
  return desc[category];
}

// ─────────────────────────────────────────────────────────────────────────────
// BMR  (Basal Metabolic Rate) – Mifflin-St Jeor Equation
// Male:   BMR = 10×weight + 6.25×height − 5×age + 5
// Female: BMR = 10×weight + 6.25×height − 5×age − 161
// Other:  average of male/female
// Requires age in years and biological sex; falls back to neutral approximation
// ─────────────────────────────────────────────────────────────────────────────
export interface BMRInput {
  weightKg: number;
  heightCm: number;
  /** Age in whole years (derive from DOB using calculateAge) */
  age: number;
  sex: BiologicalSex;
}

/** Returns BMR in kcal/day as a rounded integer, or null if inputs invalid. */
export function calculateBMR({
  weightKg,
  heightCm,
  age,
  sex,
}: BMRInput): number | null {
  if (
    !weightKg ||
    !heightCm ||
    !age ||
    weightKg <= 0 ||
    heightCm <= 0 ||
    age <= 0
  )
    return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === "male") return Math.round(base + 5);
  if (sex === "female") return Math.round(base - 161);
  // 'other' → neutral midpoint
  return Math.round(base - 78);
}

/**
 * Convenience overload for when profile is available.
 * Falls back gracefully to neutral estimate when DOB or sex is unknown.
 */
export function calculateBMRFromProfile(
  weightKg: number,
  heightCm: number,
  dateOfBirth?: string | null,
  sex?: BiologicalSex | null,
): number | null {
  if (!weightKg || !heightCm) return null;
  const age = dateOfBirth ? calculateAge(dateOfBirth) : 40; // neutral fallback age
  const resolvedSex: BiologicalSex = sex ?? "other";
  return calculateBMR({ weightKg, heightCm, age, sex: resolvedSex });
}

// ─────────────────────────────────────────────────────────────────────────────
// Waist-to-Height Ratio  (WHtR)
// Formula: waist (cm) / height (cm)
// ─────────────────────────────────────────────────────────────────────────────
/** Returns WHtR rounded to 3 decimals, or null if inputs invalid. */
export function calculateWHtR(
  waistCm: number,
  heightCm: number,
): number | null {
  if (!waistCm || !heightCm || heightCm <= 0 || waistCm <= 0) return null;
  return parseFloat((waistCm / heightCm).toFixed(3));
}

/** @deprecated alias kept for backward compatibility */
export const calculateWHR = calculateWHtR;

export type WHtRStatus = "healthy" | "increased_risk" | "high_risk";

export function getWHtRStatus(ratio: number): WHtRStatus {
  if (ratio < 0.5) return "healthy";
  if (ratio < 0.6) return "increased_risk";
  return "high_risk";
}

export function getWHtRLabel(status: WHtRStatus): string {
  const labels: Record<WHtRStatus, string> = {
    healthy: "Healthy",
    increased_risk: "Caution",
    high_risk: "High Risk",
  };
  return labels[status];
}

export function getWHtRDescription(status: WHtRStatus): string {
  const desc: Record<WHtRStatus, string> = {
    healthy: "< 0.5 – healthy central fat distribution",
    increased_risk: "0.5–0.59 – increased metabolic risk",
    high_risk: "≥ 0.6 – high central obesity and risk",
  };
  return desc[status];
}

/** @deprecated alias kept for backward compatibility */
export const getWHRStatus = getWHtRStatus;

// ─────────────────────────────────────────────────────────────────────────────
// Weight-to-Height Ratio  (Ponderal Index simplified)
// Formula: weight (kg) / height (cm)
// Chosen over height/weight to give higher values for heavier people (more intuitive)
// ─────────────────────────────────────────────────────────────────────────────
/** Returns weight/height rounded to 4 decimals (e.g. 0.4143), or null if invalid. */
export function calculateWeightToHeight(
  weightKg: number,
  heightCm: number,
): number | null {
  if (!weightKg || !heightCm || heightCm <= 0 || weightKg <= 0) return null;
  return parseFloat((weightKg / heightCm).toFixed(4));
}

export type WeightToHeightStatus = "low" | "normal" | "high";

/** Reference ranges are approximate; consistent with BMI-normal bands for typical heights */
export function getWeightToHeightStatus(ratio: number): WeightToHeightStatus {
  if (ratio < 0.32) return "low";
  if (ratio <= 0.5) return "normal";
  return "high";
}

export function getWeightToHeightLabel(status: WeightToHeightStatus): string {
  const labels: Record<WeightToHeightStatus, string> = {
    low: "Low",
    normal: "Normal",
    high: "High",
  };
  return labels[status];
}

// ─────────────────────────────────────────────────────────────────────────────
// Blood Pressure
// ─────────────────────────────────────────────────────────────────────────────
export function getBPCategory(systolic: number, diastolic: number): BPCategory {
  if (systolic >= 180 || diastolic >= 120) return "crisis";
  if (systolic >= 140 || diastolic >= 90) return "high_2";
  if (systolic >= 130 || diastolic >= 80) return "high_1";
  if (systolic >= 120 && diastolic < 80) return "elevated";
  return "normal";
}

export function getBPLabel(category: BPCategory): string {
  const labels: Record<BPCategory, string> = {
    normal: "Normal",
    elevated: "Elevated",
    high_1: "High – Stage 1",
    high_2: "High – Stage 2",
    crisis: "Hypertensive Crisis",
  };
  return labels[category];
}

export function getBPString(
  systolic?: number | null,
  diastolic?: number | null,
): string {
  if (!systolic || !diastolic) return "—";
  return `${systolic}/${diastolic}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Blood Sugar / Glucose (fasting, mg/dL)
// ─────────────────────────────────────────────────────────────────────────────
export function getGlucoseCategory(mgDl: number): GlucoseCategory {
  if (mgDl < 100) return "normal";
  if (mgDl < 126) return "prediabetes";
  return "diabetes";
}

export function getGlucoseLabel(category: GlucoseCategory): string {
  const labels: Record<GlucoseCategory, string> = {
    normal: "Normal",
    prediabetes: "Pre-diabetes",
    diabetes: "High",
  };
  return labels[category];
}

// ─────────────────────────────────────────────────────────────────────────────
// Cholesterol (total, mg/dL)
// ─────────────────────────────────────────────────────────────────────────────
export type CholesterolCategory = "desirable" | "borderline" | "high";
export function getCholesterolCategory(total: number): CholesterolCategory {
  if (total < 200) return "desirable";
  if (total < 240) return "borderline";
  return "high";
}

// ─────────────────────────────────────────────────────────────────────────────
// HbA1c
// ─────────────────────────────────────────────────────────────────────────────
export type HbA1cCategory = "normal" | "prediabetes" | "diabetes";
export function getHbA1cCategory(hba1c: number): HbA1cCategory {
  if (hba1c < 5.7) return "normal";
  if (hba1c < 6.5) return "prediabetes";
  return "diabetes";
}

// ─────────────────────────────────────────────────────────────────────────────
// Trend direction helper
// ─────────────────────────────────────────────────────────────────────────────
export type TrendDirection =
  | "improving"
  | "stable"
  | "worsening"
  | "insufficient_data";

/**
 * Compare last two valid values in a series.
 * `lowerBetter=true` means a decrease = improvement (e.g. BP, weight, glucose).
 */
export function getTrend(
  values: (number | null | undefined)[],
  lowerBetter = false,
): TrendDirection {
  const valid = values.filter((v): v is number => v != null);
  if (valid.length < 2) return "insufficient_data";
  const [prev, last] = valid.slice(-2);
  const delta = last - prev;
  const threshold = Math.abs(prev) * 0.02; // 2 % change threshold
  if (Math.abs(delta) <= threshold) return "stable";
  if (lowerBetter) return delta < 0 ? "improving" : "worsening";
  return delta > 0 ? "improving" : "worsening";
}
