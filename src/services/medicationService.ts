import type { SQLiteDatabase } from "expo-sqlite";
import type { Medication, MedicationInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const medicationService = {
  getAll: async (db: SQLiteDatabase): Promise<Medication[]> => {
    return db.getAllAsync<Medication>(
      `SELECT * FROM medications WHERE deleted_at IS NULL ORDER BY is_active DESC, name ASC`,
    );
  },

  getActive: async (db: SQLiteDatabase): Promise<Medication[]> => {
    return db.getAllAsync<Medication>(
      `SELECT * FROM medications WHERE deleted_at IS NULL AND is_active = 1 ORDER BY name ASC`,
    );
  },

  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<Medication | null> => {
    return db.getFirstAsync<Medication>(
      `SELECT * FROM medications WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (
    db: SQLiteDatabase,
    input: MedicationInput,
  ): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO medications
         (name, dose, frequency, route, reason, start_date, end_date,
          medication_type, prescribing_doctor, notes, is_active,
          created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'local')`,
      [
        input.name,
        input.dose,
        input.frequency,
        input.route,
        input.reason ?? null,
        input.start_date,
        input.end_date ?? null,
        input.medication_type,
        input.prescribing_doctor ?? null,
        input.notes ?? null,
        input.is_active ?? 1,
        now,
        now,
      ],
    );
    return result.lastInsertRowId;
  },

  update: async (
    db: SQLiteDatabase,
    id: number,
    input: Partial<MedicationInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE medications SET
         name = COALESCE(?, name),
         dose = COALESCE(?, dose),
         frequency = COALESCE(?, frequency),
         route = COALESCE(?, route),
         reason = COALESCE(?, reason),
         start_date = COALESCE(?, start_date),
         end_date = ?,
         medication_type = COALESCE(?, medication_type),
         prescribing_doctor = COALESCE(?, prescribing_doctor),
         notes = COALESCE(?, notes),
         is_active = COALESCE(?, is_active),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.name ?? null,
        input.dose ?? null,
        input.frequency ?? null,
        input.route ?? null,
        input.reason ?? null,
        input.start_date ?? null,
        input.end_date ?? null,
        input.medication_type ?? null,
        input.prescribing_doctor ?? null,
        input.notes ?? null,
        input.is_active ?? null,
        now,
        id,
      ],
    );
  },

  /** Toggle active/inactive status */
  setActive: async (
    db: SQLiteDatabase,
    id: number,
    active: boolean,
  ): Promise<void> => {
    await db.runAsync(
      `UPDATE medications SET is_active = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
      [active ? 1 : 0, nowISO(), id],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE medications SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
