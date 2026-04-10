import type { SQLiteDatabase } from "expo-sqlite";
import type { Allergy, AllergyInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const allergyService = {
  getAll: async (db: SQLiteDatabase): Promise<Allergy[]> => {
    return db.getAllAsync<Allergy>(
      `SELECT * FROM allergies WHERE deleted_at IS NULL ORDER BY severity DESC, allergen ASC`,
    );
  },

  getById: async (db: SQLiteDatabase, id: number): Promise<Allergy | null> => {
    return db.getFirstAsync<Allergy>(
      `SELECT * FROM allergies WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (db: SQLiteDatabase, input: AllergyInput): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO allergies (allergen, reaction, severity, notes, created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,'local')`,
      [
        input.allergen,
        input.reaction,
        input.severity,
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
    input: Partial<AllergyInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE allergies SET
         allergen = COALESCE(?, allergen),
         reaction = COALESCE(?, reaction),
         severity = COALESCE(?, severity),
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.allergen ?? null,
        input.reaction ?? null,
        input.severity ?? null,
        input.notes ?? null,
        now,
        id,
      ],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE allergies SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
