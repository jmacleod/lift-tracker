import { getDatabase } from './db';
import type {
  Exercise,
  Program,
  ProgramWorkout,
  ProgramExercise,
  ProgramSet,
  WorkoutSession,
  SessionExercise,
  SessionSet,
  CreateExerciseInput,
  CreateProgramInput,
  CreateProgramWorkoutInput,
  CreateProgramSetInput,
  UpdateSessionSetInput,
  ProgramWithWorkouts,
  ProgramWorkoutWithExercises,
  SessionWithDetails,
} from '../types';

// ============================================================================
// EXERCISE QUERIES
// ============================================================================

export async function getAllExercises(): Promise<Exercise[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY name ASC');
  return result;
}

export async function getExerciseById(id: number): Promise<Exercise | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<Exercise>('SELECT * FROM exercises WHERE id = ?', [id]);
  return result || null;
}

export async function getExercisesByCategory(category: string): Promise<Exercise[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<Exercise>(
    'SELECT * FROM exercises WHERE category = ? ORDER BY name ASC',
    [category]
  );
  return result;
}

export async function searchExercises(query: string): Promise<Exercise[]> {
  const db = await getDatabase();
  const searchTerm = `%${query}%`;
  const result = await db.getAllAsync<Exercise>(
    'SELECT * FROM exercises WHERE name LIKE ? OR category LIKE ? ORDER BY name ASC',
    [searchTerm, searchTerm]
  );
  return result;
}

