import { getDatabase } from './db';
import type { Exercise } from '../types';

interface SeedExercise {
  name: string;
  category: string;
  equipment: string;
  muscle_group: string;
  notes?: string;
}

const SEED_EXERCISES: SeedExercise[] = [
  // CHEST (15 exercises)
  { name: 'Barbell Bench Press', category: 'chest', equipment: 'barbell', muscle_group: 'pectorals' },
  { name: 'Incline Barbell Bench Press', category: 'chest', equipment: 'barbell', muscle_group: 'upper pectorals' },
  { name: 'Decline Barbell Bench Press', category: 'chest', equipment: 'barbell', muscle_group: 'lower pectorals' },
  { name: 'Dumbbell Bench Press', category: 'chest', equipment: 'dumbbell', muscle_group: 'pectorals' },
  { name: 'Incline Dumbbell Press', category: 'chest', equipment: 'dumbbell', muscle_group: 'upper pectorals' },
  { name: 'Dumbbell Flyes', category: 'chest', equipment: 'dumbbell', muscle_group: 'pectorals' },
  { name: 'Cable Flyes', category: 'chest', equipment: 'cable', muscle_group: 'pectorals' },
  { name: 'Push-ups', category: 'chest', equipment: 'bodyweight', muscle_group: 'pectorals' },
  { name: 'Dips (Chest)', category: 'chest', equipment: 'bodyweight', muscle_group: 'lower pectorals' },
  { name: 'Chest Press Machine', category: 'chest', equipment: 'machine', muscle_group: 'pectorals' },
  { name: 'Pec Deck', category: 'chest', equipment: 'machine', muscle_group: 'pectorals' },
  { name: 'Landmine Press', category: 'chest', equipment: 'barbell', muscle_group: 'pectorals' },
  { name: 'Incline Cable Flyes', category: 'chest', equipment: 'cable', muscle_group: 'upper pectorals' },
  { name: 'Close-Grip Bench Press', category: 'chest', equipment: 'barbell', muscle_group: 'pectorals' },
  { name: 'Svend Press', category: 'chest', equipment: 'dumbbell', muscle_group: 'pectorals' },

  // BACK (15 exercises)
  { name: 'Deadlift', category: 'back', equipment: 'barbell', muscle_group: 'lower back' },
  { name: 'Barbell Row', category: 'back', equipment: 'barbell', muscle_group: 'lats' },
  { name: 'Pull-ups', category: 'back', equipment: 'bodyweight', muscle_group: 'lats' },
  { name: 'Chin-ups', category: 'back', equipment: 'bodyweight', muscle_group: 'lats' },
  { name: 'Lat Pulldown', category: 'back', equipment: 'cable', muscle_group: 'lats' },
  { name: 'Dumbbell Row', category: 'back', equipment: 'dumbbell', muscle_group: 'lats' },
  { name: 'Seated Cable Row', category: 'back', equipment: 'cable', muscle_group: 'mid back' },
  { name: 'T-Bar Row', category: 'back', equipment: 'barbell', muscle_group: 'mid back' },
  { name: 'Face Pulls', category: 'back', equipment: 'cable', muscle_group: 'rear delts' },
  { name: 'Hyperextensions', category: 'back', equipment: 'bodyweight', muscle_group: 'lower back' },
  { name: 'Pendlay Row', category: 'back', equipment: 'barbell', muscle_group: 'lats' },
  { name: 'Inverted Row', category: 'back', equipment: 'bodyweight', muscle_group: 'mid back' },
  { name: 'Machine Row', category: 'back', equipment: 'machine', muscle_group: 'mid back' },
  { name: 'Chest Supported Row', category: 'back', equipment: 'dumbbell', muscle_group: 'mid back' },
  { name: 'Rack Pulls', category: 'back', equipment: 'barbell', muscle_group: 'lower back' },

  // LEGS (20 exercises)
  { name: 'Barbell Squat', category: 'legs', equipment: 'barbell', muscle_group: 'quads' },
  { name: 'Front Squat', category: 'legs', equipment: 'barbell', muscle_group: 'quads' },
  { name: 'Romanian Deadlift', category: 'legs', equipment: 'barbell', muscle_group: 'hamstrings' },
  { name: 'Leg Press', category: 'legs', equipment: 'machine', muscle_group: 'quads' },
  { name: 'Leg Extension', category: 'legs', equipment: 'machine', muscle_group: 'quads' },
  { name: 'Leg Curl', category: 'legs', equipment: 'machine', muscle_group: 'hamstrings' },
  { name: 'Bulgarian Split Squat', category: 'legs', equipment: 'dumbbell', muscle_group: 'quads' },
  { name: 'Lunges', category: 'legs', equipment: 'dumbbell', muscle_group: 'quads' },
  { name: 'Walking Lunges', category: 'legs', equipment: 'dumbbell', muscle_group: 'quads' },
  { name: 'Goblet Squat', category: 'legs', equipment: 'dumbbell', muscle_group: 'quads' },
  { name: 'Hack Squat', category: 'legs', equipment: 'machine', muscle_group: 'quads' },
  { name: 'Calf Raise', category: 'legs', equipment: 'machine', muscle_group: 'calves' },
  { name: 'Seated Calf Raise', category: 'legs', equipment: 'machine', muscle_group: 'calves' },
  { name: 'Hip Thrust', category: 'legs', equipment: 'barbell', muscle_group: 'glutes' },
  { name: 'Glute Bridge', category: 'legs', equipment: 'bodyweight', muscle_group: 'glutes' },
  { name: 'Step-ups', category: 'legs', equipment: 'dumbbell', muscle_group: 'quads' },
  { name: 'Box Jumps', category: 'legs', equipment: 'bodyweight', muscle_group: 'quads' },
  { name: 'Good Mornings', category: 'legs', equipment: 'barbell', muscle_group: 'hamstrings' },
  { name: 'Nordic Curls', category: 'legs', equipment: 'bodyweight', muscle_group: 'hamstrings' },
  { name: 'Sissy Squat', category: 'legs', equipment: 'bodyweight', muscle_group: 'quads' },

  // SHOULDERS (10 exercises)
  { name: 'Overhead Press', category: 'shoulders', equipment: 'barbell', muscle_group: 'anterior delts' },
  { name: 'Dumbbell Shoulder Press', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'anterior delts' },
  { name: 'Arnold Press', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'anterior delts' },
  { name: 'Lateral Raise', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'lateral delts' },
  { name: 'Front Raise', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'anterior delts' },
  { name: 'Rear Delt Flyes', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'posterior delts' },
  { name: 'Cable Lateral Raise', category: 'shoulders', equipment: 'cable', muscle_group: 'lateral delts' },
  { name: 'Upright Row', category: 'shoulders', equipment: 'barbell', muscle_group: 'lateral delts' },
  { name: 'Shrugs', category: 'shoulders', equipment: 'dumbbell', muscle_group: 'traps' },
  { name: 'Machine Shoulder Press', category: 'shoulders', equipment: 'machine', muscle_group: 'anterior delts' },

  // ARMS (15 exercises)
  { name: 'Barbell Curl', category: 'arms', equipment: 'barbell', muscle_group: 'biceps' },
  { name: 'Dumbbell Curl', category: 'arms', equipment: 'dumbbell', muscle_group: 'biceps' },
  { name: 'Hammer Curl', category: 'arms', equipment: 'dumbbell', muscle_group: 'biceps' },
  { name: 'Preacher Curl', category: 'arms', equipment: 'barbell', muscle_group: 'biceps' },
  { name: 'Cable Curl', category: 'arms', equipment: 'cable', muscle_group: 'biceps' },
  { name: 'Concentration Curl', category: 'arms', equipment: 'dumbbell', muscle_group: 'biceps' },
  { name: 'Close-Grip Bench Press', category: 'arms', equipment: 'barbell', muscle_group: 'triceps' },
  { name: 'Tricep Dips', category: 'arms', equipment: 'bodyweight', muscle_group: 'triceps' },
  { name: 'Overhead Tricep Extension', category: 'arms', equipment: 'dumbbell', muscle_group: 'triceps' },
  { name: 'Tricep Pushdown', category: 'arms', equipment: 'cable', muscle_group: 'triceps' },
  { name: 'Skull Crushers', category: 'arms', equipment: 'barbell', muscle_group: 'triceps' },
  { name: 'Diamond Push-ups', category: 'arms', equipment: 'bodyweight', muscle_group: 'triceps' },
  { name: 'EZ Bar Curl', category: 'arms', equipment: 'barbell', muscle_group: 'biceps' },
  { name: 'Rope Tricep Extension', category: 'arms', equipment: 'cable', muscle_group: 'triceps' },
  { name: 'Dumbbell Kickback', category: 'arms', equipment: 'dumbbell', muscle_group: 'triceps' },

  // CORE (10 exercises)
  { name: 'Plank', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },
  { name: 'Crunches', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },
  { name: 'Bicycle Crunches', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },
  { name: 'Russian Twists', category: 'core', equipment: 'bodyweight', muscle_group: 'obliques' },
  { name: 'Hanging Leg Raise', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },
  { name: 'Ab Wheel Rollout', category: 'core', equipment: 'other', muscle_group: 'abs' },
  { name: 'Cable Crunch', category: 'core', equipment: 'cable', muscle_group: 'abs' },
  { name: 'Side Plank', category: 'core', equipment: 'bodyweight', muscle_group: 'obliques' },
  { name: 'Mountain Climbers', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },
  { name: 'Dead Bug', category: 'core', equipment: 'bodyweight', muscle_group: 'abs' },

  // OLYMPIC & OTHER (15 exercises)
  { name: 'Clean and Jerk', category: 'olympic', equipment: 'barbell', muscle_group: 'full body' },
  { name: 'Snatch', category: 'olympic', equipment: 'barbell', muscle_group: 'full body' },
  { name: 'Power Clean', category: 'olympic', equipment: 'barbell', muscle_group: 'full body' },
  { name: 'Hang Clean', category: 'olympic', equipment: 'barbell', muscle_group: 'full body' },
  { name: 'Push Press', category: 'olympic', equipment: 'barbell', muscle_group: 'shoulders' },
  { name: 'Burpees', category: 'other', equipment: 'bodyweight', muscle_group: 'full body' },
  { name: 'Jump Rope', category: 'cardio', equipment: 'other', muscle_group: 'cardio' },
  { name: 'Running', category: 'cardio', equipment: 'bodyweight', muscle_group: 'cardio' },
  { name: 'Rowing Machine', category: 'cardio', equipment: 'machine', muscle_group: 'cardio' },
  { name: 'Assault Bike', category: 'cardio', equipment: 'machine', muscle_group: 'cardio' },
  { name: 'Battle Ropes', category: 'other', equipment: 'other', muscle_group: 'full body' },
  { name: 'Farmers Walk', category: 'other', equipment: 'dumbbell', muscle_group: 'grip' },
  { name: 'Kettlebell Swing', category: 'other', equipment: 'kettlebell', muscle_group: 'full body' },
  { name: 'Turkish Get-up', category: 'other', equipment: 'kettlebell', muscle_group: 'full body' },
  { name: 'Wall Balls', category: 'other', equipment: 'other', muscle_group: 'full body' },
];

/**
 * Seed the database with initial exercises
 */
export async function seedExercises(): Promise<void> {
  const db = await getDatabase();

  // Check if exercises already exist
  const count = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
  );

  if (count && count.count > 0) {
    console.log('Exercises already seeded, skipping...');
    return;
  }

  console.log('Seeding exercises...');

  const now = Date.now();

  for (const exercise of SEED_EXERCISES) {
    await db.runAsync(
      `INSERT INTO exercises (name, category, equipment, muscle_group, is_custom, notes, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [exercise.name, exercise.category, exercise.equipment, exercise.muscle_group, exercise.notes || null, now]
    );
  }

  console.log(`Successfully seeded ${SEED_EXERCISES.length} exercises!`);
}

/**
 * Get seed exercise count for verification
 */
export function getSeedExerciseCount(): number {
  return SEED_EXERCISES.length;
}
