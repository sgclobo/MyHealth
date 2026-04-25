// ─────────────────────────────────────────────────────────────────────────────
// Vitals Service – repository layer for vital_signs table
// All functions accept the db instance injected from useSQLiteContext()
// ─────────────────────────────────────────────────────────────────────────────
import type { SQLiteDatabase } from "expo-sqlite";
import type { VitalSign, VitalSignInput } from "../types";
import { nowISO } from "../utils/dateUtils";
import {
    calculateBMI,
    calculateBMR,
    calculateWHR,
} from "../utils/healthCalculations";

function enrichWithCalculations(input: VitalSignInput): VitalSignInput {
  const enriched = { ...input };
  if (input.weight && input.height) {
    enriched.bmi = calculateBMI(input.weight, input.height) ?? null;
    enriched.bmr =
      calculateBMR({
        weightKg: input.weight,
        heightCm: input.height,
        age: 40,
        sex: "other",
      }) ?? null;
  }
  if (input.waist_circumference && input.height) {
    enriched.waist_to_height_ratio =
      calculateWHR(input.waist_circumference, input.height) ?? null;
  }
  return enriched;
}

export const vitalsService = {
  /** Fetch all non-deleted vital signs, newest first */
  getAll: async (db: SQLiteDatabase): Promise<VitalSign[]> => {
    return db.getAllAsync<VitalSign>(
      `SELECT * FROM vital_signs WHERE deleted_at IS NULL ORDER BY date DESC`,
    );
  },

  /** Fetch latest N records (for dashboard) */
  getLatest: async (db: SQLiteDatabase, limit = 7): Promise<VitalSign[]> => {
    return db.getAllAsync<VitalSign>(
      `SELECT * FROM vital_signs WHERE deleted_at IS NULL ORDER BY date DESC LIMIT ?`,
      [limit],
    );
  },

  /** Fetch single record by id */
  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<VitalSign | null> => {
    return db.getFirstAsync<VitalSign>(
      `SELECT * FROM vital_signs WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  /** Insert a new record */
  insert: async (
    db: SQLiteDatabase,
    input: VitalSignInput,
  ): Promise<number> => {
    const d = enrichWithCalculations(input);
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO vital_signs
         (date, height, weight, systolic, diastolic, pulse, blood_sugar,
          waist_circumference, bmi, bmr, waist_to_height_ratio, notes,
          created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'local')`,
      [
        d.date,
        d.height ?? null,
        d.weight ?? null,
        d.systolic ?? null,
        d.diastolic ?? null,
        d.pulse ?? null,
        d.blood_sugar ?? null,
        d.waist_circumference ?? null,
        d.bmi ?? null,
        d.bmr ?? null,
        d.waist_to_height_ratio ?? null,
        d.notes ?? null,
        now,
        now,
      ],
    );
    return result.lastInsertRowId;
  },

  /** Update an existing record */
  update: async (
    db: SQLiteDatabase,
    id: number,
    input: Partial<VitalSignInput>,
  ): Promise<void> => {
    const d = enrichWithCalculations(input as VitalSignInput);
    const now = nowISO();
    await db.runAsync(
      `UPDATE vital_signs SET
         date = COALESCE(?, date),
         height = COALESCE(?, height),
         weight = COALESCE(?, weight),
         systolic = COALESCE(?, systolic),
         diastolic = COALESCE(?, diastolic),
         pulse = COALESCE(?, pulse),
         blood_sugar = COALESCE(?, blood_sugar),
         waist_circumference = COALESCE(?, waist_circumference),
         bmi = ?, bmr = ?, waist_to_height_ratio = ?,
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        d.date ?? null,
        d.height ?? null,
        d.weight ?? null,
        d.systolic ?? null,
        d.diastolic ?? null,
        d.pulse ?? null,
        d.blood_sugar ?? null,
        d.waist_circumference ?? null,
        d.bmi ?? null,
        d.bmr ?? null,
        d.waist_to_height_ratio ?? null,
        d.notes ?? null,
        now,
        id,
      ],
    );
  },

  /** Soft-delete */
  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE vital_signs SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
