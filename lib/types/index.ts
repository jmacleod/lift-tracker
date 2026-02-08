// Core entity types

export interface Exercise {
  id: number;
  name: string;
  category: string;
  equipment?: string;
  muscle_group?: string;
  is_custom: number; // 0 or 1 (SQLite boolean)
  notes?: string;
  created_at: number; // Unix timestamp
}

// Program Layer (The Plan)

export interface Program {
  id: number;
  name: string;
  description?: string;
  created_at: number;
  is_active: number; // 0 or 1
  next_workout_id?: number; // FK to program_workouts
}

export interface ProgramWorkout {
  id: number;
  program_id: number;
  name: string;
  day_of_week?: number; // 0-6 (Sunday-Saturday), nullable
  order_index: number;
  notes?: string;
}

export interface ProgramExercise {
  id: number;
  program_workout_id: number;
  exercise_id: number;
  order_index: number;
}

export interface ProgramSet {
  id: number;
  program_exercise_id: number;
  set_number: number;
  target_reps: number;
  target_weight: number;
  rest_seconds: number;
  notes?: string;
}

// Session Layer (What Actually Happened)

export interface WorkoutSession {
  id: number;
  program_workout_id: number;
  started_at: number;
  completed_at?: number; // null if in progress
  notes?: string;
  duration_seconds?: number;
}

export interface SessionExercise {
  id: number;
  session_id: number;
  exercise_id: number;
  order_index: number;
}

export interface SessionSet {
  id: number;
  session_exercise_id: number;
  set_number: number;
  target_reps: number;
  target_weight: number;
  actual_reps: number;
  actual_weight: number;
  completed: number; // 0 or 1
  rpe?: number; // 1-10
  rest_seconds?: number;
  notes?: string;
  created_at: number;
}

// User preferences

export interface UserPreference {
  key: string;
  value: string;
}

// Extended types with joined data (for UI)

export interface ExerciseWithDetails extends Exercise {
  // Can add computed fields here later
}

export interface ProgramWithWorkouts extends Program {
  workouts: ProgramWorkout[];
  next_workout?: ProgramWorkout;
}

export interface ProgramWorkoutWithExercises extends ProgramWorkout {
  exercises: (ProgramExercise & {
    exercise: Exercise;
    sets: ProgramSet[];
  })[];
}

export interface SessionWithDetails extends WorkoutSession {
  program_workout: ProgramWorkout;
  program: Program;
  exercises: (SessionExercise & {
    exercise: Exercise;
    sets: SessionSet[];
  })[];
}

// Form types

export interface CreateExerciseInput {
  name: string;
  category: string;
  equipment?: string;
  muscle_group?: string;
  notes?: string;
}

export interface CreateProgramInput {
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface CreateProgramWorkoutInput {
  program_id: number;
  name: string;
  day_of_week?: number;
  order_index: number;
  notes?: string;
}

export interface CreateProgramSetInput {
  program_exercise_id: number;
  set_number: number;
  target_reps: number;
  target_weight: number;
  rest_seconds: number;
  notes?: string;
}

export interface UpdateSessionSetInput {
  actual_reps: number;
  actual_weight: number;
  completed?: boolean;
  rpe?: number;
  rest_seconds?: number;
  notes?: string;
}

// Enums

export enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

export enum ExerciseCategory {
  Chest = 'chest',
  Back = 'back',
  Legs = 'legs',
  Shoulders = 'shoulders',
  Arms = 'arms',
  Core = 'core',
  Cardio = 'cardio',
  Olympic = 'olympic',
  Other = 'other',
}

export enum EquipmentType {
  Barbell = 'barbell',
  Dumbbell = 'dumbbell',
  Machine = 'machine',
  Bodyweight = 'bodyweight',
  Cable = 'cable',
  Kettlebell = 'kettlebell',
  ResistanceBand = 'resistance_band',
  Other = 'other',
}
