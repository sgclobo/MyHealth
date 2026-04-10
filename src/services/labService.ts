import type { SQLiteDatabase } from "expo-sqlite";
import type { LabResult, LabResultInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const labService = {
  getAll: async (db: SQLiteDatabase): Promise<LabResult[]> => {
    return db.getAllAsync<LabResult>(
      `SELECT * FROM lab_results WHERE deleted_at IS NULL ORDER BY test_date DESC`,
    );
  },

  getLatest: async (db: SQLiteDatabase, limit = 5): Promise<LabResult[]> => {
    return db.getAllAsync<LabResult>(
      `SELECT * FROM lab_results WHERE deleted_at IS NULL ORDER BY test_date DESC LIMIT ?`,
      [limit],
    );
  },

  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<LabResult | null> => {
    return db.getFirstAsync<LabResult>(
      `SELECT * FROM lab_results WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (
    db: SQLiteDatabase,
    input: LabResultInput,
  ): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO lab_results
         (test_date, total_cholesterol, hdl, ldl, triglycerides,
          hba1c, fasting_glucose, blood_group, creatinine, uric_acid,
          notes, created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'local')`,
      [
        input.test_date,
        input.total_cholesterol ?? null,
        input.hdl ?? null,
        input.ldl ?? null,
        input.triglycerides ?? null,
        input.hba1c ?? null,
        input.fasting_glucose ?? null,
        input.blood_group ?? null,
        input.creatinine ?? null,
        input.uric_acid ?? null,
        input.notes ?? null,
        now,
        now,
      ],
    );
    return result.lastInsertRowId;
  },

  update: async (
    db: SQLiteDatabase,
    id: number,
    input: Partial<LabResultInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE lab_results SET
         test_date = COALESCE(?, test_date),
         total_cholesterol = COALESCE(?, total_cholesterol),
         hdl = COALESCE(?, hdl), ldl = COALESCE(?, ldl),
         triglycerides = COALESCE(?, triglycerides),
         hba1c = COALESCE(?, hba1c),
         fasting_glucose = COALESCE(?, fasting_glucose),
         blood_group = COALESCE(?, blood_group),
         creatinine = COALESCE(?, creatinine),
         uric_acid = COALESCE(?, uric_acid),
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.test_date ?? null,
        input.total_cholesterol ?? null,
        input.hdl ?? null,
        input.ldl ?? null,
        input.triglycerides ?? null,
        input.hba1c ?? null,
        input.fasting_glucose ?? null,
        input.blood_group ?? null,
        input.creatinine ?? null,
        input.uric_acid ?? null,
        input.notes ?? null,
        now,
        id,
      ],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE lab_results SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