export async function createExercise(input: CreateExerciseInput): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO exercises (name, category, equipment, muscle_group, notes, is_custom, created_at)
     VALUES (?, ?, ?, ?, ?, 1, ?)`,
    [input.name, input.category, input.equipment || null, input.muscle_group || null, input.notes || null, Date.now()]
  );
  return result.lastInsertRowId;
}

export async function updateExercise(id: number, input: Partial<CreateExerciseInput>): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    fields.push('name = ?');
    values.push(input.name);
  }
  if (input.category !== undefined) {
    fields.push('category = ?');
    values.push(input.category);
  }
  if (input.equipment !== undefined) {
    fields.push('equipment = ?');
    values.push(input.equipment);
  }
  if (input.muscle_group !== undefined) {
    fields.push('muscle_group = ?');
    values.push(input.muscle_group);
  }
  if (input.notes !== undefined) {
    fields.push('notes = ?');
    values.push(input.notes);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE exercises SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteExercise(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM exercises WHERE id = ? AND is_custom = 1', [id]);
}

// ============================================================================
// PROGRAM QUERIES
// ============================================================================

export async function getAllPrograms(): Promise<Program[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<Program>(
    'SELECT * FROM programs ORDER BY created_at DESC'
  );
  return result;
}

export async function getAllProgramsWithWorkoutCounts(): Promise<(Program & { workout_count: number })[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<Program & { workout_count: number }>(
    `SELECT p.*, COUNT(pw.id) as workout_count
     FROM programs p
     LEFT JOIN program_workouts pw ON p.id = pw.program_id
     GROUP BY p.id
     ORDER BY p.created_at DESC`
  );
  return result;
}

export async function getProgramById(id: number): Promise<Program | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<Program>('SELECT * FROM programs WHERE id = ?', [id]);
  return result || null;
}

export async function getProgramWithWorkouts(id: number): Promise<ProgramWithWorkouts | null> {
  const db = await getDatabase();
  const program = await getProgramById(id);
  if (!program) return null;

  const workouts = await db.getAllAsync<ProgramWorkout>(
    'SELECT * FROM program_workouts WHERE program_id = ? ORDER BY order_index ASC',
    [id]
  );

  let next_workout: ProgramWorkout | undefined;
  if (program.next_workout_id) {
    const nextWorkoutResult = await db.getFirstAsync<ProgramWorkout>(
      'SELECT * FROM program_workouts WHERE id = ?',
      [program.next_workout_id]
    );
    if (nextWorkoutResult) next_workout = nextWorkoutResult;
  }

  return {
    ...program,
    workouts,
    next_workout,
  };
}

export async function createProgram(input: CreateProgramInput): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO programs (name, description, is_active, created_at) VALUES (?, ?, ?, ?)',
    [input.name, input.description || null, input.is_active ? 1 : 0, Date.now()]
  );
  return result.lastInsertRowId;
}

export async function updateProgram(
  id: number,
  input: Partial<CreateProgramInput>
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    fields.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    fields.push('description = ?');
    values.push(input.description);
  }
  if (input.is_active !== undefined) {
    fields.push('is_active = ?');
    values.push(input.is_active ? 1 : 0);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE programs SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function updateProgramNextWorkout(
  programId: number,
  nextWorkoutId: number | null
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE programs SET next_workout_id = ? WHERE id = ?', [nextWorkoutId, programId]);
}

export async function deleteProgram(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM programs WHERE id = ?', [id]);
}

// ============================================================================
// PROGRAM WORKOUT QUERIES
// ============================================================================

export async function getProgramWorkoutById(id: number): Promise<ProgramWorkout | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<ProgramWorkout>(
    'SELECT * FROM program_workouts WHERE id = ?',
    [id]
  );
  return result || null;
}

export async function getProgramWorkoutsByProgram(programId: number): Promise<ProgramWorkout[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<ProgramWorkout>(
    'SELECT * FROM program_workouts WHERE program_id = ? ORDER BY order_index ASC',
    [programId]
  );
  return result;
}

export async function getProgramWorkoutWithExercises(
  id: number
): Promise<ProgramWorkoutWithExercises | null> {
  const db = await getDatabase();
  const workout = await getProgramWorkoutById(id);
  if (!workout) return null;

  const programExercises = await db.getAllAsync<ProgramExercise>(
    'SELECT * FROM program_exercises WHERE program_workout_id = ? ORDER BY order_index ASC',
    [id]
  );

  const exercisesWithDetails = await Promise.all(
    programExercises.map(async (pe) => {
      const exercise = await getExerciseById(pe.exercise_id);
      const sets = await db.getAllAsync<ProgramSet>(
        'SELECT * FROM program_sets WHERE program_exercise_id = ? ORDER BY set_number ASC',
        [pe.id]
      );
      return {
        ...pe,
        exercise: exercise!,
        sets,
      };
    })
  );

  return {
    ...workout,
    exercises: exercisesWithDetails,
  };
}

export async function createProgramWorkout(
  input: CreateProgramWorkoutInput
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO program_workouts (program_id, name, day_of_week, order_index, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [input.program_id, input.name, input.day_of_week || null, input.order_index, input.notes || null]
  );
  return result.lastInsertRowId;
}

export async function updateProgramWorkout(
  id: number,
  input: Partial<CreateProgramWorkoutInput>
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    fields.push('name = ?');
    values.push(input.name);
  }
  if (input.day_of_week !== undefined) {
    fields.push('day_of_week = ?');
    values.push(input.day_of_week);
  }
  if (input.order_index !== undefined) {
    fields.push('order_index = ?');
    values.push(input.order_index);
  }
  if (input.notes !== undefined) {
    fields.push('notes = ?');
    values.push(input.notes);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE program_workouts SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteProgramWorkout(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM program_workouts WHERE id = ?', [id]);
}

// ============================================================================
// PROGRAM EXERCISE QUERIES
// ============================================================================

export async function createProgramExercise(
  programWorkoutId: number,
  exerciseId: number,
  orderIndex: number
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO program_exercises (program_workout_id, exercise_id, order_index) VALUES (?, ?, ?)',
    [programWorkoutId, exerciseId, orderIndex]
  );
  return result.lastInsertRowId;
}

export async function deleteProgramExercise(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM program_exercises WHERE id = ?', [id]);
}

export async function reorderProgramExercises(
  programWorkoutId: number,
  exerciseIds: number[]
): Promise<void> {
  const db = await getDatabase();
  for (let i = 0; i < exerciseIds.length; i++) {
    await db.runAsync(
      'UPDATE program_exercises SET order_index = ? WHERE id = ? AND program_workout_id = ?',
      [i, exerciseIds[i], programWorkoutId]
    );
  }
}

// ============================================================================
// PROGRAM SET QUERIES
// ============================================================================

export async function createProgramSet(input: CreateProgramSetInput): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO program_sets (program_exercise_id, set_number, target_reps, target_weight, rest_seconds, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.program_exercise_id,
      input.set_number,
      input.target_reps,
      input.target_weight,
      input.rest_seconds,
      input.notes || null,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateProgramSet(
  id: number,
  input: Partial<CreateProgramSetInput>
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  if (input.target_reps !== undefined) {
    fields.push('target_reps = ?');
    values.push(input.target_reps);
  }
  if (input.target_weight !== undefined) {
    fields.push('target_weight = ?');
    values.push(input.target_weight);
  }
  if (input.rest_seconds !== undefined) {
    fields.push('rest_seconds = ?');
    values.push(input.rest_seconds);
  }
  if (input.notes !== undefined) {
    fields.push('notes = ?');
    values.push(input.notes);
  }

  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE program_sets SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteProgramSet(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM program_sets WHERE id = ?', [id]);
}

// ============================================================================
// WORKOUT SESSION QUERIES
// ============================================================================

export async function createWorkoutSession(programWorkoutId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO workout_sessions (program_workout_id, started_at) VALUES (?, ?)',
    [programWorkoutId, Date.now()]
  );
  return result.lastInsertRowId;
}

export async function getWorkoutSessionById(id: number): Promise<WorkoutSession | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<WorkoutSession>(
    'SELECT * FROM workout_sessions WHERE id = ?',
    [id]
  );
  return result || null;
}

export async function getAllWorkoutSessions(): Promise<WorkoutSession[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<WorkoutSession>(
    'SELECT * FROM workout_sessions ORDER BY started_at DESC'
  );
  return result;
}

export async function getInProgressSession(): Promise<WorkoutSession | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<WorkoutSession>(
    'SELECT * FROM workout_sessions WHERE completed_at IS NULL ORDER BY started_at DESC LIMIT 1'
  );
  return result || null;
}

export async function completeWorkoutSession(
  id: number,
  notes?: string
): Promise<void> {
  const db = await getDatabase();
  const session = await getWorkoutSessionById(id);
  if (!session) return;

  const duration = Math.floor((Date.now() - session.started_at) / 1000);

  await db.runAsync(
    'UPDATE workout_sessions SET completed_at = ?, duration_seconds = ?, notes = ? WHERE id = ?',
    [Date.now(), duration, notes || null, id]
  );
}

export async function deleteWorkoutSession(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM workout_sessions WHERE id = ?', [id]);
}

// ============================================================================
// SESSION EXERCISE QUERIES
// ============================================================================

export async function createSessionExercise(
  sessionId: number,
  exerciseId: number,
  orderIndex: number
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO session_exercises (session_id, exercise_id, order_index) VALUES (?, ?, ?)',
    [sessionId, exerciseId, orderIndex]
  );
  return result.lastInsertRowId;
}

export async function getSessionExercisesBySession(sessionId: number): Promise<SessionExercise[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<SessionExercise>(
    'SELECT * FROM session_exercises WHERE session_id = ? ORDER BY order_index ASC',
    [sessionId]
  );
  return result;
}

export async function deleteSessionExercise(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM session_exercises WHERE id = ?', [id]);
}

// ============================================================================
// SESSION SET QUERIES
// ============================================================================

export async function createSessionSet(
  sessionExerciseId: number,
  setNumber: number,
  targetReps: number,
  targetWeight: number,
  actualReps: number,
  actualWeight: number
): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO session_sets
     (session_exercise_id, set_number, target_reps, target_weight, actual_reps, actual_weight, completed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    [sessionExerciseId, setNumber, targetReps, targetWeight, actualReps, actualWeight, Date.now()]
  );
  return result.lastInsertRowId;
}

export async function updateSessionSet(
  id: number,
  input: UpdateSessionSetInput
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: any[] = [];

  fields.push('actual_reps = ?');
  values.push(input.actual_reps);

  fields.push('actual_weight = ?');
  values.push(input.actual_weight);

  if (input.completed !== undefined) {
    fields.push('completed = ?');
    values.push(input.completed ? 1 : 0);
  }

  if (input.rpe !== undefined) {
    fields.push('rpe = ?');
    values.push(input.rpe);
  }

  if (input.rest_seconds !== undefined) {
    fields.push('rest_seconds = ?');
    values.push(input.rest_seconds);
  }

  if (input.notes !== undefined) {
    fields.push('notes = ?');
    values.push(input.notes);
  }

  values.push(id);
  await db.runAsync(`UPDATE session_sets SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function getSessionSetsByExercise(sessionExerciseId: number): Promise<SessionSet[]> {
  const db = await getDatabase();
  const result = await db.getAllAsync<SessionSet>(
    'SELECT * FROM session_sets WHERE session_exercise_id = ? ORDER BY set_number ASC',
    [sessionExerciseId]
  );
  return result;
}

