import type { SQLiteDatabase } from "expo-sqlite";
import type { HealthEvent, HealthEventInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const eventService = {
  getAll: async (db: SQLiteDatabase): Promise<HealthEvent[]> => {
    return db.getAllAsync<HealthEvent>(
      `SELECT * FROM health_events WHERE deleted_at IS NULL ORDER BY event_date DESC`,
    );
  },

  getRecent: async (db: SQLiteDatabase, limit = 5): Promise<HealthEvent[]> => {
    return db.getAllAsync<HealthEvent>(
      `SELECT * FROM health_events WHERE deleted_at IS NULL ORDER BY event_date DESC LIMIT ?`,
      [limit],
    );
  },

  getById: async (
    db: SQLiteDatabase,
    id: number,
  ): Promise<HealthEvent | null> => {
    return db.getFirstAsync<HealthEvent>(
      `SELECT * FROM health_events WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (
    db: SQLiteDatabase,
    input: HealthEventInput,
  ): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO health_events
         (event_date, disturbance_type, symptoms, severity, duration,
          possible_trigger, action_taken, outcome, notes,
          created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,'local')`,
      [
        input.event_date,
        input.disturbance_type,
        input.symptoms,
        input.severity,
        input.duration ?? null,
        input.possible_trigger ?? null,
        input.action_taken ?? null,
        input.outcome ?? null,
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
    input: Partial<HealthEventInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE health_events SET
         event_date = COALESCE(?, event_date),
         disturbance_type = COALESCE(?, disturbance_type),
         symptoms = COALESCE(?, symptoms),
         severity = COALESCE(?, severity),
         duration = COALESCE(?, duration),
         possible_trigger = COALESCE(?, possible_trigger),
         action_taken = COALESCE(?, action_taken),
         outcome = COALESCE(?, outcome),
         notes = COALESCE(?, notes),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.event_date ?? null,
        input.disturbance_type ?? null,
        input.symptoms ?? null,
        input.severity ?? null,
        input.duration ?? null,
        input.possible_trigger ?? null,
        input.action_taken ?? null,
        input.outcome ?? null,
        input.notes ?? null,
        now,
        id,
      ],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE health_events SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
