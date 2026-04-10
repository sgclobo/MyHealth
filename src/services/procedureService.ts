import type { SQLiteDatabase } from "expo-sqlite";
import type { Procedure, ProcedureInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const procedureService = {
  getAll: async (db: SQLiteDatabase): Promise<Procedure[]> => {
    return db.getAllAsync<Procedure>(
      `SELECT * FROM procedures WHERE deleted_at IS NULL ORDER BY procedure_date DESC`,
    );
  },

  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<Procedure | null> => {
    return db.getFirstAsync<Procedure>(
      `SELECT * FROM procedures WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (
    db: SQLiteDatabase,
    input: ProcedureInput,
  ): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO procedures (procedure_name, procedure_date, facility, notes, created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,'local')`,
      [
        input.procedure_name,
        input.procedure_date,
        input.facility ?? null,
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
    input: Partial<ProcedureInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE procedures SET
         procedure_name = COALESCE(?, procedure_name),
         procedure_date = COALESCE(?, procedure_date),
         facility = COALESCE(?, facility),
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.procedure_name ?? null,
        input.procedure_date ?? null,
        input.facility ?? null,
        input.notes ?? null,
        now,
        id,
      ],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE procedures SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
