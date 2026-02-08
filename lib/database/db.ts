import * as SQLite from 'expo-sqlite';

const DB_NAME = 'lift_tracker.db';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize the database and create tables
 */
export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) {
    return db;
  }

  db = await SQLite.openDatabaseAsync(DB_NAME);

  await createTables(db);

  return db;
}

/**
 * Get the database instance
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    return await initDatabase();
  }
  return db;
}

/**
 * Create all database tables
 */
async function createTables(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- Foundation: Exercises table
    CREATE TABLE IF NOT EXISTS exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      equipment TEXT,
      muscle_group TEXT,
      is_custom INTEGER DEFAULT 0,
      notes TEXT,
      created_at INTEGER NOT NULL
    );

    -- User preferences
    CREATE TABLE IF NOT EXISTS user_preferences (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- Program Layer: Programs
    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      next_workout_id INTEGER,
      FOREIGN KEY (next_workout_id) REFERENCES program_workouts(id) ON DELETE SET NULL
    );

    -- Program Layer: Program Workouts
    CREATE TABLE IF NOT EXISTS program_workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      day_of_week INTEGER,
      order_index INTEGER NOT NULL,
      notes TEXT,
      FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
    );

    -- Program Layer: Program Exercises
    CREATE TABLE IF NOT EXISTS program_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_workout_id INTEGER NOT NULL,
      exercise_id INTEGER NOT NULL,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (program_workout_id) REFERENCES program_workouts(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );

    -- Program Layer: Program Sets
    CREATE TABLE IF NOT EXISTS program_sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_exercise_id INTEGER NOT NULL,
      set_number INTEGER NOT NULL,
      target_reps INTEGER NOT NULL,
      target_weight REAL NOT NULL,
      rest_seconds INTEGER NOT NULL,
      notes TEXT,
      FOREIGN KEY (program_exercise_id) REFERENCES program_exercises(id) ON DELETE CASCADE
    );

    -- Session Layer: Workout Sessions
    CREATE TABLE IF NOT EXISTS workout_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_workout_id INTEGER NOT NULL,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      notes TEXT,
      duration_seconds INTEGER,
      FOREIGN KEY (program_workout_id) REFERENCES program_workouts(id) ON DELETE CASCADE
    );

    -- Session Layer: Session Exercises
    CREATE TABLE IF NOT EXISTS session_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      exercise_id INTEGER NOT NULL,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );

    -- Session Layer: Session Sets
    CREATE TABLE IF NOT EXISTS session_sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_exercise_id INTEGER NOT NULL,
      set_number INTEGER NOT NULL,
      target_reps INTEGER NOT NULL,
      target_weight REAL NOT NULL,
      actual_reps INTEGER NOT NULL,
      actual_weight REAL NOT NULL,
      completed INTEGER DEFAULT 0,
      rpe INTEGER,
      rest_seconds INTEGER,
      notes TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id) ON DELETE CASCADE
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);
    CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name);

    CREATE INDEX IF NOT EXISTS idx_program_workouts_program ON program_workouts(program_id);
    CREATE INDEX IF NOT EXISTS idx_program_exercises_workout ON program_exercises(program_workout_id);
    CREATE INDEX IF NOT EXISTS idx_program_sets_exercise ON program_sets(program_exercise_id);

    CREATE INDEX IF NOT EXISTS idx_workout_sessions_started ON workout_sessions(started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_workout_sessions_program_workout ON workout_sessions(program_workout_id);
    CREATE INDEX IF NOT EXISTS idx_session_exercises_session ON session_exercises(session_id);
    CREATE INDEX IF NOT EXISTS idx_session_sets_exercise ON session_sets(session_exercise_id);
  `);
}

/**
 * Reset the database (for development/testing)
 */
export async function resetDatabase(): Promise<void> {
  const database = await getDatabase();

  await database.execAsync(`
    DROP TABLE IF EXISTS session_sets;
    DROP TABLE IF EXISTS session_exercises;
    DROP TABLE IF EXISTS workout_sessions;
    DROP TABLE IF EXISTS program_sets;
    DROP TABLE IF EXISTS program_exercises;
    DROP TABLE IF EXISTS program_workouts;
    DROP TABLE IF EXISTS programs;
    DROP TABLE IF EXISTS user_preferences;
    DROP TABLE IF EXISTS exercises;
  `);

  await createTables(database);
}

/**
 * Close the database connection
 */
export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
  }
}