export async function deleteSessionSet(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM session_sets WHERE id = ?', [id]);
}

// ============================================================================
// USER PREFERENCES
// ============================================================================

export async function getUserPreference(key: string): Promise<string | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM user_preferences WHERE key = ?',
    [key]
  );
  return result?.value || null;
}

export async function setUserPreference(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO user_preferences (key, value) VALUES (?, ?)',
    [key, value]
  );
}

// ============================================================================
// TRANSACTION HELPERS
// ============================================================================

/**
 * Start a session from a program workout (pre-populate with exercises and sets)
 */
export async function startSessionFromProgramWorkout(
  programWorkoutId: number
): Promise<number> {
  const db = await getDatabase();

  // Create the session
  const sessionId = await createWorkoutSession(programWorkoutId);

  // Get the program workout with all exercises and sets
  const programWorkout = await getProgramWorkoutWithExercises(programWorkoutId);
  if (!programWorkout) {
    throw new Error('Program workout not found');
  }

  // Copy exercises and sets to the session
  for (const programExercise of programWorkout.exercises) {
    const sessionExerciseId = await createSessionExercise(
      sessionId,
      programExercise.exercise_id,
      programExercise.order_index
    );

    // Copy sets
    for (const programSet of programExercise.sets) {
      await createSessionSet(
        sessionExerciseId,
        programSet.set_number,
        programSet.target_reps,
        programSet.target_weight,
        programSet.target_reps, // Pre-fill actual with target
        programSet.target_weight // Pre-fill actual with target
      );
    }
  }

  return sessionId;
}

