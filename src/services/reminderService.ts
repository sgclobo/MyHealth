import type { SQLiteDatabase } from "expo-sqlite";
import type { Reminder, ReminderInput } from "../types";
import { nowISO } from "../utils/dateUtils";

export const reminderService = {
  getAll: async (db: SQLiteDatabase): Promise<Reminder[]> => {
    return db.getAllAsync<Reminder>(
      `SELECT * FROM reminders WHERE deleted_at IS NULL ORDER BY is_active DESC, time ASC`,
    );
  },

  getActive: async (db: SQLiteDatabase, limit = 5): Promise<Reminder[]> => {
    return db.getAllAsync<Reminder>(
      `SELECT * FROM reminders WHERE deleted_at IS NULL AND is_active = 1 ORDER BY next_due ASC LIMIT ?`,
      [limit],
    );
  },

  getById: async (db: SQLiteDatabase, id: number): Promise<Reminder | null> => {
    return db.getFirstAsync<Reminder>(
      `SELECT * FROM reminders WHERE id = ? AND deleted_at IS NULL`,
      [id],
    );
  },

  insert: async (db: SQLiteDatabase, input: ReminderInput): Promise<number> => {
    const now = nowISO();
    const result = await db.runAsync(
      `INSERT INTO reminders
         (title, description, reminder_type, frequency, time, days_of_week,
          next_due, is_active, linked_medication_id, created_at, updated_at, sync_status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,'local')`,
      [
        input.title,
        input.description ?? null,
        input.reminder_type,
        input.frequency,
        input.time,
        input.days_of_week ?? null,
        input.next_due,
        input.is_active ?? 1,
        input.linked_medication_id ?? null,
        now,
        now,
      ],
    );
    return result.lastInsertRowId;
  },

  update: async (
    db: SQLiteDatabase,
    id: number,
    input: Partial<ReminderInput>,
  ): Promise<void> => {
    const now = nowISO();
    await db.runAsync(
      `UPDATE reminders SET
         title = COALESCE(?, title),
         description = COALESCE(?, description),
         reminder_type = COALESCE(?, reminder_type),
         frequency = COALESCE(?, frequency),
         time = COALESCE(?, time),
         days_of_week = COALESCE(?, days_of_week),
         next_due = COALESCE(?, next_due),
         is_active = COALESCE(?, is_active),
         linked_medication_id = COALESCE(?, linked_medication_id),
         updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        input.title ?? null,
        input.description ?? null,
        input.reminder_type ?? null,
        input.frequency ?? null,
        input.time ?? null,
        input.days_of_week ?? null,
        input.next_due ?? null,
        input.is_active ?? null,
        input.linked_medication_id ?? null,
        now,
        id,
      ],
    );
  },

  setActive: async (
    db: SQLiteDatabase,
    id: number,
    active: boolean,
  ): Promise<void> => {
    await db.runAsync(
      `UPDATE reminders SET is_active = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
      [active ? 1 : 0, nowISO(), id],
    );
  },

  delete: async (db: SQLiteDatabase, id: number): Promise<void> => {
    await db.runAsync(
      `UPDATE reminders SET deleted_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowISO(), id],
    );
  },
};
