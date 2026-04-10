// ─────────────────────────────────────────────────────────────────────────────
// profileService – CRUD for user_profile (single-row, id always = 1)
// ─────────────────────────────────────────────────────────────────────────────
import type { SQLiteDatabase } from "expo-sqlite";
import type { UserProfile, UserProfileInput } from "../types";
import { nowISO } from "../utils/dateUtils";

const TABLE = "user_profile";

export const profileService = {
  /** Load the single profile row. Returns null if not created yet. */
  async get(db: SQLiteDatabase): Promise<UserProfile | null> {
    return db.getFirstAsync<UserProfile>(
      `SELECT * FROM ${TABLE} WHERE id = 1 LIMIT 1`,
    );
  },

  /**
   * Upsert profile (id = 1).
   * Creates the row on first call, updates on subsequent calls.
   */
  async upsert(db: SQLiteDatabase, input: UserProfileInput): Promise<void> {
    const now = nowISO();
    await db.runAsync(
      `INSERT INTO ${TABLE}
         (id, name, date_of_birth, sex, height_cm, weight_kg, blood_group,
          phone, emergency_contact, doctor_name, notes, created_at, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name               = excluded.name,
         date_of_birth      = excluded.date_of_birth,
         sex                = excluded.sex,
         height_cm          = excluded.height_cm,
         weight_kg          = excluded.weight_kg,
         blood_group        = excluded.blood_group,
         phone              = excluded.phone,
         emergency_contact  = excluded.emergency_contact,
         doctor_name        = excluded.doctor_name,
         notes              = excluded.notes,
         updated_at         = excluded.updated_at`,
      [
        input.name,
        input.date_of_birth,
        input.sex,
        input.height_cm ?? null,
        input.weight_kg ?? null,
        input.blood_group ?? null,
        input.phone ?? null,
        input.emergency_contact ?? null,
        input.doctor_name ?? null,
        input.notes ?? null,
        now,
        now,
      ],
    );
  },
};
