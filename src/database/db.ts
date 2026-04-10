// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – SQLite database initialization & migration
// Uses expo-sqlite v15 SQLiteProvider / useSQLiteContext pattern
// ─────────────────────────────────────────────────────────────────────────────
import type { SQLiteDatabase } from "expo-sqlite";
import { createTables } from "./schema";
import { seedSampleData } from "./seed";

/** Database name – kept constant for the lifecycle of the app */
export const DATABASE_NAME = "myhealth.db";

/**
 * Called by <SQLiteProvider onInit={migrateDbIfNeeded}>
 * Runs synchronously before any child renders, ensuring the DB is ready.
 *
 * Versioning strategy:
 *   • user_version = 0  → fresh install  → create all tables + seed
 *   • user_version = 1  → current schema → no-op
 *   • user_version > 1  → future migrations applied incrementally
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  // Read current schema version
  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion === 0) {
    // ── First-ever run: create schema ──────────────────────────────────────
    await createTables(db);
    await db.execAsync("PRAGMA user_version = 1");
    // Seed example data so the app looks populated on first open
    await seedSampleData(db);
    return;
  }

  // ── Future migrations go here ────────────────────────────────────────────
  if (currentVersion < 2) {
    // v2: add user_profile table + weight_to_height_ratio column on vital_signs
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_profile (
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
        name                TEXT NOT NULL DEFAULT 'My Profile',
        date_of_birth       TEXT NOT NULL DEFAULT '1990-01-01',
        sex                 TEXT NOT NULL DEFAULT 'other',
        height_cm           REAL,
        weight_kg           REAL,
        blood_group         TEXT,
        phone               TEXT,
        emergency_contact   TEXT,
        doctor_name         TEXT,
        notes               TEXT,
        created_at          TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    // Add weight_to_height_ratio if column does not exist yet
    try {
      await db.execAsync(
        "ALTER TABLE vital_signs ADD COLUMN weight_to_height_ratio REAL;",
      );
    } catch {
      // column already exists (safe to ignore)
    }
    await db.execAsync("PRAGMA user_version = 2");
  }
}
