import type { SQLiteDatabase } from "expo-sqlite";
import type { MedicalHistory, MedicalHistoryInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const medicalHistoryService = {
  getAll: async (db: SQLiteDatabase): Promise<MedicalHistory[]> => {
    return db.getAllAsync<MedicalHistory>(
      `SELECT * FROM medical_history WHERE deleted_at IS NULL ORDER BY status ASC, condition_name ASC`,
    );
  },

  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<MedicalHistory | null> => {
    return db.getFirstAsync<MedicalHistory>(
      `SELECT * FROM medical_history WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (
    db: SQLiteDatabase,
    input: MedicalHistoryInput,
  ): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO medical_history
         (condition_name, category, onset_date, resolved_date, status, notes,
          created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,'local')`,
      [
        input.condition_name,
        input.category,
        input.onset_date ?? null,
        input.resolved_date ?? null,
        input.status,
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
    input: Partial<MedicalHistoryInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE medical_history SET
         condition_name = COALESCE(?, condition_name),
         category = COALESCE(?, category),
         onset_date = COALESCE(?, onset_date),
         resolved_date = COALESCE(?, resolved_date),
         status = COALESCE(?, status),
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.condition_name ?? null,
        input.category ?? null,
        input.onset_date ?? null,
        input.resolved_date ?? null,
        input.status ?? null,
        input.notes ?? null,
        now,
        id,
      ],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE medical_history SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
