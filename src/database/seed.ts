// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – Sample / seed data
// Inserted once on fresh install (DB version 0 → 1)
// ─────────────────────────────────────────────────────────────────────────────
import type { SQLiteDatabase } from 'expo-sqlite';

export async function seedSampleData(db: SQLiteDatabase): Promise<void> {
  // ----------- vital_signs ------------------------------------------------
  await db.execAsync(`
    INSERT INTO vital_signs (date, height, weight, systolic, diastolic, pulse, blood_sugar, waist_circumference, bmi, bmr, waist_to_height_ratio, notes)
    VALUES
      ('2026-01-15T08:30:00.000Z', 175, 82.5, 128, 84, 74, 98,  88, 26.9, 1742, 0.503, 'Morning reading, post-breakfast'),
      ('2026-02-01T07:45:00.000Z', 175, 81.8, 125, 82, 72, 95,  87, 26.7, 1736, 0.497, NULL),
      ('2026-02-15T08:00:00.000Z', 175, 81.0, 122, 80, 71, 96,  86, 26.4, 1729, 0.491, 'Felt great today'),
      ('2026-03-01T07:30:00.000Z', 175, 80.2, 120, 79, 70, 94,  86, 26.2, 1722, 0.491, NULL),
      ('2026-03-15T08:15:00.000Z', 175, 79.5, 118, 77, 69, 92,  85, 25.9, 1716, 0.486, 'Beginning to feel better'),
      ('2026-04-01T08:00:00.000Z', 175, 78.8, 117, 76, 68, 91,  84, 25.7, 1709, 0.480, NULL),
      ('2026-04-10T07:30:00.000Z', 175, 78.2, 116, 75, 68, 90,  83, 25.5, 1703, 0.474, 'Latest entry');
  `);

  // ----------- lab_results ------------------------------------------------
  await db.execAsync(`
    INSERT INTO lab_results (test_date, total_cholesterol, hdl, ldl, triglycerides, hba1c, fasting_glucose, blood_group, creatinine, uric_acid, notes)
    VALUES
      ('2025-10-05T00:00:00.000Z', 215, 48, 142, 125, 6.1, 108, 'A+', 0.95, 6.2, 'Annual check-up labs'),
      ('2026-01-20T00:00:00.000Z', 202, 51, 130, 105, 5.9, 102, 'A+', 0.92, 5.9, 'Follow-up labs after diet change'),
      ('2026-04-05T00:00:00.000Z', 188, 54, 118,  98, 5.7,  97, 'A+', 0.90, 5.6, 'Improving trend – keep up the diet');
  `);

  // ----------- medications ------------------------------------------------
  await db.execAsync(`
    INSERT INTO medications (name, dose, frequency, route, reason, start_date, medication_type, prescribing_doctor, notes, is_active)
    VALUES
      ('Lisinopril',    '10 mg',  'Once daily (morning)', 'oral', 'Hypertension',         '2024-03-01T00:00:00.000Z', 'chronic',    'Dr. Ramirez', 'Take with or without food', 1),
      ('Metformin',     '500 mg', 'Twice daily',          'oral', 'Pre-diabetes control', '2024-06-15T00:00:00.000Z', 'chronic',    'Dr. Ramirez', 'Take with meals to reduce GI side effects', 1),
      ('Omega-3',       '1000 mg','Once daily',           'oral', 'Cardiovascular health','2025-01-01T00:00:00.000Z', 'lifetime',   NULL,          'Supplement – not prescribed', 1),
      ('Ibuprofen',     '400 mg', 'As needed (max 3×/day)','oral','Pain / inflammation',  '2024-01-01T00:00:00.000Z', 'occasional', NULL,          'Use only when needed, max 5 days', 1),
      ('Atorvastatin',  '20 mg',  'Once daily (evening)', 'oral', 'High LDL cholesterol', '2023-09-01T00:00:00.000Z', 'chronic',    'Dr. Ramirez', 'Monitoring liver function yearly', 1);
  `);

  // ----------- health_events ----------------------------------------------
  await db.execAsync(`
    INSERT INTO health_events (event_date, disturbance_type, symptoms, severity, duration, possible_trigger, action_taken, outcome, notes)
    VALUES
      ('2026-01-10T14:00:00.000Z', 'Headache',           'Throbbing frontal headache, mild nausea',    'moderate', '3 hours',  'Work stress, poor sleep',       'Rest, hydration, ibuprofen',     'Resolved',           NULL),
      ('2026-02-20T09:00:00.000Z', 'Dizziness',          'Lightheadedness on standing, brief',         'mild',     '10 min',   'Skipped breakfast',             'Sat down, had meal',             'Resolved quickly',   'Likely orthostatic'),
      ('2026-03-05T22:00:00.000Z', 'Chest discomfort',   'Mild pressure, non-radiating, brief',        'moderate', '5 min',    'Heavy meal, physical exertion', 'Rest, monitored BP',             'Resolved – BP 130/85','No recurrence'),
      ('2026-03-28T07:30:00.000Z', 'High blood pressure','BP spike 158/96, felt pulsing in neck',      'severe',   '2 hours',  'Missed medication dose',        'Took Lisinopril, rested, BP checks', 'BP normalized 118/76','Will set reminder'),
      ('2026-04-08T11:00:00.000Z', 'Fatigue',            'Unusual fatigue, slight breathlessness',     'mild',     '4 hours',  'Poor sleep, stressful week',    'Rest, light walk',               'Improved',           NULL);
  `);

  // ----------- medical_history --------------------------------------------
  await db.execAsync(`
    INSERT INTO medical_history (condition_name, category, onset_date, status, notes)
    VALUES
      ('Essential Hypertension',      'Cardiovascular', '2022-01-01T00:00:00.000Z', 'managed',  'Controlled with Lisinopril'),
      ('Pre-diabetes (Impaired FG)',   'Metabolic',      '2023-06-01T00:00:00.000Z', 'managed',  'Diet-controlled + Metformin'),
      ('Hypercholesterolemia',         'Metabolic',      '2023-09-01T00:00:00.000Z', 'managed',  'On Atorvastatin + diet change'),
      ('Gastroesophageal Reflux (GERD)','Gastrointestinal','2020-03-01T00:00:00.000Z', 'chronic', 'Managed with dietary adjustments'),
      ('Appendectomy',                 'Surgical History','2010-07-15T00:00:00.000Z', 'resolved', 'No complications');
  `);

  // ----------- allergies --------------------------------------------------
  await db.execAsync(`
    INSERT INTO allergies (allergen, reaction, severity, notes)
    VALUES
      ('Penicillin',     'Hives, rash',               'moderate',    'Confirmed allergy – use alternatives'),
      ('Shellfish',      'Urticaria, throat swelling', 'severe',      'Carry antihistamine when traveling'),
      ('Dust mites',     'Rhinitis, sneezing',         'mild',        'Worse indoors – use air purifier');
  `);

  // ----------- procedures -------------------------------------------------
  await db.execAsync(`
    INSERT INTO procedures (procedure_name, procedure_date, facility, notes)
    VALUES
      ('Appendectomy',          '2010-07-15T00:00:00.000Z', 'City General Hospital',    'Laparoscopic, no complications'),
      ('Colonoscopy (screening)','2022-11-20T00:00:00.000Z', 'Digestive Health Clinic',  'Normal – repeat in 10 years'),
      ('Dental extraction (x2)', '2019-04-02T00:00:00.000Z', 'Downtown Dental',           'Wisdom teeth removed');
  `);

  // ----------- reminders --------------------------------------------------
  await db.execAsync(`
    INSERT INTO reminders (title, description, reminder_type, frequency, time, next_due, is_active, linked_medication_id)
    VALUES
      ('Morning Medications',   'Take Lisinopril + Metformin + Omega-3', 'medication', 'daily',  '08:00', '2026-04-11T08:00:00.000Z', 1, 1),
      ('Evening Medications',   'Take Metformin + Atorvastatin',         'medication', 'daily',  '20:00', '2026-04-10T20:00:00.000Z', 1, 2),
      ('Blood Pressure Check',  'Measure BP and log reading',            'bp_check',   'daily',  '07:30', '2026-04-11T07:30:00.000Z', 1, NULL),
      ('Monthly Lab Follow-up', 'Schedule next lab appointment',         'lab',        'monthly','09:00', '2026-05-01T09:00:00.000Z', 1, NULL),
      ('Glucose Check',         'Fasting glucose measurement',           'glucose_check','weekly','07:00','2026-04-15T07:00:00.000Z', 1, NULL);
  `);
}
