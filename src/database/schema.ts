// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – SQLite schema (CREATE TABLE statements)
// All tables include sync-ready columns: created_at, updated_at, sync_status
// ─────────────────────────────────────────────────────────────────────────────
import type { SQLiteDatabase } from "expo-sqlite";

export async function createTables(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- -----------------------------------------------------------------------
    -- User profile (single-row; upsert on id = 1)
    -- -----------------------------------------------------------------------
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

    -- -----------------------------------------------------------------------
    -- App settings (key-value store)
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS app_settings (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      key        TEXT NOT NULL UNIQUE,
      value      TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- -----------------------------------------------------------------------
    -- Vital signs
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS vital_signs (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      date                 TEXT    NOT NULL,
      height               REAL,
      weight               REAL,
      systolic             INTEGER,
      diastolic            INTEGER,
      pulse                INTEGER,
      blood_sugar          REAL,
      waist_circumference  REAL,
      bmi                  REAL,
      bmr                  REAL,
      waist_to_height_ratio REAL,
      weight_to_height_ratio REAL,
      notes                TEXT,
      created_at           TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at           TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status          TEXT NOT NULL DEFAULT 'local',
      deleted_at           TEXT
    );

    -- -----------------------------------------------------------------------
    -- Lab results
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS lab_results (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      test_date          TEXT NOT NULL,
      total_cholesterol  REAL,
      hdl                REAL,
      ldl                REAL,
      triglycerides      REAL,
      hba1c              REAL,
      fasting_glucose    REAL,
      blood_group        TEXT,
      creatinine         REAL,
      uric_acid          REAL,
      notes              TEXT,
      created_at         TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at         TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status        TEXT NOT NULL DEFAULT 'local',
      deleted_at         TEXT
    );

    -- -----------------------------------------------------------------------
    -- Medications
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS medications (
      id                  INTEGER PRIMARY KEY AUTOINCREMENT,
      name                TEXT NOT NULL,
      dose                TEXT NOT NULL,
      frequency           TEXT NOT NULL,
      route               TEXT NOT NULL DEFAULT 'oral',
      reason              TEXT,
      start_date          TEXT NOT NULL,
      end_date            TEXT,
      medication_type     TEXT NOT NULL DEFAULT 'chronic',
      prescribing_doctor  TEXT,
      notes               TEXT,
      is_active           INTEGER NOT NULL DEFAULT 1,
      created_at          TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at          TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status         TEXT NOT NULL DEFAULT 'local',
      deleted_at          TEXT
    );

    -- -----------------------------------------------------------------------
    -- Health events
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS health_events (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      event_date        TEXT NOT NULL,
      disturbance_type  TEXT NOT NULL,
      symptoms          TEXT NOT NULL,
      severity          TEXT NOT NULL DEFAULT 'mild',
      duration          TEXT,
      possible_trigger  TEXT,
      action_taken      TEXT,
      outcome           TEXT,
      notes             TEXT,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status       TEXT NOT NULL DEFAULT 'local',
      deleted_at        TEXT
    );

    -- -----------------------------------------------------------------------
    -- Medical history / chronic conditions
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS medical_history (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      condition_name  TEXT NOT NULL,
      category        TEXT NOT NULL DEFAULT 'general',
      onset_date      TEXT,
      resolved_date   TEXT,
      status          TEXT NOT NULL DEFAULT 'active',
      notes           TEXT,
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status     TEXT NOT NULL DEFAULT 'local',
      deleted_at      TEXT
    );

    -- -----------------------------------------------------------------------
    -- Allergies
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS allergies (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      allergen    TEXT NOT NULL,
      reaction    TEXT NOT NULL,
      severity    TEXT NOT NULL DEFAULT 'mild',
      notes       TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status TEXT NOT NULL DEFAULT 'local',
      deleted_at  TEXT
    );

    -- -----------------------------------------------------------------------
    -- Procedures / surgeries
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS procedures (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      procedure_name  TEXT NOT NULL,
      procedure_date  TEXT NOT NULL,
      facility        TEXT,
      notes           TEXT,
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status     TEXT NOT NULL DEFAULT 'local',
      deleted_at      TEXT
    );

    -- -----------------------------------------------------------------------
    -- Reminders
    -- -----------------------------------------------------------------------
    CREATE TABLE IF NOT EXISTS reminders (
      id                    INTEGER PRIMARY KEY AUTOINCREMENT,
      title                 TEXT NOT NULL,
      description           TEXT,
      reminder_type         TEXT NOT NULL DEFAULT 'general',
      frequency             TEXT NOT NULL DEFAULT 'daily',
      time                  TEXT NOT NULL DEFAULT '08:00',
      days_of_week          TEXT,
      next_due              TEXT NOT NULL,
      is_active             INTEGER NOT NULL DEFAULT 1,
      linked_medication_id  INTEGER,
      created_at            TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at            TEXT NOT NULL DEFAULT (datetime('now')),
      sync_status           TEXT NOT NULL DEFAULT 'local',
      deleted_at            TEXT,
      FOREIGN KEY (linked_medication_id) REFERENCES medications(id) ON DELETE SET NULL
    );
  `);
}