/**
 * Get full session details with exercises and sets
 */
export async function getSessionWithDetails(sessionId: number): Promise<SessionWithDetails | null> {
  const db = await getDatabase();

  const session = await getWorkoutSessionById(sessionId);
  if (!session) return null;

  const programWorkout = await getProgramWorkoutById(session.program_workout_id);
  if (!programWorkout) return null;

  const program = await getProgramById(programWorkout.program_id);
  if (!program) return null;

  const sessionExercises = await getSessionExercisesBySession(sessionId);

  const exercisesWithDetails = await Promise.all(
    sessionExercises.map(async (se) => {
      const exercise = await getExerciseById(se.exercise_id);
      const sets = await getSessionSetsByExercise(se.id);
      return {
        ...se,
        exercise: exercise!,
        sets,
      };
    })
  );

  return {
    ...session,
    program_workout: programWorkout,
    program,
    exercises: exercisesWithDetails,
  };
}

/**
 * Get all completed sessions with details
 */
export async function getCompletedSessionsWithDetails(): Promise<SessionWithDetails[]> {
  const db = await getDatabase();

  const sessions = await db.getAllAsync<WorkoutSession>(
    'SELECT * FROM workout_sessions WHERE completed_at IS NOT NULL ORDER BY started_at DESC'
  );

  const sessionsWithDetails = await Promise.all(
    sessions.map(async (session) => {
      const details = await getSessionWithDetails(session.id);
      return details;
    })
  );

  return sessionsWithDetails.filter((s): s is SessionWithDetails => s !== null);
}
